/**
 * Context fitting.
 *
 * 1. Room = context window - max_output_tokens
 * 2. Keep the system prompt and the latest question
 * 3. Drop whole turns, oldest first, until the token count <= room
 * 4. Still too big -> throw a ContextLengthError
 *
 * A turn is a user message plus the assistant's reply. The final user message
 * is the latest question, not part of a turn. The app's own array is never changed.
 */

import { ContextLengthError } from "./errors";
import { MODELS } from "./models";
import { countInputTokens, countMessageTokens } from "./tokens";
import type { ChatRequest, Message } from "./types";

export interface FittedContext {
  /** A new array with the kept messages, oldest first. */
  messages: Message[];
  /** Input tokens of the system prompt plus the kept messages. */
  inputTokens: number;
  /** How many whole turns were dropped. */
  droppedTurns: number;
}

/** Tokens the request may use for input, leaving room for the reply. */
export function contextRoom(request: Pick<ChatRequest, "model" | "max_output_tokens">): number {
  return MODELS[request.model].contextWindow - request.max_output_tokens;
}

/** Trims a copy of the conversation to fit the context window. Expects a valid request. */
export function fitContext(request: ChatRequest): FittedContext {
  const room = contextRoom(request);
  const messages = request.messages.map((m) => ({ role: m.role, content: m.content }));

  let tokens = countInputTokens(request.system, messages);
  let droppedTurns = 0;
  // messages = [user, assistant, user, assistant, ..., user]: every turn is 2 messages.
  while (tokens > room && messages.length > 1) {
    const [user, assistant] = messages.splice(0, 2);
    tokens -= countMessageTokens(user!) + countMessageTokens(assistant!);
    droppedTurns++;
  }

  if (tokens > room) {
    throw new ContextLengthError(
      `the request needs ${tokens} input tokens with every turn dropped, ` +
        `but ${request.model} has room for ${room} (context window minus max_output_tokens)`,
    );
  }
  return { messages, inputTokens: tokens, droppedTurns };
}
