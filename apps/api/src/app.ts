import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { z } from 'zod';

const issueSchema = z.object({
  title: z.string().trim().min(5).max(180),
  description: z.string().max(5000).optional(),
  category: z.enum(['Infrastructure', 'Environment', 'Public services', 'Safety', 'Community']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium')
});

export function buildApp() {
  const app = Fastify({ logger: process.env.NODE_ENV !== 'test', trustProxy: true });
  const origins = (process.env.WEB_ORIGIN || 'http://localhost:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);

  app.register(helmet);
  app.register(cors, { origin: origins, credentials: true });
  app.register(rateLimit, { max: 120, timeWindow: '1 minute' });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'sangama-api',
    version: '0.2.0'
  }));

  app.get('/ready', async (_request, reply) => reply.code(503).send({
    status: 'not_ready',
    reason: 'Database, authentication and tenant authorization are not configured.'
  }));

  app.get('/api/v1', async () => ({
    name: 'Sangama OS API',
    version: 'v1',
    status: 'foundation'
  }));

  app.post('/api/v1/issues', {
    config: { rateLimit: { max: 10, timeWindow: '1 minute' } }
  }, async (request, reply) => {
    const parsed = issueSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'VALIDATION_ERROR',
        details: parsed.error.flatten()
      });
    }
    return reply.code(503).send({
      error: 'SERVICE_NOT_CONFIGURED',
      message: 'Issue publishing is disabled until authentication, tenant authorization and database persistence are configured.'
    });
  });

  app.setErrorHandler((error: Error & { statusCode?: number }, request, reply) => {
    request.log.error({ err: error }, 'Request failed');
    const status = error.statusCode && error.statusCode >= 400 && error.statusCode < 500
      ? error.statusCode : 500;
    return reply.code(status).send({
      error: status === 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',
      message: status === 500 ? 'An unexpected error occurred.' : error.message
    });
  });

  return app;
}
