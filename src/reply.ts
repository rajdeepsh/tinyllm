/**
 * Reply generation: a fixed, predictable reply built from the passage.
 *
 * 1. h = the sum of the latest question's character codes (charCodeAt)
 * 2. Skip the first h mod W words of the passage, then start, wrapping around at the end
 * 3. Run for n = 60 + (h mod 121) words; if n > 80 -> two paragraphs, the first
 *    with floor(n / 2) words
 * 4. Stop after the last whole word that keeps output_tokens <= max_output_tokens,
 *    where output_tokens is the reply counted as one message (+4)
 *
 * Chunks: w + " " for each word, w + "\n\n" for the last word of paragraph 1 if
 * there are two, and w alone for the final word sent.
 */

import { PASSAGE } from "./passage";
import { countTokens, MESSAGE_OVERHEAD } from "./tokens";
import type { StopReason } from "./types";

export const MIN_WORDS = 60;
export const WORD_SPREAD = 121;
export const TWO_PARAGRAPHS_OVER = 80;

export interface Reply {
  chunks: string[];
  output_tokens: number;
  stop_reason: StopReason;
}

/** Sum of the character codes (UTF-16 code units) of `text`. */
export function questionHash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h += text.charCodeAt(i);
  return h;
}

/** The full reply's words before any cut-off, and where paragraph 1 ends (or null). */
export function replyWords(question: string): { words: string[]; paragraphBreak: number | null } {
  const h = questionHash(question);
  const start = h % PASSAGE.length;
  const n = MIN_WORDS + (h % WORD_SPREAD);
  const words: string[] = [];
  for (let i = 0; i < n; i++) words.push(PASSAGE[(start + i) % PASSAGE.length]!);
  return { words, paragraphBreak: n > TWO_PARAGRAPHS_OVER ? Math.floor(n / 2) : null };
}

/** Builds the reply to `question`, cut off to fit `maxOutputTokens`. */
export function generateReply(question: string, maxOutputTokens: number): Reply {
  const { words, paragraphBreak } = replyWords(question);

  // Words hold only letters, so each is its own run and whitespace counts 0.
  let kept = 0;
  let tokens = MESSAGE_OVERHEAD;
  while (kept < words.length && tokens + countTokens(words[kept]!) <= maxOutputTokens) {
    tokens += countTokens(words[kept]!);
    kept++;
  }

  const chunks: string[] = [];
  for (let i = 0; i < kept; i++) {
    const word = words[i]!;
    if (i === kept - 1) chunks.push(word);
    else if (paragraphBreak !== null && i === paragraphBreak - 1) chunks.push(word + "\n\n");
    else chunks.push(word + " ");
  }

  return {
    chunks,
    output_tokens: countTokens(chunks.join("")) + MESSAGE_OVERHEAD,
    stop_reason: kept === words.length ? "end_turn" : "max_output_tokens",
  };
}
