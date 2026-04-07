import type { FastifyInstance, FastifyError } from 'fastify';
import { AppError, createLogger } from '@guardian/shared';
import type { ErrorResponse } from '@guardian/shared';

const logger = createLogger('api-gateway:error');

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error: FastifyError | AppError | Error, request, reply) => {
    const reqId = request.id;

    // Handle AppError (our custom errors)
    if (error instanceof AppError) {
      logger.warn(
        { reqId, code: error.code, statusCode: error.statusCode },
        error.message,
      );

      const response: ErrorResponse = {
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      };

      return reply.status(error.statusCode).send(response);
    }

    // Handle Fastify validation errors
    if ('validation' in error && error.validation) {
      const response: ErrorResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: error.validation,
        },
      };

      return reply.status(400).send(response);
    }

    // Handle rate limit errors
    if ('statusCode' in error && error.statusCode === 429) {
      const response: ErrorResponse = {
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests',
        },
      };

      return reply.status(429).send(response);
    }

    // Unhandled errors
    logger.error({ reqId, err: error }, 'Unhandled error');

    const response: ErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    };

    return reply.status(500).send(response);
  });
}
