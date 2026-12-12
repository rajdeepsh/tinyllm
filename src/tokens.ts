/**
 * Token counting.
 *
 * - Letters and digits (a-z, A-Z, 0-9): ceil(length / 4) per unbroken run
 * - Whitespace (anything matching /\s/): 0
 * - Anything else: 1 per unit of `.length` (UTF-16 code unit), so an emoji
 *   made of two code units counts 2
 * - Each message adds 4; a system prompt, if there is one, adds 4
 */

import type { Message } from "./types";

export const MESSAGE_OVERHEAD = 4;
export const SYSTEM_OVERHEAD = 4;

const WORD_CHAR = /[A-Za-z0-9]/;
const WHITESPACE = /\s/;

/** Tokens in a piece of text, without any per-message overhead. */
export function countTokens(text: string): number {
  let tokens = 0;
  let run = 0;
  for (let i = 0; i < text.length; i++) {
    const unit = text[i]!;
    if (WORD_CHAR.test(unit)) {
      run++;
      continue;
    }
    tokens += Math.ceil(run / 4);
    run = 0;
    if (!WHITESPACE.test(unit)) tokens += 1;
  }
  return tokens + Math.ceil(run / 4);
}

/** Tokens in one message: its content plus the per-message overhead. */
export function countMessageTokens(message: Message): number {
  return countTokens(message.content) + MESSAGE_OVERHEAD;
}

/** Tokens in a system prompt plus its overhead, or 0 if there is none. */
export function countSystemTokens(system: string | undefined): number {
  return system === undefined ? 0 : countTokens(system) + SYSTEM_OVERHEAD;
}

/** Input tokens of a request: the system prompt (if any) and every message. */
export function countInputTokens(system: string | undefined, messages: readonly Message[]): number {
  let total = countSystemTokens(system);
  for (const message of messages) total += countMessageTokens(message);
  return total;
}
