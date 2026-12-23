import { afterAll, describe, expect, it } from 'vitest';
import { createServer } from '../src/index.js';

describe('legal pages', () => {
  const app = createServer();

  afterAll(async () => {
    await app.stop();
  });

  it('serves the privacy policy and terms of use as HTML', async () => {
    const privacy = await app.fastify.inject({ method: 'GET', url: '/privacidade' });
    expect(privacy.statusCode).toBe(200);
    expect(privacy.headers['content-type']).toContain('text/html');
    expect(privacy.body).toContain('Política de Privacidade');
    expect(privacy.body).toContain('mailto:wandersilva5@gmail.com');

    const terms = await app.fastify.inject({ method: 'GET', url: '/termos' });
    expect(terms.statusCode).toBe(200);
    expect(terms.headers['content-type']).toContain('text/html');
    expect(terms.body).toContain('Termos de Uso');

    const home = await app.fastify.inject({ method: 'GET', url: '/' });
    expect(home.statusCode).toBe(200);
    expect(home.body).toContain('/privacidade');
    expect(home.body).toContain('/termos');

    const alias = await app.fastify.inject({ method: 'GET', url: '/privacy' });
    expect(alias.statusCode).toBe(200);

    const deletion = await app.fastify.inject({ method: 'GET', url: '/exclusao' });
    expect(deletion.statusCode).toBe(200);
    expect(deletion.body).toContain('Exclusão de Dados');
  });
});
