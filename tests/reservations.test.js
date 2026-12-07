import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import app from '../src/app.js';
import { prisma } from '../src/database/prisma.js';
import { hashPassword } from '../src/utils/password.js';

const uniq = () => Date.now() + Math.random().toString(36).slice(2, 6);

let adminToken;
let clientToken;
let agencyId;

const login = async (email, password) => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.accessToken;
};

const newVehicle = (overrides = {}) => ({
  brand: 'Toyota',
  model: 'Corolla',
  registration: `TN${uniq()}`.slice(0, 20),
  category: 'COMPACT',
  dailyPrice: 50,
  year: 2022,
  agencyId,
  ...overrides,
});

beforeAll(async () => {
  const id = uniq();

  // Administrateur et agence créés directement en base (modules Agence/Client pas encore écrits)
  const adminEmail = `admin${id}@test.tn`;
  await prisma.user.create({
    data: {
      name: 'Admin Test',
      email: adminEmail,
      password: await hashPassword('Admin12345'),
      role: 'ADMIN',
    },
  });
  const agency = await prisma.agency.create({
    data: {
      name: 'Agence Test',
      address: '1 rue du Test',
      city: 'Tunis',
      phone: '71000000',
      email: `agence${id}@test.tn`,
    },
  });
  agencyId = agency.id;

  // Client via l'API publique (le rôle est forcé à CLIENT)
  const clientEmail = `client${id}@test.tn`;
  await request(app).post('/api/auth/register').send({
    firstName: 'Ali',
    lastName: 'Ben Salah',
    email: clientEmail,
    password: 'Secret123',
    phone: '20123456',
    licenseNumber: `LIC${id}`,
  });

  // Deux connexions seulement : reste sous la limite de 5 tentatives
  adminToken = await login(adminEmail, 'Admin12345');
  clientToken = await login(clientEmail, 'Secret123');
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Véhicules : droits et validation', () => {
  it('création par un CLIENT → 403', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${clientToken}`)
      .send(newVehicle());
    expect(res.status).toBe(403);
  });

  it('création par un ADMIN avec des données valides → 201', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newVehicle());
    expect(res.status).toBe(201);
  });

  it('prix journalier négatif → 400', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newVehicle({ dailyPrice: -10 }));
    expect(res.status).toBe(400);
  });

  it('immatriculation déjà utilisée → 409', async () => {
    const registration = `TN${uniq()}`.slice(0, 20);
    const first = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newVehicle({ registration }));
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newVehicle({ registration }));
    expect(second.status).toBe(409);
  });
});

describe('Réservations : validation, chevauchement, annulation', () => {
  let vehicleId;
  let reservationId;

  const book = (body) =>
    request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${clientToken}`)
      .send(body);

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newVehicle());
    vehicleId = res.body.id;
  });

  it('date de fin antérieure à la date de début → 400', async () => {
    const res = await book({
      vehicleId,
      startDate: '2030-01-15T00:00:00Z',
      endDate: '2030-01-10T00:00:00Z',
    });
    expect(res.status).toBe(400);
  });

  it('véhicule inexistant → 404', async () => {
    const res = await book({
      vehicleId: 999999,
      startDate: '2030-01-10T00:00:00Z',
      endDate: '2030-01-15T00:00:00Z',
    });
    expect(res.status).toBe(404);
  });

  it('réservation valide → 201, prix calculé (5 jours × 50)', async () => {
    const res = await book({
      vehicleId,
      startDate: '2030-01-10T00:00:00Z',
      endDate: '2030-01-15T00:00:00Z',
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('PENDING');
    expect(Number(res.body.totalPrice)).toBe(250);
    reservationId = res.body.id;
  });

  it('période chevauchante (12 → 14 janvier) → 409', async () => {
    const res = await book({
      vehicleId,
      startDate: '2030-01-12T00:00:00Z',
      endDate: '2030-01-14T00:00:00Z',
    });
    expect(res.status).toBe(409);
  });

  it('intervalle semi-ouvert accepté (15 → 18 janvier) → 201', async () => {
    const res = await book({
      vehicleId,
      startDate: '2030-01-15T00:00:00Z',
      endDate: '2030-01-18T00:00:00Z',
    });
    expect(res.status).toBe(201);
  });

  it('annulation de la réservation → 200, statut CANCELLED', async () => {
    const res = await request(app)
      .patch(`/api/reservations/${reservationId}/cancel`)
      .set('Authorization', `Bearer ${clientToken}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
  });

  it('même période après annulation → 201', async () => {
    const res = await book({
      vehicleId,
      startDate: '2030-01-10T00:00:00Z',
      endDate: '2030-01-15T00:00:00Z',
    });
    expect(res.status).toBe(201);
  });
});