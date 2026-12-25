// Shared puppeteer browser instance. We launch lazily and keep it around for
// the lifetime of the worker process so successive renders don't pay the
// Chromium startup tax.

import { existsSync } from 'node:fs'
import puppeteer, { type Browser, type HTTPRequest, type Page } from 'puppeteer-core'
import sharp from 'sharp'
import { MAX_SECURE_FETCH_RESPONSE_BYTES, secureFetch } from '@beaconhs/sync/egress'

let browserPromise: Promise<Browser> | null = null
// Image uploads accepted by the platform can be as large as 50 MiB. PDF
// rendering must accept that same input contract; a lower hidden ceiling makes
// an otherwise valid inspection photo strand every attach-PDF email.
export const PDF_RESOURCE_LIMITS = {
  // Matches the upload contract. Resources served from our own storage or app
  // origin are fetched directly and may use all of it.
  singleBytes: 50 * 1024 * 1024,
  totalBytes: 64 * 1024 * 1024,
  renderedImageBytes: 8 * 1024 * 1024,
  imageDimension: 2_048,
} as const
const MAX_RESOURCE_REDIRECTS = 2
const RESOURCE_TIMEOUT_MS = 10_000
const MAX_REMOTE_RESOURCES = 100
const MAX_CONCURRENT_RESOURCES = 4
const MAX_REPORTED_RESOURCE_ERRORS = 20
const MAX_DOCUMENT_HTML_BYTES = 16 * 1024 * 1024
// Shared GitHub runners and freshly started worker containers can take longer
// than Puppeteer's 30-second default to expose Chromium's websocket endpoint.
// PDF jobs already have bounded queue timeouts, so allow a realistic cold boot
// without turning transient CPU contention into a failed report.
const BROWSER_LAUNCH_TIMEOUT_MS = 120_000
const ALLOWED_RESOURCE_TYPES = new Set(['image', 'stylesheet', 'font'])
type PdfResourceState = {
  errors: Error[]
  remoteRequests: number
  totalBytes: number
  activeRequests: number
  waiters: (() => void)[]
}
const resourceStates = new WeakMap<Page, PdfResourceState>()

function recordResourceError(state: PdfResourceState, error: unknown): void {
  if (state.errors.length >= MAX_REPORTED_RESOURCE_ERRORS) return
  state.errors.push(error instanceof Error ? error : new Error('PDF resource request failed'))
}

async function withResourceSlot<T>(
  state: PdfResourceState,
  operation: () => Promise<T>,
): Promise<T> {
  if (state.activeRequests >= MAX_CONCURRENT_RESOURCES) {
    await new Promise<void>((resolve) => state.waiters.push(resolve))
  } else {
    state.activeRequests += 1
  }
  try {
    return await operation()
  } finally {
    const next = state.waiters.shift()
    if (next) next()
    else state.activeRequests -= 1
  }
}

function configuredHttpOrigin(raw: string, name: string): string {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error(`${name} must be an absolute HTTP(S) URL for PDF rendering`)
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error(`${name} must be an absolute HTTP(S) URL for PDF rendering`)
  }
  return url.origin
}

function configuredStorageOrigin(): string {
  const endpoint =
    process.env.R2_ENDPOINT ??
    (process.env.R2_ACCOUNT_ID && process.env.R2_ACCOUNT_ID !== 'local'
      ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
      : 'http://localhost:9000')
  return configuredHttpOrigin(endpoint, 'R2_ENDPOINT')
}

function configuredAppOrigin(): string {
  return configuredHttpOrigin(
    process.env.PUBLIC_APP_URL ??
      process.env.NEXT_PUBLIC_APP_URL ??
      process.env.APP_URL ??
      'http://localhost:3000',
    'PUBLIC_APP_URL, NEXT_PUBLIC_APP_URL, or APP_URL',
  )
}

function hasAwsSignature(url: URL): boolean {
  return [...url.searchParams.entries()].some(
    ([name, value]) => name.toLowerCase() === 'x-amz-signature' && value.length > 0,
  )
}

type PdfResourceDecision = 'local' | 'app' | 'storage' | 'proxy' | 'block'

