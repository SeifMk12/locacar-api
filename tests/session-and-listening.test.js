import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import app from '../src/app.js';
import { prisma } from '../src/database/prisma.js';
import { hashPassword } from '../src/utils/password.js';

const uniq = () => Date.now() + Math.random().toString(36).slice(2, 6);

let adminToken;
let clientToken;
let clientEmail;
let agencyId;

const loginRes = (email, password) =>
  request(app).post('/api/auth/login').send({ email, password });

// Ce fichier fait 4 connexions au total : sous la limite de 5 par 15 min
beforeAll(async () => {
  const id = uniq();

  const adminEmail = `admin${id}@test.tn`;
  await prisma.user.create({
    data: {
      name: 'Admin Listing',
      email: adminEmail,
      password: await hashPassword('Admin12345'),
      role: 'ADMIN',
    },
  });

  const agency = await prisma.agency.create({
    data: {
      name: 'Agence Listing',
      address: '2 rue du Test',
      city: 'Sfax',
      phone: '74000000',
      email: `listing${id}@test.tn`,
    },
  });
  agencyId = agency.id;

  clientEmail = `listclient${id}@test.tn`;
  await request(app).post('/api/auth/register').send({
    firstName: 'Sana',
    lastName: 'Trabelsi',
    email: clientEmail,
    password: 'Secret123',
    phone: '98123456',
    licenseNumber: `LIC${id}`,
  });

  adminToken = (await loginRes(adminEmail, 'Admin12345')).body.accessToken;
  clientToken = (await loginRes(clientEmail, 'Secret123')).body.accessToken;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Authentification : cookie et déconnexion', () => {
  it('connexion valide → 200, access token et cookie refreshToken HttpOnly', async () => {
    const res = await loginRes(clientEmail, 'Secret123');
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();

    const cookie = res.headers['set-cookie']?.find((c) => c.startsWith('refreshToken='));
    expect(cookie).toBeDefined();
    expect(cookie).toMatch(/HttpOnly/i);
  });

  it('déconnexion → 204, cookie supprimé, refresh token révoqué', async () => {
    const login = await loginRes(clientEmail, 'Secret123');
    const cookie = login.headers['set-cookie']
      .find((c) => c.startsWith('refreshToken='))
      .split(';')[0];

    const out = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(out.status).toBe(204);

    const cleared = out.headers['set-cookie'].find((c) => c.startsWith('refreshToken='));
    expect(cleared).toMatch(/Expires=Thu, 01 Jan 1970/);

    // Le refresh token révoqué ne doit plus permettre de renouveler la session
    const refresh = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
    expect(refresh.status).toBe(401);
  });
});

describe('Consultation des véhicules', () => {
  it('liste des véhicules avec un token CLIENT → 200 et structure paginée', async () => {
    const res = await request(app)
      .get('/api/vehicles')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toMatchObject({ page: 1, limit: 10 });
    expect(typeof res.body.pagination.total).toBe('number');
  });
});

describe('Réservations récentes', () => {
  beforeAll(async () => {
    const vehicle = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        brand: 'Kia',
        model: 'Ceed',
        registration: `RC${uniq()}`.slice(0, 20),
        category: 'COMPACT',
        dailyPrice: 40,
        year: 2021,
        agencyId,
      });

    // 6 périodes non chevauchantes, pour tester la limite à 5
    for (let i = 0; i < 6; i++) {
      const start = 1 + i * 2;
      const pad = (n) => String(n).padStart(2, '0');
      await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          vehicleId: vehicle.body.id,
          startDate: `2031-03-${pad(start)}T00:00:00Z`,
          endDate: `2031-03-${pad(start + 1)}T00:00:00Z`,
        });
    }
  });

  it('limit=5 → au maximum 5 résultats, triés par date de création décroissante', async () => {
    const res = await request(app)
      .get('/api/reservations/recent?limit=5')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.length).toBeLessThanOrEqual(5);

    const dates = res.body.map((r) => new Date(r.createdAt).getTime());
    const sorted = [...dates].sort((a, b) => b - a);
    expect(dates).toEqual(sorted);
  });
});