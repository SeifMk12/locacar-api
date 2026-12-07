import { Router } from 'express';
import * as ctrl from '../controllers/statistics.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { z } from 'zod';

const router = Router();
const admin = authorize('ADMIN');
const statsYearQuery = z.object({
  year: z.coerce.number().int().min(2000).max(2100).default(new Date().getFullYear()),
});



/**
 * @openapi
 * /api/reservations:
 *   post:
 *     summary: Créer une réservation (PENDING, prix calculé côté serveur)
 *     tags: [Reservations]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [vehicleId, startDate, endDate]
 *             properties:
 *               vehicleId: { type: integer, example: 2 }
 *               startDate: { type: string, format: date-time, example: "2030-01-10T00:00:00Z" }
 *               endDate: { type: string, format: date-time, example: "2030-01-15T00:00:00Z" }
 *     responses:
 *       201: { description: Réservation créée }
 *       400: { description: Données invalides }
 *       404: { description: Véhicule introuvable }
 *       409: { description: Véhicule déjà réservé sur cette période }
 */


/**
 * @openapi
 * /api/statistics/general:
 *   get:
 *     summary: Statistiques générales (ADMIN)
 *     tags: [Statistics]
 *     responses:
 *       200:
 *         description: Compteurs globaux
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalVehicles: { type: integer, example: 12 }
 *                 availableVehicles: { type: integer, example: 10 }
 *                 totalCustomers: { type: integer, example: 4 }
 *                 totalReservations: { type: integer, example: 7 }
 *                 ongoingReservations: { type: integer, example: 1 }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
router.get('/general', authenticate, admin, ctrl.general);


/**
 * @openapi
 * /api/statistics/reservations:
 *   get:
 *     summary: Statistiques des réservations pour une année (ADMIN)
 *     tags: [Statistics]
 *     parameters:
 *       - { in: query, name: year, schema: { type: integer, default: 2026, minimum: 2000, maximum: 2100 } }
 *     responses:
 *       200:
 *         description: Synthèse annuelle
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 year: { type: integer, example: 2026 }
 *                 totalReservations: { type: integer, example: 7 }
 *                 revenue: { type: number, description: Somme des réservations COMPLETED, example: 350 }
 *                 averageRentalDays: { type: number, example: 3.5 }
 *                 mostReservedVehicle:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     id: { type: integer }
 *                     brand: { type: string }
 *                     model: { type: string }
 *                     registration: { type: string }
 *                     reservationsCount: { type: integer }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
router.get('/reservations', authenticate, admin, validate({ query: statsYearQuery }), ctrl.reservations);







router.get('/general', authenticate, admin, ctrl.general);
router.get(
  '/reservations',
  authenticate,
  admin,
  validate({
    query: z.object({
      year: z.coerce.number().int().min(2000).max(2100).default(new Date().getFullYear()),
    }),
  }),
  ctrl.reservations,
);

export default router;