export function pdfResourceDecision(
  rawUrl: string,
  resourceType: string,
  method: string,
  storageOrigin = configuredStorageOrigin(),
  appOrigin = configuredAppOrigin(),
): PdfResourceDecision {
  if (!ALLOWED_RESOURCE_TYPES.has(resourceType) || method !== 'GET') return 'block'
  if (/^(?:data|blob|about):/i.test(rawUrl)) return 'local'
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    return 'block'
  }
  if (url.username || url.password) return 'block'
  if (url.origin === storageOrigin && hasAwsSignature(url)) return 'storage'
  if (url.origin === appOrigin && ['http:', 'https:'].includes(url.protocol)) return 'app'
  return url.protocol === 'https:' ? 'proxy' : 'block'
}

function allowedContentType(resourceType: string, contentType: string): boolean {
  const normalized = contentType.split(';', 1)[0]!.trim().toLowerCase()
  if (resourceType === 'image') return normalized.startsWith('image/')
  if (resourceType === 'stylesheet') return normalized === 'text/css'
  return (
    normalized.startsWith('font/') ||
    normalized.startsWith('application/font') ||
    normalized === 'application/octet-stream' ||
    normalized === 'application/vnd.ms-fontobject'
  )
}

type PdfResourceResponse = {
  status: number
  contentType: string
  body: Buffer
}

const OPTIMIZABLE_RASTER_TYPES = new Set([
  'image/avif',
  'image/gif',
  'image/heic',
  'image/heif',
  'image/jpeg',
  'image/png',
  'image/tiff',
  'image/webp',
])

export async function optimizePdfImageResource(
  body: Buffer,
  contentType: string,
): Promise<{ contentType: string; body: Buffer }> {
  const normalizedType = contentType.split(';', 1)[0]!.trim().toLowerCase()
  if (!OPTIMIZABLE_RASTER_TYPES.has(normalizedType)) return { contentType, body }

  const source = sharp(body, {
    animated: false,
    failOn: 'warning',
    limitInputPixels: 100_000_000,
  })
  const metadata = await source.metadata()
  const width = metadata.autoOrient.width ?? metadata.width ?? 0
  const height = metadata.autoOrient.height ?? metadata.height ?? 0
  if (
    body.length <= 1024 * 1024 &&
    width <= PDF_RESOURCE_LIMITS.imageDimension &&
    height <= PDF_RESOURCE_LIMITS.imageDimension
  ) {
    return { contentType, body }
  }

  const encode = async (dimension: number, quality: number) => {
    const resized = source.clone().autoOrient().resize({
      width: dimension,
      height: dimension,
      fit: 'inside',
      withoutEnlargement: true,
    })
    return metadata.hasAlpha
      ? {
          contentType: 'image/webp',
          body: await resized.webp({ quality, alphaQuality: 90, effort: 4 }).toBuffer(),
        }
      : {
          contentType: 'image/jpeg',
          body: await resized.jpeg({ quality, progressive: true, mozjpeg: true }).toBuffer(),
        }
  }

  const optimized = await encode(PDF_RESOURCE_LIMITS.imageDimension, 82)
  if (optimized.body.length <= PDF_RESOURCE_LIMITS.renderedImageBytes) return optimized

  const fallback = await encode(1_600, 70)
  if (fallback.body.length > PDF_RESOURCE_LIMITS.renderedImageBytes) {
    throw new Error('PDF image could not be reduced to the safe render size')
  }
  return fallback
}

async function readBoundedBody(response: Response): Promise<Buffer> {
  const declaredLength = Number(response.headers.get('content-length'))
  if (Number.isFinite(declaredLength) && declaredLength > PDF_RESOURCE_LIMITS.singleBytes) {
    throw new Error('PDF resource exceeded the maximum allowed size')
  }
  if (!response.body) return Buffer.alloc(0)

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    while (true) {
      const result = await reader.read()
      if (result.done) break
      total += result.value.byteLength
      if (total > PDF_RESOURCE_LIMITS.singleBytes) {
        await reader.cancel().catch(() => undefined)
        throw new Error('PDF resource exceeded the maximum allowed size')
      }
      chunks.push(result.value)
    }
  } finally {
    reader.releaseLock()
  }
  return Buffer.concat(chunks, total)
}

