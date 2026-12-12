/**
 * API key format: "tl-" + tier + "-" + 8 lowercase letters or digits + check digit.
 *
 * - tier: "free", "build" or "scale", in lowercase
 * - check digit = (sum of the digits among the 8 characters) mod 10, so 0 if there are none
 *
 * e.g. "tl-build-4821abcd5": 4 + 8 + 2 + 1 = 15, so the check digit is 5.
 */

export type Tier = "free" | "build" | "scale";

const KEY_FORMAT = /^tl-(free|build|scale)-([a-z0-9]{8})([0-9])$/;

/** The check digit for the 8 characters after the tier. */
export function checkDigit(chars: string): number {
  let sum = 0;
  for (const c of chars) {
    if (c >= "0" && c <= "9") sum += Number(c);
  }
  return sum % 10;
}

/** The key's tier, or `null` if the key is invalid. */
export function keyTier(apiKey: unknown): Tier | null {
  if (typeof apiKey !== "string") return null;
  const match = KEY_FORMAT.exec(apiKey);
  if (match === null) return null;
  const [, tier, chars, digit] = match;
  return checkDigit(chars!) === Number(digit) ? (tier as Tier) : null;
}

export function isValidKey(apiKey: unknown): boolean {
  return keyTier(apiKey) !== null;
}
