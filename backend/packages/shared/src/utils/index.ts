import { randomUUID, createHash } from 'node:crypto';

/**
 * Generate a UUID v4.
 */
export function generateId(): string {
  return randomUUID();
}

/**
 * Generate a 6-digit OTP code.
 */
export function generateOTP(): string {
  const otp = Math.floor(100000 + Math.random() * 900000);
  return otp.toString();
}

/**
 * SHA-256 hash of a string (useful for cache keys).
 */
export function hashContent(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

/**
 * Promise-based delay.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Options for retry function.
 */
export interface RetryOptions {
  maxRetries?: number;
  delay?: number;
}

/**
 * Retry a function with exponential backoff.
 * Supports both positional args and options object.
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options?: RetryOptions | number,
  backoffMs?: number,
): Promise<T> {
  let maxRetries: number;
  let delay: number;

  if (typeof options === 'number') {
    maxRetries = options;
    delay = backoffMs ?? 1000;
  } else {
    maxRetries = options?.maxRetries ?? 3;
    delay = options?.delay ?? 1000;
  }

  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxRetries) {
        const waitTime = delay * Math.pow(2, attempt);
        await sleep(waitTime);
      }
    }
  }

  throw lastError;
}