async function fetchPdfResource(
  rawUrl: string,
  resourceType: string,
  storageOrigin: string,
  appOrigin: string,
): Promise<PdfResourceResponse> {
  let url = new URL(rawUrl)
  for (let redirect = 0; redirect <= MAX_RESOURCE_REDIRECTS; redirect += 1) {
    const decision = pdfResourceDecision(url.href, resourceType, 'GET', storageOrigin, appOrigin)
    if (decision === 'block' || decision === 'local') {
      throw new Error('PDF resource redirect was blocked')
    }

    const response =
      decision === 'proxy'
        ? await secureFetch(url, {
            method: 'GET',
            timeoutMs: RESOURCE_TIMEOUT_MS,
            // The egress proxy validates the REQUESTED ceiling, not the
            // response, and rejects anything above its own limit — so asking
            // for the full upload allowance failed every proxied fetch before
            // a byte was read. That is why remote images (a tenant logo on a
            // cover or letterhead) never loaded. Arbitrary external resources
            // are therefore capped lower than our own storage, which is the
            // right trade for an outbound fetch anyway.
            maxResponseBytes: Math.min(
              PDF_RESOURCE_LIMITS.singleBytes,
              MAX_SECURE_FETCH_RESPONSE_BYTES,
            ),
            maxRedirects: MAX_RESOURCE_REDIRECTS - redirect,
          })
        : await fetch(url, {
            method: 'GET',
            redirect: 'manual',
            signal: AbortSignal.timeout(RESOURCE_TIMEOUT_MS),
          })

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location || redirect === MAX_RESOURCE_REDIRECTS) {
        throw new Error('PDF resource returned an invalid redirect')
      }
      url = new URL(location, url)
      continue
    }

    const contentType = response.headers.get('content-type') ?? ''
    if (!response.ok || !allowedContentType(resourceType, contentType)) {
      throw new Error(`PDF resource returned HTTP ${response.status} or an invalid content type`)
    }
    const body = await readBoundedBody(response)
    const resource =
      resourceType === 'image'
        ? await optimizePdfImageResource(body, contentType)
        : { contentType, body }
    return {
      status: response.status,
      ...resource,
    }
  }
  throw new Error('PDF resource exceeded the redirect limit')
}

async function handlePdfResourceRequest(
  request: HTTPRequest,
  state: PdfResourceState,
  storageOrigin: string,
  appOrigin: string,
): Promise<void> {
  const decision = pdfResourceDecision(
    request.url(),
    request.resourceType(),
    request.method(),
    storageOrigin,
    appOrigin,
  )
  if (decision === 'local') {
    await request.continue()
    return
  }
  if (decision === 'block') {
    recordResourceError(
      state,
      new Error(`PDF resource request was blocked: ${request.resourceType()}`),
    )
    await request.abort('blockedbyclient')
    return
  }
  state.remoteRequests += 1
  if (state.remoteRequests > MAX_REMOTE_RESOURCES) {
    recordResourceError(state, new Error('PDF exceeded the remote resource count limit'))
    await request.abort('blockedbyclient')
    return
  }
  try {
    const response = await withResourceSlot(state, () =>
      fetchPdfResource(request.url(), request.resourceType(), storageOrigin, appOrigin),
    )
    if (state.totalBytes + response.body.length > PDF_RESOURCE_LIMITS.totalBytes) {
      throw new Error('PDF exceeded the aggregate remote resource size limit')
    }
    state.totalBytes += response.body.length
    await request.respond({
      status: response.status,
      contentType: response.contentType,
      headers: { 'cache-control': 'no-store' },
      body: response.body,
    })
  } catch (error) {
    recordResourceError(state, error)
    await request.abort('blockedbyclient').catch(() => undefined)
  }
}

/** Browser executables tried for PDF rendering, in order. PUPPETEER_EXECUTABLE_PATH
 *  always wins; then the Docker image's pinned Chrome-for-Testing shell (see
 *  Dockerfile) and the standard Chrome / Chromium / Edge installs per OS. */
export function chromiumExecutableCandidates(
  platform: NodeJS.Platform,
  env: NodeJS.ProcessEnv,
): string[] {
  const windowsInstalls = (root: string | undefined) =>
    root
      ? [
          `${root}\\Google\\Chrome\\Application\\chrome.exe`,
          `${root}\\Microsoft\\Edge\\Application\\msedge.exe`,
        ]
      : []
  const platformCandidates =
    platform === 'win32'
      ? [
          ...windowsInstalls(env.PROGRAMFILES),
          ...windowsInstalls(env['PROGRAMFILES(X86)']),
          ...windowsInstalls(env.LOCALAPPDATA),
        ]
      : platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          ]
        : [
            '/usr/local/bin/chrome-headless-shell',
            '/usr/bin/google-chrome-stable',
            '/usr/bin/google-chrome',
            '/usr/bin/chromium',
            '/usr/bin/chromium-browser',
            '/snap/bin/chromium',
            '/usr/bin/microsoft-edge-stable',
          ]
  return [env.PUPPETEER_EXECUTABLE_PATH, ...platformCandidates].filter((p): p is string =>
    Boolean(p),
  )
}

