/**
 * Response streaming. A `MessageStream` passes each chunk to the app as it
 * arrives:
 *
 *   for await (const chunk of stream) showOnScreen(chunk);
 *   const { usage, stop_reason } = await stream.done;
 *
 * tinyllm keeps reading the reply even if the app doesn't, so every reply is
 * charged. If sending fails, the `for await` loop throws the error and
 * `stream.done` rejects with the same error.
 */

import { TinyllmError } from "./errors";
import type { ServerEvent } from "./server";
import type { StreamResult } from "./types";

export class MessageStream implements AsyncIterable<string> {
  /** Resolves when the reply has ended and been charged; rejects if sending failed. */
  readonly done: Promise<StreamResult>;

  private readonly chunks: string[] = [];
  private ended = false;
  private failure: { error: unknown } | null = null;
  private waiting: (() => void)[] = [];
  private iterated = false;

  /**
   * @param send starts sending the request and returns the reply's events
   * @param onEnd called with the result once the reply has ended, before `done` resolves
   */
  constructor(send: () => Promise<AsyncIterable<ServerEvent>>, onEnd: (result: StreamResult) => void) {
    this.done = this.read(send, onEnd);
    // `done` may never be awaited; the error still reaches the app through the loop.
    this.done.catch(() => {});
  }

  private async read(
    send: () => Promise<AsyncIterable<ServerEvent>>,
    onEnd: (result: StreamResult) => void,
  ): Promise<StreamResult> {
    try {
      let result: StreamResult | null = null;
      for await (const event of await send()) {
        if (event.type === "chunk") {
          this.chunks.push(event.text);
          this.wake();
        } else {
          result = { usage: { ...event.usage }, stop_reason: event.stop_reason };
        }
      }
      if (result === null) throw new TinyllmError("the reply ended without its usage");
      onEnd(result);
      this.ended = true;
      this.wake();
      return result;
    } catch (error) {
      this.failure = { error };
      this.wake();
      throw error;
    }
  }

  private wake(): void {
    const waiting = this.waiting;
    this.waiting = [];
    for (const resolve of waiting) resolve();
  }

  /** A stream can be read with `for await` once. */
  [Symbol.asyncIterator](): AsyncIterator<string> {
    if (this.iterated) throw new TypeError("this stream has already been iterated");
    this.iterated = true;
    let finished = false;
    return {
      next: async (): Promise<IteratorResult<string>> => {
        while (!finished) {
          if (this.chunks.length > 0) return { value: this.chunks.shift()!, done: false };
          if (this.failure !== null) {
            finished = true;
            throw this.failure.error;
          }
          if (this.ended) break;
          await new Promise<void>((resolve) => this.waiting.push(resolve));
        }
        finished = true;
        return { value: undefined, done: true };
      },
      // Leaving the loop early stops passing chunks on; reading the reply carries on.
      return: async (): Promise<IteratorResult<string>> => {
        finished = true;
        return { value: undefined, done: true };
      },
    };
  }
}
