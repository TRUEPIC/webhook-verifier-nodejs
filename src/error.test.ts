import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import TruepicWebhookVerifierError from './error.ts'
import verifyTruepicWebhook from './main.ts'

describe('TruepicWebhookVerifierError', () => {
  const message = 'Signature is not valid'

  it('sets the `message`', () => {
    assert.strictEqual(
      new TruepicWebhookVerifierError(message).message,
      message,
    )
  })

  it('sets the `name` to the class name', () => {
    assert.strictEqual(
      new TruepicWebhookVerifierError(message).name,
      'TruepicWebhookVerifierError',
    )
  })

  it('is an instance of `Error`', () => {
    assert.ok(new TruepicWebhookVerifierError(message) instanceof Error)
  })

  it('captures a stack trace pointing at the caller', () => {
    const { stack } = new TruepicWebhookVerifierError(message)

    assert.ok(stack)
    assert.ok(stack.startsWith(`TruepicWebhookVerifierError: ${message}`))
    assert.match(stack, /error\.test\.ts/)
  })

  it('is exported from the main module', () => {
    assert.strictEqual(
      verifyTruepicWebhook.TruepicWebhookVerifierError,
      TruepicWebhookVerifierError,
    )
  })
})