function resolveExecutablePath(): string {
  const configured = process.env.PUPPETEER_EXECUTABLE_PATH
  if (configured && !existsSync(configured)) {
    throw new Error(
      `PUPPETEER_EXECUTABLE_PATH points to a missing file (${configured}); fix the path or unset it`,
    )
  }
  const found = chromiumExecutableCandidates(process.platform, process.env).find((p) =>
    existsSync(p),
  )
  if (found) return found
  throw new Error(
    'No Chrome, Chromium or Edge found for PDF rendering. Install one, or set ' +
      'PUPPETEER_EXECUTABLE_PATH to a Chromium-based browser (see docs/QUICKSTART.md)',
  )
}

export function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    const launch = puppeteer.launch({
      executablePath: resolveExecutablePath(),
      timeout: BROWSER_LAUNCH_TIMEOUT_MS,
      // The worker finishes its jobs after SIGTERM and then exits, which ends the
      // browser. Closing it on the signal itself would fail the PDFs in progress.
      handleSIGTERM: false,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--font-render-hinting=none',
      ],
    })
    browserPromise = launch
    void launch.catch(() => {
      // Do not poison the worker process with a permanently rejected shared
      // promise. A later job may retry after transient host pressure clears.
      if (browserPromise === launch) browserPromise = null
    })
    void launch.then(
      (instance) => {
        instance.once('disconnected', () => {
          if (browserPromise === launch) browserPromise = null
        })
      },
      () => undefined,
    )
  }
  return browserPromise
}

export async function newPdfPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage()
  const state: PdfResourceState = {
    errors: [],
    remoteRequests: 0,
    totalBytes: 0,
    activeRequests: 0,
    waiters: [],
  }
  resourceStates.set(page, state)
  const storageOrigin = configuredStorageOrigin()
  const appOrigin = configuredAppOrigin()
  await page.setRequestInterception(true)
  page.on('request', (request) => {
    void handlePdfResourceRequest(request, state, storageOrigin, appOrigin).catch(
      (error: unknown) => {
        recordResourceError(state, error)
        void request.abort('blockedbyclient').catch(() => undefined)
      },
    )
  })
  return page
}

export async function setPdfContent(
  page: Page,
  html: string,
  options: { waitForFonts?: boolean } = {},
): Promise<void> {
  if (Buffer.byteLength(html) > MAX_DOCUMENT_HTML_BYTES) {
    throw new Error('PDF HTML exceeds the 16 MiB render limit')
  }
  const documentHtml = injectPdfBase(html, configuredAppOrigin())
  await page.setContent(documentHtml, { waitUntil: 'load', timeout: 30_000 })
  if (options.waitForFonts) await page.evaluateHandle('document.fonts.ready')
  const state = resourceStates.get(page)
  if (state && state.errors.length > 0) {
    const details = [
      ...new Set(
        state.errors.map((error) =>
          error.message.replace(/https?:\/\/\S+/giu, '[resource]').slice(0, 300),
        ),
      ),
    ]
    throw new AggregateError(
      state.errors,
      `One or more PDF resources could not be loaded safely: ${details.join('; ')}`,
    )
  }
}

/** Insert the application base URL after the first real `<head>` opening tag. */
export function injectPdfBase(html: string, appOrigin: string): string {
  const base = `<base href="${escapeHtml(appOrigin)}/">`
  const lower = html.toLowerCase()
  let cursor = 0
  while (cursor < lower.length) {
    const start = lower.indexOf('<head', cursor)
    if (start === -1) break
    const boundary = lower[start + 5]
    const isHeadTag =
      boundary === '>' ||
      boundary === ' ' ||
      boundary === '\t' ||
      boundary === '\r' ||
      boundary === '\n' ||
      boundary === '\f'
    if (isHeadTag) {
      const end = lower.indexOf('>', start + 5)
      if (end !== -1) return `${html.slice(0, end + 1)}${base}${html.slice(end + 1)}`
      break
    }
    cursor = start + 5
  }
  return `${base}${html}`
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
