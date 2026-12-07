import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import app from '../src/app.js';
import { prisma } from '../src/database/prisma.js';
import { hashPassword } from '../src/utils/password.js';

const uniq = () => Date.now() + Math.random().toString(36).slice(2, 6);
const login = async (email, password) =>
  (await request(app).post('/api/auth/login').send({ email, password })).body.accessToken;

// 3 connexions dans ce fichier : sous la limite de 5 par 15 min
let adminToken, tokenA, tokenB, customerA, customerB, agencyId;

beforeAll(async () => {
  const id = uniq();
  const adminEmail = `adm${id}@test.tn`;
  const emailA = `a${id}@test.tn`;
  const emailB = `b${id}@test.tn`;

  await prisma.user.create({
    data: { name: 'Admin Acces', email: adminEmail, password: await hashPassword('Admin12345'), role: 'ADMIN' },
  });

  await request(app).post('/api/auth/register').send({
    firstName: 'Ali', lastName: 'Test', email: emailA, password: 'Secret123',
    phone: '20123456', licenseNumber: `LICA${id}`,
  });
  await request(app).post('/api/auth/register').send({
    firstName: 'Sana', lastName: 'Test', email: emailB, password: 'Secret123',
    phone: '20654321', licenseNumber: `LICB${id}`,
  });

  customerA = await prisma.customer.findUnique({ where: { email: emailA } });
  customerB = await prisma.customer.findUnique({ where: { email: emailB } });

  adminToken = await login(adminEmail, 'Admin12345');
  tokenA = await login(emailA, 'Secret123');
  tokenB = await login(emailB, 'Secret123');
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Profils clients : règles d\'accès', () => {
  it('un client consulte son propre profil → 200', async () => {
    const res = await request(app)
      .get(`/api/customers/${customerA.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
  });

  it('scénario 16 : un client consulte le profil d\'un autre client → 403', async () => {
    const res = await request(app)
      .get(`/api/customers/${customerB.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
  });

  it('un client modifie le profil d\'un autre client → 403', async () => {
    const res = await request(app)
      .patch(`/api/customers/${customerB.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ phone: '99999999' });
    expect(res.status).toBe(403);
  });

  it('un client liste tous les clients → 403', async () => {
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
  });

  it('anti mass-assignment : userId envoyé par le client est ignoré', async () => {
    const res = await request(app)
      .patch(`/api/customers/${customerA.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ phone: '98000000', userId: customerB.userId });
    expect(res.status).toBe(200);
    expect(res.body.userId).toBe(customerA.userId);
  });
});

describe('Agences : règles d\'accès et suppression', () => {
  it('un client crée une agence → 403', async () => {
    const res = await request(app)
      .post('/api/agencies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'X', address: 'X', city: 'Tunis', phone: '71000000', email: `x${uniq()}@test.tn` });
    expect(res.status).toBe(403);
  });

  it('un admin crée une agence → 201', async () => {
    const res = await request(app)
      .post('/api/agencies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Agence Centre', address: '3 avenue Test', city: 'Tunis', phone: '71111111', email: `centre${uniq()}@test.tn` });
    expect(res.status).toBe(201);
    agencyId = res.body.id;
  });

  it('un client lit la liste des agences → 200', async () => {
    const res = await request(app)
      .get('/api/agencies')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
  });

  it('suppression d\'une agence qui possède des véhicules → 409', async () => {
    await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        brand: 'Peugeot', model: '208', registration: `AG${uniq()}`.slice(0, 20),
        category: 'ECONOMY', dailyPrice: 35, year: 2020, agencyId,
      });

    const res = await request(app)
      .delete(`/api/agencies/${agencyId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(409);
  });
});