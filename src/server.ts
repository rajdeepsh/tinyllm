/**
 * The fake in-process server. Like a real provider, it validates API keys,
 * enforces rate limits per key and generates the replies. It is deterministic:
 * it never waits, and reads the time only through `Date.now()`.
 *
 * Replies:
 * - 200: `body` streams `{ type: "chunk" }` events, then one `{ type: "end" }`
 *   event with the usage; the unused output tokens are refunded before it
 * - 400: the request breaks a request rule (the client checks first, so it never sends one)
 * - 401: the API key is invalid
 * - 413: the request is bigger than a full tokens bucket
 * - 429: a bucket is short; the `Retry-After` header says how many seconds to wait
 */

import { keyTier } from "./keys";
import { RateLimiter, TIER_LIMITS } from "./ratelimit";
import { generateReply } from "./reply";
import { countInputTokens } from "./tokens";
import type { ChatRequest, StopReason, Usage } from "./types";
import { requestProblem } from "./validate";

export type ServerEvent =
  | { type: "chunk"; text: string }
  | { type: "end"; stop_reason: StopReason; usage: Usage };

export type ServerResponse =
  | { status: 200; headers: Record<string, string>; body: AsyncIterable<ServerEvent> }
  | { status: 400 | 401 | 413 | 429; headers: Record<string, string>; error: string };

export class Server {
  private readonly limiters = new Map<string, RateLimiter>();

  /** Handles one chat request sent with `apiKey`. A real SDK would send an HTTP POST instead. */
  async handle(apiKey: string, request: ChatRequest): Promise<ServerResponse> {
    const tier = keyTier(apiKey);
    if (tier === null) return { status: 401, headers: {}, error: "invalid API key" };

    const problem = requestProblem(request);
    if (problem !== null) return { status: 400, headers: {}, error: problem };

    const now = Date.now();
    let limiter = this.limiters.get(apiKey);
    if (limiter === undefined) {
      limiter = new RateLimiter(TIER_LIMITS[tier], now);
      this.limiters.set(apiKey, limiter);
    }

    const inputTokens = countInputTokens(request.system, request.messages);
    const maxOutput = request.max_output_tokens;
    const admission = limiter.admit(inputTokens + maxOutput, now);
    if (admission.status === 413) {
      return { status: 413, headers: {}, error: "request is larger than the tokens per minute limit" };
    }
    if (admission.status === 429) {
      return {
        status: 429,
        headers: { "Retry-After": String(admission.retryAfter) },
        error: "rate limit reached",
      };
    }

    const question = request.messages[request.messages.length - 1]!.content;
    const reply = generateReply(question, maxOutput);
    const rateLimiter = limiter;
    async function* body(): AsyncGenerator<ServerEvent> {
      for (const text of reply.chunks) yield { type: "chunk", text };
      rateLimiter.refund(maxOutput - reply.output_tokens, Date.now());
      yield {
        type: "end",
        stop_reason: reply.stop_reason,
        usage: { input_tokens: inputTokens, output_tokens: reply.output_tokens },
      };
    }
    return { status: 200, headers: {}, body: body() };
  }

  /** The rate limiter for `apiKey`, or undefined if the key has not sent a valid request yet. */
  limiter(apiKey: string): RateLimiter | undefined {
    return this.limiters.get(apiKey);
  }

  /** Forgets every key's buckets, so the next request from any key starts with full buckets. */
  reset(): void {
    this.limiters.clear();
  }
}

/** The server every client talks to. */
export const server = new Server();
