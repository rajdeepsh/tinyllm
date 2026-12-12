import type { ModelName } from "./types";

export interface ModelInfo {
  /** Total tokens the model can take: input plus output. */
  contextWindow: number;
  /** SGD per 1M input tokens. */
  inputPrice: number;
  /** SGD per 1M output tokens. */
  outputPrice: number;
}

export const MODELS: Readonly<Record<ModelName, Readonly<ModelInfo>>> = Object.freeze({
  "small-1": Object.freeze({ contextWindow: 8_000, inputPrice: 0.4, outputPrice: 2.0 }),
  "large-1": Object.freeze({ contextWindow: 32_000, inputPrice: 3.0, outputPrice: 15.0 }),
});

export const MODEL_NAMES = Object.freeze(Object.keys(MODELS) as ModelName[]);

export function isModelName(value: unknown): value is ModelName {
  return typeof value === "string" && Object.hasOwn(MODELS, value);
}
