// Bundle the worker for production `node` execution.
//
// Internal @beaconhs/* packages are consumed as raw TS source (their package
// exports point at src/*.ts, compiled by the consumer — Next for web, tsx in
// dev). Plain node can't load .ts, so we must BUNDLE them here (esbuild
// compiles the TS and inlines it). Real npm dependencies stay external and are
// resolved from node_modules at runtime (provided by `pnpm deploy --prod`).
import { cp } from 'node:fs/promises'
import { build } from 'esbuild'

await build({
  entryPoints: {
    index: 'src/index.ts',
    scheduler: 'src/scheduler.ts',
    health: 'src/health.ts',
    'storage-init': 'src/storage-init.ts',
    // The image migrates the database before a release (deploy/k8s/migrate).
    'db/migrate': '../../packages/db/src/migrate.ts',
  },
  outdir: 'dist',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  sourcemap: true,
  logLevel: 'info',
  plugins: [
    {
      name: 'externalize-npm-keep-workspace',
      setup(b) {
        // Bare specifiers (not relative/absolute). Bundle our workspace
        // packages (TS source); externalize everything else (npm + node:*).
        b.onResolve({ filter: /^[^./]/ }, (args) => {
          if (args.path.startsWith('@beaconhs/')) return undefined // bundle it
          return { path: args.path, external: true }
        })
      },
    },
  ],
})

// migrate.ts reads ../drizzle next to its own folder.
await cp('../../packages/db/drizzle', 'dist/drizzle', { recursive: true })
