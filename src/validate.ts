/** Argument checks for `new Tinyllm()` and `client.messages.stream()`. */

import { isModelName, MODEL_NAMES } from "./models";
import type { ChatRequest } from "./types";

export const MIN_OUTPUT_TOKENS = 4;

export function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && value > 0;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Returns why `request` breaks the request rules, or `null` if it follows them.
 *
 * - `model`: "small-1" | "large-1", required
 * - `max_output_tokens`: integer >= 4, required
 * - `system`: string, optional
 * - `messages`: array of { role: "user" | "assistant", content: string }, required;
 *   roles alternate, starting and ending with "user"
 */
export function requestProblem(request: unknown): string | null {
  if (!isObject(request)) return "request must be an object";

  if (!isModelName(request.model)) {
    return `model must be one of ${MODEL_NAMES.map((m) => `"${m}"`).join(", ")}`;
  }

  const maxOutput = request.max_output_tokens;
  if (!Number.isInteger(maxOutput) || (maxOutput as number) < MIN_OUTPUT_TOKENS) {
    return `max_output_tokens must be an integer >= ${MIN_OUTPUT_TOKENS}`;
  }

  if (request.system !== undefined && typeof request.system !== "string") {
    return "system must be a string if given";
  }

  const messages = request.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return "messages must be a non-empty array";
  }
  for (let i = 0; i < messages.length; i++) {
    const message: unknown = messages[i];
    if (!isObject(message)) return `messages[${i}] must be an object`;
    const expected = i % 2 === 0 ? "user" : "assistant";
    if (message.role !== expected) {
      return `messages[${i}].role must be "${expected}": roles alternate, starting with "user"`;
    }
    if (typeof message.content !== "string") return `messages[${i}].content must be a string`;
  }
  if (messages.length % 2 === 0) return 'the last message must have role "user"';

  return null;
}

/** Throws a `TypeError` if `request` breaks any request rule. */
export function validateRequest(request: unknown): asserts request is ChatRequest {
  const problem = requestProblem(request);
  if (problem !== null) throw new TypeError(problem);
}
