// CommonJS types for consumers that can't use the ESM ones (`node16` or
// `bundler` resolution). Derived from the ESM build; `main.test-d.ts` checks it.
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
