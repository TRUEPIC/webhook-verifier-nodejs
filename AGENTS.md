# AGENTS.md

This file provides guidance to agentic agents like Claude Code when working with
code in this repository.

## Commands

- `npm test` — run the test suite (uses Node's built-in `node --test` runner;
  tests live next to source as `*.test.ts` and run directly via Node's type
  stripping, no build needed).
- `npm test -- --watch` — re-run tests on file change.
- `npm run test:coverage` — run the suite with coverage, printing a report and
  writing `coverage/lcov.info`. CI collects coverage during the Node 26 matrix
  run, posts the test results and coverage report to the run summary, and
  uploads the report as an artifact. There is no threshold: coverage is
  reported, not enforced.
- `node --test src/main.test.ts` — run a single test file. Add
  `--test-name-pattern '<regex>'` to filter by test name.
- `npm run lint` — Prettier format check + ESLint. `npm run lint:format:fix` and
  `npm run lint:quality:fix` apply autofixes.
- `npm run typecheck`: type-check `src/`, including the compile-time type tests
  in `src/main.test-d.ts` and the CommonJS type shim `src/main.d.cts`.
- `npm run build`: compile `src/` to the (git-ignored) `dist/` directory, which
  is what gets published, and copy `src/main.cjs` and `src/main.d.cts`
  alongside. `prepack` runs it, so `npm publish` always ships a fresh build.
- `npm run release` — from the `development` branch, Release It! orchestrates
  versioning/tagging. Confirm you are on `development` before running it; the
  command does not enforce the branch. After release, merge `development` →
  `main` (which always reflects the latest release).

ESM-only TypeScript package. Consumers need Node `>=22.13` (`engines.node`);
development uses the newer version in `.nvmrc` (type stripping needs 22.18+, and
ESLint and Release It! need newer still).

TypeScript is pinned to `~6.0` because typescript-eslint doesn't support
TypeScript 7 yet (its peer range is `<6.1`). Revisit when it does.

`.npmrc` sets `strict-allow-scripts`, so an install fails on any dependency with
an install script that hasn't been reviewed. None has one today, so
`package.json` has no `allowScripts` field yet. If a new dependency needs one,
read what the script does, then add it with `npm approve-scripts <pkg>` (pinned
to the reviewed version), or `npm deny-scripts <pkg>` when it isn't needed —
never `npm approve-scripts --all` or `--dangerously-allow-all-scripts`. It's
enforced by npm 11.19+ (Node 24 and later); Node 22's npm 10 ignores it with an
"Unknown project config" warning.

## Architecture

This is a small published library (`@truepic/webhook-verifier`) that verifies
Truepic Vision/Lens webhook requests. The whole runtime is `src/main.ts` plus
`src/error.ts`; there is no framework or transport — callers pass in the raw
request pieces.

The verification pipeline in `verifyTruepicWebhook` runs three steps in order,
each throwing `TruepicWebhookVerifierError` on failure:

1. `parseHeader` splits the `truepic-signature` header (format:
   `t=<unix-seconds>,s=<base64-hmac>`) into `timestamp` and `signature`. The
   parser is strict about the `t=`/`s=` prefixes and rejects empty parts.
2. `verifyTimestamp` rejects requests whose timestamp differs from `Date.now()`
   by more than `leewayMinutes` (default 5) — replay-attack protection.
   Comparison uses `Math.ceil` of the minute diff.
3. `verifySignature` recomputes the HMAC-SHA256 of
   `[url, timestamp, body].join(',')` keyed by the shared `secret`,
   base64-encodes it, and compares against the header signature using
   `crypto.timingSafeEqual` (constant-time). The `body` must be the **raw
   request body string** — re-stringified JSON will not match because
   whitespace/key-order differences change the digest. The README's
   Express/Fastify examples exist specifically to show how to preserve the raw
   body.

`TruepicWebhookVerifierError` is both a named export and a static property on
the default export, so callers can `instanceof`-check it either way.

CommonJS compatibility:

- Runtime: `src/main.cjs` is a hand-written CommonJS entry under the `require`
  export condition that re-exports the ESM default, so `require()` returns the
  function itself (with the error class attached) in Node and in bundlers like
  esbuild. Node's `'module.exports'` export interop isn't used because bundlers
  ignore it. CI's smoke step guards this on every Node version.
- Types: `src/main.d.cts` is a hand-written shim under the `require` export
  condition (and the top-level `types`, for legacy `node10` resolution) that
  re-exposes the ESM types with `export =`, because TypeScript CommonJS
  consumers under `node16` or `bundler` resolution can't use the ESM
  declarations. It derives everything from `main.ts` via type-only imports, and
  `src/main.test-d.ts` checks its shape, so `npm run typecheck` fails if they
  drift.

Source must use erasable TypeScript syntax only (`erasableSyntaxOnly`: no enums,
parameter properties, `import =`/`export =`) so Node can run it directly.
Relative imports use `.ts` extensions, which `tsc` rewrites to `.js` in the
emitted JS.

This package is also positioned as a reference implementation for porting to
other languages — keep `main.ts` heavily commented and explicit about _why_ each
step matters (raw body, constant-time compare, leeway window).
