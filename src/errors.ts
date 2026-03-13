/** Base error class for all SDK errors. */
export class HelioPayError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'HelioPayError';
  }
}

/** Thrown when an unrecognized network name is provided. */
export class UnsupportedNetworkError extends HelioPayError {
  constructor(network: string) {
    super(
      `Unsupported network: "${network}". See NetworkName type for valid options.`,
      'UNSUPPORTED_NETWORK',
    );
    this.name = 'UnsupportedNetworkError';
  }
}

/** Thrown when the payment request fails (non-200 after x402 retry). */
export class PaymentFailedError extends HelioPayError {
  constructor(
    public readonly statusCode: number,
    public readonly responseBody: string,
  ) {
    super(
      `Payment failed with status ${statusCode}: ${responseBody}`,
      'PAYMENT_FAILED',
    );
    this.name = 'PaymentFailedError';
  }
}

/** Thrown when the provided private key is malformed. */
export class InvalidKeyError extends HelioPayError {
  constructor(chain: string, detail: string) {
    super(`Invalid ${chain} private key: ${detail}`, 'INVALID_KEY');
    this.name = 'InvalidKeyError';
  }
}
