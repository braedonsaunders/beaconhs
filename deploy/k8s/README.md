# BeaconHS on Kubernetes

Each release is one OCI artifact, `ghcr.io/braedonsaunders/beaconhs-deploy:1.0.<run>`: these files plus the exact
image digest. The cluster pulls it; nothing outside needs access to the cluster. Apply `migrate`, wait for the Job,
then apply `app`. With Flux: one OCIRepository and two Kustomizations, where `app` has `dependsOn: migrate`. A manual
CI run on another branch publishes `1.0.<run>-branch`, which `semver: ">=1.0.0"` ignores.

| Part        | Copies | Update                                                                                      |
| ----------- | ------ | ------------------------------------------------------------------------------------------- |
| `migrate`   | Job    | Runs first: database, storage rules, job schedule. If it fails, the app doesn't change      |
| `web`       | 3      | New copy first, then an old one finishes its requests (up to 10 minutes)                    |
| `worker`    | 2      | New copy first, then an old one finishes its jobs (up to 30 minutes)                        |
| `collabora` | 1      | Only when its own version, settings or branding change. Saves open documents, then restarts |

**A migration must also work with the previous release**, because old copies run on while it is in place. Add first,
and drop or rename in a later release. If that can't be done: suspend the `app` Kustomization, scale `web` and `worker`
to 0, and resume after the migration.

**Going back** to an older version works only if no migration came after it. Otherwise its migrate Job refuses the newer
database, and the app stays as it is.

## You provide, in one namespace

ConfigMap `beaconhs`:

- `APP_URL`, `COLLABORA_URL` (both without a path; the same address when Collabora shares the app's name)
- `R2_ENDPOINT`, `R2_BUCKET`
- `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT`
- `AUTH_TRUSTED_PROXIES` behind more than one proxy: their addresses or ranges, separated by commas. Without it the
  sign-in limit counts all visitors together
- Optional: `SENTRY_ENVIRONMENT`, `R2_PRIVATE_BUCKET_CONFIRMED` (`true`, only for Cloudflare R2), `SYNC_DATABASE_HOST_ALLOWLIST`

Secret `beaconhs`:

- `DATABASE_URL`, `SUPERADMIN_DATABASE_URL`, `REDIS_URL`
- `BETTER_AUTH_SECRET`, `ATTACHMENT_CAPABILITY_SECRET`
- `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
- `VAPID_PRIVATE_KEY`
- Optional: `SENTRY_DSN`, `TENANT_PLUGIN_INSTALLATIONS`

Secret `beaconhs-migrate`, which only the migrate Job gets:

- `MIGRATION_DATABASE_URL`: the migrator login, straight to PostgreSQL and not through PgBouncer

Secret `beaconhs-tenant-plugins`, only with [tenant extensions](../../docs/TENANT_EXTENSIONS.md): one key per module file.
`node scripts/cluster/prepare-tenant-plugins.mjs DIR` with `TENANT_PLUGIN_BUNDLE` set writes the files to `DIR/artifacts`
and the value of `TENANT_PLUGIN_INSTALLATIONS` to `DIR/installations.json`.

An ingress for the app's name: `/browser`, `/cool` and `/hosting` to `collabora`, everything else to `web`. Pods must
reach `APP_URL` too, with a certificate they trust: `web` and `collabora` talk to each other through it.
The Service `web` asks Traefik to keep a browser on one copy. With another ingress, set up the same: without it, pages
opened during an update miss scripts.
The namespace can enforce Pod Security level `baseline`.
