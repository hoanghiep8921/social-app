import { describe, it, expect } from 'vitest';
import {
  AppError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  RateLimitError,
} from '../errors/index.js';

describe('AppError', () => {
  it('has statusCode, code, message, and isOperational properties', () => {
    const error = new AppError('Something went wrong', 500, 'INTERNAL_ERROR');

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.message).toBe('Something went wrong');
    expect(error.statusCode).toBe(500);
    expect(error.code).toBe('INTERNAL_ERROR');
    expect(error.isOperational).toBe(true);
  });

  it('defaults isOperational to true', () => {
    const error = new AppError('Oops', 400, 'BAD_REQUEST');
    expect(error.isOperational).toBe(true);
  });

  it('allows overriding isOperational to false', () => {
    const error = new AppError('Fatal', 500, 'FATAL', false);
    expect(error.isOperational).toBe(false);
  });

  it('is an instance of Error', () => {
    const error = new AppError('Test', 500, 'TEST');
    expect(error).toBeInstanceOf(Error);
    expect(error.stack).toBeDefined();
  });
});

describe('NotFoundError', () => {
  it('has statusCode 404', () => {
    const error = new NotFoundError('Resource not found');
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe('Resource not found');
  });

  it('is an instance of AppError', () => {
    const error = new NotFoundError('Not found');
    expect(error).toBeInstanceOf(AppError);
  });

  it('has a NOT_FOUND error code', () => {
    const error = new NotFoundError('Missing');
    expect(error.code).toBe('NOT_FOUND');
  });
});

describe('ValidationError', () => {
  it('has statusCode 400', () => {
    const error = new ValidationError('Invalid input');
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe('Invalid input');
  });

  it('is an instance of AppError', () => {
    const error = new ValidationError('Bad data');
    expect(error).toBeInstanceOf(AppError);
  });

  it('has a VALIDATION_ERROR error code', () => {
    const error = new ValidationError('Bad');
    expect(error.code).toBe('VALIDATION_ERROR');
  });
});

describe('UnauthorizedError', () => {
  it('has statusCode 401', () => {
    const error = new UnauthorizedError('Not authenticated');
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe('Not authenticated');
  });

  it('is an instance of AppError', () => {
    const error = new UnauthorizedError('Unauthorized');
    expect(error).toBeInstanceOf(AppError);
  });

  it('has an UNAUTHORIZED error code', () => {
    const error = new UnauthorizedError('No token');
    expect(error.code).toBe('UNAUTHORIZED');
  });
});

describe('ForbiddenError', () => {
  it('has statusCode 403', () => {
    const error = new ForbiddenError('Access denied');
    expect(error.statusCode).toBe(403);
    expect(error.message).toBe('Access denied');
  });

  it('is an instance of AppError', () => {
    const error = new ForbiddenError('Forbidden');
    expect(error).toBeInstanceOf(AppError);
  });

  it('has a FORBIDDEN error code', () => {
    const error = new ForbiddenError('No access');
    expect(error.code).toBe('FORBIDDEN');
  });
});

describe('ConflictError', () => {
  it('has statusCode 409', () => {
    const error = new ConflictError('Already exists');
    expect(error.statusCode).toBe(409);
    expect(error.message).toBe('Already exists');
  });

  it('is an instance of AppError', () => {
    const error = new ConflictError('Conflict');
    expect(error).toBeInstanceOf(AppError);
  });

  it('has a CONFLICT error code', () => {
    const error = new ConflictError('Duplicate');
    expect(error.code).toBe('CONFLICT');
  });
});

describe('RateLimitError', () => {
  it('has statusCode 429', () => {
    const error = new RateLimitError('Too many requests');
    expect(error.statusCode).toBe(429);
    expect(error.message).toBe('Too many requests');
  });

  it('is an instance of AppError', () => {
    const error = new RateLimitError('Rate limited');
    expect(error).toBeInstanceOf(AppError);
  });

  it('has a RATE_LIMIT_EXCEEDED error code', () => {
    const error = new RateLimitError('Slow down');
    expect(error.code).toBe('RATE_LIMIT_EXCEEDED');
  });
});
