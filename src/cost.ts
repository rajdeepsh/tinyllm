/**
 * Cost of tokens in SGD, from the per-1M-token prices in models.ts.
 *
 * Money is rounded to the nearest S$1e-12, far below any real price, so repeated charges
 * do not drift: three charges of S$0.00001 take S$0.00003 off exactly.
 */

import { MODELS } from "./models";
import type { ModelName } from "./types";

/** Smallest amount of money tinyllm tracks, in SGD. */
export const MONEY_STEP = 1e-12;
const STEPS_PER_SGD = 1e12;
const STEPS_PER_PRICE_UNIT = 1e6; // prices are per 1M tokens: 1e12 / 1e6

/** Rounds an amount of SGD to the nearest MONEY_STEP. */
export function roundMoney(sgd: number): number {
  return Math.round(sgd * STEPS_PER_SGD) / STEPS_PER_SGD;
}

/** Cost = input tokens x input price + output tokens x output price (prices per 1M tokens). */
export function cost(model: ModelName, inputTokens: number, outputTokens: number): number {
  const { inputPrice, outputPrice } = MODELS[model];
  const pricePerMillion = inputTokens * inputPrice + outputTokens * outputPrice;
  return Math.round(pricePerMillion * STEPS_PER_PRICE_UNIT) / STEPS_PER_SGD;
}

/** Worst case: the reply uses every one of its max_output_tokens. */
export function worstCaseCost(model: ModelName, inputTokens: number, maxOutputTokens: number): number {
  return cost(model, inputTokens, maxOutputTokens);
}
