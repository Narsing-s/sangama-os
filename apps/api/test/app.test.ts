import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';

const app = buildApp();
after(async () => app.close());

test('health endpoint reports liveness', async () => {
  const response = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().status, 'ok');
});

test('readiness stays closed until production dependencies exist', async () => {
  const response = await app.inject({ method: 'GET', url: '/ready' });
  assert.equal(response.statusCode, 503);
  assert.equal(response.json().status, 'not_ready');
});

test('issue endpoint rejects invalid payloads', async () => {
  const response = await app.inject({
    method: 'POST', url: '/api/v1/issues',
    payload: { title: 'bad', category: 'Unknown' }
  });
  assert.equal(response.statusCode, 400);
  assert.equal(response.json().error, 'VALIDATION_ERROR');
});

test('issue endpoint does not pretend to publish without auth and persistence', async () => {
  const response = await app.inject({
    method: 'POST', url: '/api/v1/issues',
    payload: { title: 'Repair the public streetlight', category: 'Infrastructure' }
  });
  assert.equal(response.statusCode, 503);
  assert.equal(response.json().error, 'SERVICE_NOT_CONFIGURED');
});
