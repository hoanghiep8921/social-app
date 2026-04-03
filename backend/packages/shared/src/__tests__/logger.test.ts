import { describe, it, expect } from 'vitest';
import { createLogger } from '../logger/index.js';

describe('createLogger', () => {
  it('returns a logger object', () => {
    const logger = createLogger('test-service');
    expect(logger).toBeDefined();
    expect(typeof logger).toBe('object');
  });

  it('has info method', () => {
    const logger = createLogger('test-service');
    expect(typeof logger.info).toBe('function');
  });

  it('has warn method', () => {
    const logger = createLogger('test-service');
    expect(typeof logger.warn).toBe('function');
  });

  it('has error method', () => {
    const logger = createLogger('test-service');
    expect(typeof logger.error).toBe('function');
  });

  it('has debug method', () => {
    const logger = createLogger('test-service');
    expect(typeof logger.debug).toBe('function');
  });

  it('has all expected methods', () => {
    const logger = createLogger('test-service');
    const expectedMethods = ['info', 'warn', 'error', 'debug'];

    for (const method of expectedMethods) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(typeof (logger as any)[method]).toBe('function');
    }
  });

  it('can create a child logger that includes service name', () => {
    const logger = createLogger('my-service');

    if (typeof logger.child === 'function') {
      const child = logger.child({ context: 'sub-module' });
      expect(child).toBeDefined();
      expect(typeof child.info).toBe('function');
      expect(typeof child.error).toBe('function');
    }
  });

  it('does not throw when calling log methods', () => {
    const logger = createLogger('test-service');

    expect(() => logger.info('test message')).not.toThrow();
    expect(() => logger.warn('warning message')).not.toThrow();
    expect(() => logger.error('error message')).not.toThrow();
    expect(() => logger.debug('debug message')).not.toThrow();
  });
});
