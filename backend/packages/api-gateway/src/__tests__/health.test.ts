import { describe, it, expect, afterEach } from 'vitest';
import { buildServer } from '../server.js';
import type { FastifyInstance } from 'fastify';

describe('Health endpoint', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /health returns 200', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
  });

  it('response body has status: "ok"', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    const body = JSON.parse(response.body);
    expect(body.status).toBe('ok');
  });

  it('response body has service: "api-gateway"', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    const body = JSON.parse(response.body);
    expect(body.service).toBe('api-gateway');
  });

  it('response body has timestamp as a valid ISO string', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    const body = JSON.parse(response.body);
    expect(body.timestamp).toBeDefined();
    expect(typeof body.timestamp).toBe('string');

    const parsed = new Date(body.timestamp);
    expect(parsed.toISOString()).toBe(body.timestamp);
  });

  it('response body has uptime as a positive number', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    const body = JSON.parse(response.body);
    expect(body.uptime).toBeDefined();
    expect(typeof body.uptime).toBe('number');
    expect(body.uptime).toBeGreaterThanOrEqual(0);
  });

  it('response has correct content-type header', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.headers['content-type']).toContain('application/json');
  });

  it('response body contains all required fields', async () => {
    app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    const body = JSON.parse(response.body);
    const requiredFields = ['status', 'service', 'timestamp', 'uptime'];

    for (const field of requiredFields) {
      expect(body).toHaveProperty(field);
    }
  });
});
