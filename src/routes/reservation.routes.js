import { Router } from 'express';
import * as ctrl from '../controllers/reservation.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import * as v from '../validators/reservation.validator.js';

const router = Router();
const staff = authorize('ADMIN', 'AGENT');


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
 * /api/reservations:
 *   get:
 *     summary: Liste des réservations autorisées (un CLIENT ne voit que les siennes)
 *     tags: [Reservations]
 *     parameters:
 *       - { in: query, name: customerId, schema: { type: integer } }
 *       - { in: query, name: vehicleId, schema: { type: integer } }
 *     responses:
 *       200: { description: Liste des réservations }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/', authenticate, validate(v.listReservationsValidator), ctrl.list);


/**
 * @openapi
 * /api/reservations/recent:
 *   get:
 *     summary: Dernières réservations, triées par date de création décroissante
 *     tags: [Reservations]
 *     parameters:
 *       - { in: query, name: limit, schema: { type: integer, default: 5, minimum: 1, maximum: 50 } }
 *     responses:
 *       200: { description: Au maximum "limit" réservations }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/recent', authenticate, validate(v.recentReservationsValidator), ctrl.recent);

/**
 * @openapi
 * /api/reservations/{id}:
 *   get:
 *     summary: Détail d'une réservation (propriétaire ou staff)
 *     tags: [Reservations]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Réservation trouvée }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', authenticate, validate(v.reservationIdValidator), ctrl.getById);


/**
 * @openapi
 * /api/reservations/{id}/cancel:
 *   patch:
 *     summary: Annuler une réservation (PENDING ou CONFIRMED)
 *     tags: [Reservations]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Réservation annulée (statut CANCELLED) }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.patch('/:id/cancel', authenticate, validate(v.reservationIdValidator), ctrl.cancel);


/**
 * @openapi
 * /api/reservations/{id}/confirm:
 *   patch:
 *     summary: Confirmer une réservation PENDING (ADMIN, AGENT)
 *     tags: [Reservations]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Réservation confirmée (statut CONFIRMED) }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.patch('/:id/confirm', authenticate, staff, validate(v.reservationIdValidator), ctrl.confirm);


/**
 * @openapi
 * /api/reservations/{id}/complete:
 *   patch:
 *     summary: Terminer une réservation CONFIRMED (ADMIN, AGENT)
 *     tags: [Reservations]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Location terminée (statut COMPLETED) }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.patch('/:id/complete', authenticate, staff, validate(v.reservationIdValidator), ctrl.complete);


// /recent DOIT être déclaré avant /:id, sinon "recent" serait pris pour un id
router.get('/', authenticate, validate(v.listReservationsValidator), ctrl.list);
router.get('/recent', authenticate, validate(v.recentReservationsValidator), ctrl.recent);
router.get('/:id', authenticate, validate(v.reservationIdValidator), ctrl.getById);
router.post('/', authenticate, validate(v.createReservationValidator), ctrl.create);
router.patch('/:id/cancel', authenticate, validate(v.reservationIdValidator), ctrl.cancel);
router.patch('/:id/confirm', authenticate, staff, validate(v.reservationIdValidator), ctrl.confirm);
router.patch('/:id/complete', authenticate, staff, validate(v.reservationIdValidator), ctrl.complete);

export default router;