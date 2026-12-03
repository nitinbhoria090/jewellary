import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server.js';

describe('Royal Jewellers API', () => {
  it('reports health', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('returns public settings', async () => {
    const response = await request(app).get('/api/settings');
    expect(response.status).toBe(200);
    expect(response.body.businessName).toBeDefined();
  });

  it('validates customer enquiries', async () => {
    const response = await request(app).post('/api/enquiries').send({ customerName: 'A', phone: 'bad', message: 'x' });
    expect(response.status).toBe(400);
  });

  it('protects admin enquiries', async () => {
    const response = await request(app).get('/api/enquiries');
    expect(response.status).toBe(401);
  });

  it('protects product creation', async () => {
    const response = await request(app).post('/api/products').send({});
    expect(response.status).toBe(401);
  });
});
