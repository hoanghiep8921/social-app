import pino from 'pino';

const PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/g;

function maskPII(value: string): string {
  return value.replace(PHONE_REGEX, (match) => {
    if (match.length < 8) return match; // skip short numbers
    const visible = match.slice(-4);
    return '***' + visible;
  });
}

const redactPaths = ['req.headers.authorization', 'req.headers.cookie'];

export function createLogger(service: string, level?: string) {
  return pino({
    name: service,
    level: level ?? process.env['LOG_LEVEL'] ?? 'info',
    redact: redactPaths,
    formatters: {
      level(label) {
        return { level: label };
      },
    },
    serializers: {
      ...pino.stdSerializers,
      msg(msg: unknown) {
        if (typeof msg === 'string') return maskPII(msg);
        return msg;
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  });
}

export function createChildLogger(parent: pino.Logger, context: Record<string, unknown>) {
  return parent.child(context);
}

export type Logger = pino.Logger;
