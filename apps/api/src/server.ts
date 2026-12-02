import { buildApp } from './app.js';

const app = buildApp();
const port = Number(process.env.API_PORT || 4000);
const host = process.env.API_HOST || '0.0.0.0';

try {
  await app.listen({ host, port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'Shutting down Sangama API');
  await app.close();
  process.exit(0);
};
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
