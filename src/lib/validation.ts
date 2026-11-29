
export function isValidObjectId(value: string): boolean {
  return /^[a-f\d]{24}$/i.test(value);
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPassword(value: string): boolean {
  return value.length >= 8 && value.length <= 128;
}

export function sanitizeSearchQuery(value: string): string {
  return value
    .trim()
    .replace(/[<>$]/g, "")
    .slice(0, 100);
}

export function parsePositiveInteger(
  value: unknown,
  fallback: number,
  maximum = 100
): number {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.min(parsed, maximum);
}

export function isValidMediaType(
  value: unknown
): value is "movie" | "series" {
  return value === "movie" || value === "series";
}
