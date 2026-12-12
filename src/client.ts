/**
 * The tinyllm client.
 *
 *   const client = new Tinyllm({ apiKey: "tl-build-4821abcd5", budget: 2.5 });
 *   const stream = client.messages.stream({ model: "small-1", max_output_tokens: 500, messages });
 *
 * `stream()` runs these steps in order:
 * 1. Check the request rules             -> TypeError
 * 2. Fit the context window              -> ContextLengthError, nothing is sent
 * 3. Check the budget, if there is one   -> BudgetExceededError, nothing is sent
 * 4. Send to the server, retrying 429s   -> AuthenticationError, RequestTooLargeError,
 *                                           RateLimitError, from the stream
 * 5. Stream the reply, then charge its cost to the budget before `stream.done` resolves
 */

import { BudgetExceededError } from "./errors";
import { fitContext } from "./context";
import { cost, roundMoney, worstCaseCost } from "./cost";
import { sendWithRetry } from "./retry";
import { server } from "./server";
import { MessageStream } from "./stream";
import type { ChatRequest } from "./types";
import { isPositiveNumber, validateRequest } from "./validate";

export interface TinyllmOptions {
  /** Required. Checked by the server on every request, not here. */
  apiKey: string;
  /** Optional spending cap for this client, in SGD; a number > 0. */
  budget?: number;
}

export interface Messages {
  stream(request: ChatRequest): MessageStream;
}

export class Tinyllm {
  readonly messages: Messages;
  readonly #apiKey: string;
  private remaining: number | undefined;

  constructor(options: TinyllmOptions) {
    if (typeof options !== "object" || options === null) {
      throw new TypeError("options must be an object with an apiKey");
    }
    if (typeof options.apiKey !== "string") throw new TypeError("apiKey must be a string");
    if (options.budget !== undefined && !isPositiveNumber(options.budget)) {
      throw new TypeError("budget must be a number > 0 if given");
    }
    this.#apiKey = options.apiKey;
    this.remaining = options.budget;
    this.messages = { stream: (request) => this.stream(request) };
  }

  /** The API key every request is sent with. It cannot be changed. */
  get apiKey(): string {
    return this.#apiKey;
  }

  /** What is left of the budget, in SGD, or `undefined` if there is no budget. */
  get budget(): number | undefined {
    return this.remaining;
  }

  /** Sets the budget left, e.g. `client.budget += 5`. Must be a number > 0. */
  set budget(value: number | undefined) {
    if (!isPositiveNumber(value)) throw new TypeError("budget must be a number > 0");
    this.remaining = value;
  }

  private stream(request: ChatRequest): MessageStream {
    validateRequest(request);
    const { model, max_output_tokens, system } = request;
    const fitted = fitContext(request);

    if (this.remaining !== undefined) {
      const worstCase = worstCaseCost(model, fitted.inputTokens, max_output_tokens);
      // Compared to the nearest S$1e-12 (see cost.ts), so float noise never decides it.
      if (worstCase > roundMoney(this.remaining)) {
        throw new BudgetExceededError(
          `the worst-case cost S$${worstCase} is more than the budget left, S$${this.remaining}`,
        );
      }
    }

    const sent: ChatRequest = { model, max_output_tokens, messages: fitted.messages };
    if (system !== undefined) sent.system = system;

    return new MessageStream(
      () => sendWithRetry(server, this.apiKey, sent),
      ({ usage }) => {
        if (this.remaining !== undefined) {
          this.remaining = roundMoney(this.remaining - cost(model, usage.input_tokens, usage.output_tokens));
        }
      },
    );
  }
}
