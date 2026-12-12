/**
 * Rate limiting on the fake server: two buckets per API key, one for requests
 * and one for tokens. Both start full and refill steadily, up to their
 * per-minute limit.
 *
 * - A request takes 1 from the requests bucket and reserves its input tokens +
 *   max_output_tokens from the tokens bucket.
 * - Bigger than a full tokens bucket -> 413: it can never fit.
 * - A bucket is short -> 429 with Retry-After = the seconds until every bucket
 *   has enough, rounded up to whole seconds.
 * - A 413 or 429 still takes 1 request (no tokens), if the requests bucket has one.
 * - After the reply, the unused part of max_output_tokens goes back.
 *
 * Time comes only from the `now` passed in, in milliseconds (the server passes
 * `Date.now()`); a clock that goes backwards neither refills nor drains a bucket. Bucket levels are kept in units of 1/60,000 of a token, so a
 * limit of L per minute refills exactly L units per millisecond and every
 * calculation stays in whole numbers.
 */

import type { Tier } from "./keys";

export interface TierLimits {
  requestsPerMinute: number;
  tokensPerMinute: number;
}

export const TIER_LIMITS: Readonly<Record<Tier, Readonly<TierLimits>>> = Object.freeze({
  free: Object.freeze({ requestsPerMinute: 20, tokensPerMinute: 10_000 }),
  build: Object.freeze({ requestsPerMinute: 60, tokensPerMinute: 40_000 }),
  scale: Object.freeze({ requestsPerMinute: 300, tokensPerMinute: 200_000 }),
});

const MS_PER_MINUTE = 60_000;

/** A bucket that holds up to `capacity` and refills `capacity` per minute. */
export class Bucket {
  readonly capacity: number;
  private units: number;
  private last: number;

  constructor(capacity: number, now: number) {
    this.capacity = capacity;
    this.units = capacity * MS_PER_MINUTE;
    this.last = now;
  }

  /**
   * Adds what has refilled since the last call. If the clock has gone backwards
   * (e.g. a test set an earlier time), nothing is added and refilling carries on
   * from the new time.
   */
  refill(now: number): void {
    if (now > this.last) {
      const max = this.capacity * MS_PER_MINUTE;
      this.units = Math.min(max, this.units + (now - this.last) * this.capacity);
    }
    this.last = now;
  }

  /** The current level, possibly fractional. Call `refill` first to bring it up to date. */
  get level(): number {
    return this.units / MS_PER_MINUTE;
  }

  has(amount: number): boolean {
    return this.units >= amount * MS_PER_MINUTE;
  }

  take(amount: number): void {
    this.units -= amount * MS_PER_MINUTE;
  }

  /** Puts `amount` back, never above capacity. */
  give(amount: number): void {
    this.units = Math.min(this.capacity * MS_PER_MINUTE, this.units + amount * MS_PER_MINUTE);
  }

  /** Milliseconds until the bucket holds at least `amount`, rounded up. Call `refill` first. */
  msUntil(amount: number): number {
    const short = amount * MS_PER_MINUTE - this.units;
    return short <= 0 ? 0 : Math.ceil(short / this.capacity);
  }
}

export type Admission =
  | { status: 200 }
  | { status: 413 }
  | { status: 429; retryAfter: number };

/** Both buckets for one API key. */
export class RateLimiter {
  readonly requests: Bucket;
  readonly tokens: Bucket;

  constructor(limits: TierLimits, now: number) {
    this.requests = new Bucket(limits.requestsPerMinute, now);
    this.tokens = new Bucket(limits.tokensPerMinute, now);
  }

  /** Decides whether a request reserving `tokens` tokens may go ahead, and takes what it uses. */
  admit(tokens: number, now: number): Admission {
    this.requests.refill(now);
    this.tokens.refill(now);

    if (tokens > this.tokens.capacity) {
      this.takeOneRequestIfAny();
      return { status: 413 };
    }
    if (this.requests.has(1) && this.tokens.has(tokens)) {
      this.requests.take(1);
      this.tokens.take(tokens);
      return { status: 200 };
    }
    this.takeOneRequestIfAny();
    const ms = Math.max(this.requests.msUntil(1), this.tokens.msUntil(tokens));
    return { status: 429, retryAfter: Math.ceil(ms / 1000) };
  }

  /** Gives back tokens a request reserved but did not use. */
  refund(tokens: number, now: number): void {
    this.tokens.refill(now);
    this.tokens.give(tokens);
  }

  private takeOneRequestIfAny(): void {
    if (this.requests.has(1)) this.requests.take(1);
  }
}
