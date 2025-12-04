
export class RateLimitError extends Error {
  statusCode: number;
  retryAfter?: number;

  constructor(message: string, retryAfter?: number) {
    super(message);
    this.statusCode = 429;
    this.retryAfter = retryAfter;
    Error.captureStackTrace(this, this.constructor);
  }
}
