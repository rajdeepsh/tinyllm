/**
 * tinyllm's error classes. Invalid arguments throw the built-in `TypeError`;
 * everything else throws one of these, all subclasses of `TinyllmError`.
 */

export class TinyllmError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** The server rejected the API key (HTTP 401): wrong format or wrong check digit. */
export class AuthenticationError extends TinyllmError {}

/** The request needs more tokens than the key's tokens bucket can ever hold (HTTP 413). */
export class RequestTooLargeError extends TinyllmError {}

/** The server kept replying 429 until every attempt was used up. */
export class RateLimitError extends TinyllmError {
  /** The Retry-After value, in seconds, of the last 429 reply. */
  readonly retryAfter: number;

  constructor(message: string, retryAfter: number) {
    super(message);
    this.retryAfter = retryAfter;
  }
}

/** The conversation does not fit the model's context window, even with every turn dropped. */
export class ContextLengthError extends TinyllmError {}

/** The request's worst-case cost is more than the budget left. */
export class BudgetExceededError extends TinyllmError {}
