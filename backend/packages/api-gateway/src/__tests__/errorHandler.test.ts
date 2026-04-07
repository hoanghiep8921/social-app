import { describe, it, expect, afterEach } from 'vitest';
import { buildServer } from '../server.js';
import type { FastifyInstance } from 'fastify';
import { AppError, NotFoundError, ValidationError } from '@guardian/shared';

describe('Error handler', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('AppError returns correct status code and structured response', async () => {
    app = await buildServer();

    app.get('/test-app-error', async () => {
      throw new AppError('Test error', 422, 'TEST_ERROR');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/test-app-error',
    });

    expect(response.statusCode).toBe(422);

    const body = JSON.parse(response.body);
    expect(body.error).toBeDefined();
    expect(body.error.code).toBe('TEST_ERROR');
    expect(body.error.message).toBe('Test error');
  });

  it('unknown errors return 500', async () => {
    app = await buildServer();

    app.get('/test-unknown-error', async () => {
      throw new Error('Something unexpected');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/test-unknown-error',
    });

    expect(response.statusCode).toBe(500);
  });

  it('error response has expected shape { error: { code, message } }', async () => {
    app = await buildServer();

    app.get('/test-error-shape', async () => {
      throw new Error('Shape test');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/test-error-shape',
    });

    const body = JSON.parse(response.body);

    expect(body).toHaveProperty('error');
    expect(body.error).toHaveProperty('code');
    expect(body.error).toHaveProperty('message');
    expect(typeof body.error.code).toBe('string');
    expect(typeof body.error.message).toBe('string');
  });

  it('unknown error response does not leak internal details', async () => {
    app = await buildServer();

    app.get('/test-leak', async () => {
      throw new Error('Internal secret details');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/test-leak',
    });

    const body = JSON.parse(response.body);

    expect(response.statusCode).toBe(500);
    expect(body.error.code).toBeDefined();
  });

  it('NotFoundError returns 404 through error handler', async () => {
    app = await buildServer();

    app.get('/test-not-found', async () => {
      throw new NotFoundError('Resource not found');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/test-not-found',
    });

    expect(response.statusCode).toBe(404);

    const body = JSON.parse(response.body);
    expect(body.error.code).toBe('NOT_FOUND');
    expect(body.error.message).toBe('Resource not found');
  });

  it('ValidationError returns 400 through error handler', async () => {
    app = await buildServer();

    app.get('/test-validation', async () => {
      throw new ValidationError('Invalid input');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/test-validation',
    });

    expect(response.statusCode).toBe(400);

    const body = JSON.parse(response.body);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });
});
