import { describe, it, expect, vi } from 'vitest';
import { generateId, generateOTP, hashContent, sleep, retry } from '../utils/index.js';

describe('generateId', () => {
  it('returns a valid UUID v4 format', () => {
    const id = generateId();
    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(id).toMatch(uuidV4Regex);
  });

  it('returns unique values on successive calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});

describe('generateOTP', () => {
  it('returns a 6-digit string', () => {
    const otp = generateOTP();
    expect(otp).toMatch(/^\d{6}$/);
  });

  it('returns a string, not a number', () => {
    const otp = generateOTP();
    expect(typeof otp).toBe('string');
  });

  it('can produce different values (not constant)', () => {
    const otps = new Set(Array.from({ length: 50 }, () => generateOTP()));
    expect(otps.size).toBeGreaterThan(1);
  });
});

describe('hashContent', () => {
  it('returns a consistent SHA-256 hash for the same input', () => {
    const hash1 = hashContent('hello world');
    const hash2 = hashContent('hello world');
    expect(hash1).toBe(hash2);
  });

  it('returns a hex string of length 64 (SHA-256)', () => {
    const hash = hashContent('test');
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('returns different hashes for different inputs', () => {
    const hash1 = hashContent('input A');
    const hash2 = hashContent('input B');
    expect(hash1).not.toBe(hash2);
  });

  it('handles empty string', () => {
    const hash = hashContent('');
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('sleep', () => {
  it('resolves after approximate delay', async () => {
    const start = Date.now();
    await sleep(100);
    const elapsed = Date.now() - start;
    expect(elapsed).toBeGreaterThanOrEqual(80);
    expect(elapsed).toBeLessThan(300);
  });

  it('resolves to undefined', async () => {
    const result = await sleep(10);
    expect(result).toBeUndefined();
  });
});

describe('retry', () => {
  it('returns result on first successful attempt', async () => {
    const fn = vi.fn().mockResolvedValue('success');
    const result = await retry(fn, { maxRetries: 3 });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries on failure up to maxRetries', async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('success');

    const result = await retry(fn, { maxRetries: 3, delay: 10 });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('throws after maxRetries exceeded', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('always fails'));

    await expect(retry(fn, { maxRetries: 2, delay: 10 })).rejects.toThrow('always fails');
    // Initial attempt + 2 retries = 3 calls
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('respects delay between retries', async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('ok');

    const start = Date.now();
    await retry(fn, { maxRetries: 2, delay: 50 });
    const elapsed = Date.now() - start;

    expect(elapsed).toBeGreaterThanOrEqual(30);
  });
});
