const rl: Record<string, { count: number; ts: number }> = {};

export function sanitizeText(val: string, max = 500): string {
  return String(val ?? '').replace(/[<>]/g, '').slice(0, max).trim();
}

export function sanitizeNumber(val: string | number, min = 0, max = 9_999_999): number {
  const n = parseFloat(String(val));
  if (isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function checkRateLimit(key: string, limit = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rl[key];
  if (!entry || now - entry.ts > windowMs) { rl[key] = { count: 1, ts: now }; return true; }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}
