import request from 'supertest';
import { describe, it, expect } from 'vitest';
import app from '../src/app.js';

const uniq = () => Date.now() + Math.random().toString(36).slice(2, 6);

describe('API LocaCar', () => {
  it('GET /api/health → 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  it('GET /api/vehicles sans token → 401', async () => {
    const res = await request(app).get('/api/vehicles');
    expect(res.status).toBe(401);
  });

  it('inscription : le rôle ADMIN envoyé dans le body est ignoré', async () => {
    const id = uniq();
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'Ali',
      lastName: 'Ben Salah',
      email: `client${id}@test.tn`,
      password: 'Secret123',
      phone: '20123456',
      licenseNumber: `LIC${id}`,
      role: 'ADMIN',
    });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('CLIENT');
    expect(res.body.password).toBeUndefined();
  });

  // Doit rester le DERNIER test du fichier : le limiteur de connexion est partagé dans ce module
  it('connexion : la 6e tentative échoue avec 429', async () => {
    for (let i = 0; i < 5; i++) {
      const r = await request(app).post('/api/auth/login').send({ email: 'x@test.tn', password: 'mauvais' });
      expect(r.status).toBe(401);
    }
    const res = await request(app).post('/api/auth/login').send({ email: 'x@test.tn', password: 'mauvais' });
    expect(res.status).toBe(429);
  });
});