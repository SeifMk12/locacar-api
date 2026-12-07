import { Router } from 'express';
import * as ctrl from '../controllers/agency.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import * as v from '../validators/agency.validator.js';

const router = Router();
const admin = authorize('ADMIN');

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
 * /api/agencies:
 *   get:
 *     summary: Liste des agences (lecture pour tous les utilisateurs authentifiés)
 *     tags: [Agencies]
 *     responses:
 *       200: { description: Liste des agences }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/', authenticate, ctrl.list);


/**
 * @openapi
 * /api/agencies/{id}:
 *   get:
 *     summary: Détail d'une agence
 *     tags: [Agencies]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Agence trouvée }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', authenticate, validate(v.idValidator), ctrl.getById);


/**
 * @openapi
 * /api/agencies:
 *   post:
 *     summary: Ajouter une agence (ADMIN)
 *     tags: [Agencies]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, address, city, phone, email]
 *             properties:
 *               name: { type: string, example: Agence Centre }
 *               address: { type: string, example: 3 avenue Habib Bourguiba }
 *               city: { type: string, example: Tunis }
 *               phone: { type: string, example: "71111111" }
 *               email: { type: string, format: email, example: centre@locacar.tn }
 *     responses:
 *       201: { description: Agence créée }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
router.post('/', authenticate, admin, validate(v.createValidator), ctrl.create);

/**
 * @openapi
 * /api/agencies/{id}:
 *   put:
 *     summary: Remplacer les informations d'une agence (ADMIN)
 *     tags: [Agencies]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, address, city, phone, email]
 *             properties:
 *               name: { type: string }
 *               address: { type: string }
 *               city: { type: string }
 *               phone: { type: string }
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: Agence remplacée }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.put('/:id', authenticate, admin, validate(v.replaceValidator), ctrl.replace);

/**
 * @openapi
 * /api/agencies/{id}:
 *   patch:
 *     summary: Modifier partiellement une agence (ADMIN)
 *     tags: [Agencies]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               name: { type: string }
 *               address: { type: string }
 *               city: { type: string }
 *               phone: { type: string }
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: Agence modifiée }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch('/:id', authenticate, admin, validate(v.updateValidator), ctrl.update);

/**
 * @openapi
 * /api/agencies/{id}:
 *   delete:
 *     summary: Supprimer une agence (ADMIN, refusé si elle possède des véhicules)
 *     tags: [Agencies]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Agence supprimée }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.delete('/:id', authenticate, admin, validate(v.idValidator), ctrl.remove);

// Lecture : tous les utilisateurs authentifiés. Écriture : ADMIN uniquement.
router.get('/', authenticate, ctrl.list);
router.get('/:id', authenticate, validate(v.idValidator), ctrl.getById);
router.post('/', authenticate, admin, validate(v.createValidator), ctrl.create);
router.put('/:id', authenticate, admin, validate(v.replaceValidator), ctrl.replace);
router.patch('/:id', authenticate, admin, validate(v.updateValidator), ctrl.update);
router.delete('/:id', authenticate, admin, validate(v.idValidator), ctrl.remove);

export default router;