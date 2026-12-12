/**
 * Sending with retry. A 429 is retried after waiting exactly Retry-After
 * seconds, up to 3 attempts in all. A 401 or 413 is never retried.
 * All waiting goes through `setTimeout`.
 */

import { AuthenticationError, RateLimitError, RequestTooLargeError, TinyllmError } from "./errors";
import type { Server, ServerEvent } from "./server";
import type { ChatRequest } from "./types";

export const MAX_ATTEMPTS = 3;

/** Waits `ms` milliseconds using `setTimeout`. */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Sends `request` until the server accepts it, and returns the reply's event stream. */
export async function sendWithRetry(
  server: Server,
  apiKey: string,
  request: ChatRequest,
): Promise<AsyncIterable<ServerEvent>> {
  for (let attempt = 1; ; attempt++) {
    const res = await server.handle(apiKey, request);
    switch (res.status) {
      case 200:
        return res.body;
      case 401:
        throw new AuthenticationError(`the server rejected the API key: ${res.error}`);
      case 413:
        throw new RequestTooLargeError(`the server rejected the request: ${res.error}`);
      case 429: {
        const retryAfter = Number(res.headers["Retry-After"]);
        if (attempt >= MAX_ATTEMPTS) {
          throw new RateLimitError(
            `still rate limited after ${MAX_ATTEMPTS} attempts; the server asked to wait ${retryAfter} s`,
            retryAfter,
          );
        }
        await sleep(retryAfter * 1000);
        break;
      }
      default:
        throw new TinyllmError(`unexpected ${res.status} reply from the server: ${res.error}`);
    }
  }
}
