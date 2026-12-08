/**
 * The custom error thrown when verification fails.
 */
class TruepicWebhookVerifierError extends Error {
  declare name: 'TruepicWebhookVerifierError'

  /**
   * Create an error for a failed verification.
   *
   * @param message - The description of what failed.
   */
  constructor(message: string) {
    super(message)

    Error.captureStackTrace(this, this.constructor)

    // The literal type lets callers narrow on `name`, while `constructor.name`
    // keeps a subclass's own name at runtime.
    this.name = this.constructor.name as 'TruepicWebhookVerifierError'
  }
}

export default TruepicWebhookVerifierError
