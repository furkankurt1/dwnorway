/** Donation amounts are whole NOK, never truncated or rounded user input. */
export function isValidDonationAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 10 && value <= 100000;
}

export function parseDonationAmount(input: string): number | null {
  const value = input.trim();
  if (!/^[0-9]+$/.test(value)) return null;
  const amount = Number(value);
  return isValidDonationAmount(amount) ? amount : null;
}
