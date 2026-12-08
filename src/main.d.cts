// Types for CommonJS consumers (`import verifyTruepicWebhook = require(...)`),
// which can't use the ESM declarations under `node16` or `bundler` resolution.
// Everything is derived from the ESM build, so it can't drift. Copied into
// `dist/` by `npm run build`.
import type {
  default as VerifyTruepicWebhook,
  TruepicWebhookVerifierError as VerifierError,
  VerifyTruepicWebhookOptions as Options,
} from './main.js' with { 'resolution-mode': 'import' }

declare const verifyTruepicWebhook: typeof VerifyTruepicWebhook

declare namespace verifyTruepicWebhook {
  type TruepicWebhookVerifierError = VerifierError
  type VerifyTruepicWebhookOptions = Options
}

export = verifyTruepicWebhook
