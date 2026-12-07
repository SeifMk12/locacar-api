import { Router } from 'express';
import * as ctrl from '../controllers/customer.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import * as v from '../validators/customer.validator.js';

const router = Router();
const staff = authorize('ADMIN', 'AGENT');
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
 * /api/customers:
 *   get:
 *     summary: Liste des profils clients (ADMIN, AGENT)
 *     tags: [Customers]
 *     responses:
 *       200: { description: Liste des clients }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
router.get('/', authenticate, staff, ctrl.list);


/**
 * @openapi
 * /api/customers/{id}:
 *   get:
 *     summary: Détail d'un profil (le client ne voit que le sien)
 *     tags: [Customers]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Profil trouvé }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', authenticate, validate(v.idValidator), ctrl.getById);


/**
 * @openapi
 * /api/customers:
 *   post:
 *     summary: Créer un profil client pour un compte existant (ADMIN)
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, firstName, lastName, email, phone, licenseNumber]
 *             properties:
 *               userId: { type: integer, example: 5 }
 *               firstName: { type: string, example: Sana }
 *               lastName: { type: string, example: Trabelsi }
 *               email: { type: string, format: email }
 *               phone: { type: string, example: "98123456" }
 *               licenseNumber: { type: string, example: "LIC654321" }
 *     responses:
 *       201: { description: Profil créé }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.post('/', authenticate, admin, validate(v.createValidator), ctrl.create);


/**
 * @openapi
 * /api/customers/{id}:
 *   put:
 *     summary: Remplacer les informations d'un profil (propriétaire ou ADMIN)
 *     tags: [Customers]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email, phone, licenseNumber]
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               licenseNumber: { type: string }
 *     responses:
 *       200: { description: Profil remplacé }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.put('/:id', authenticate, validate(v.replaceValidator), ctrl.replace);


/**
 * @openapi
 * /api/customers/{id}:
 *   patch:
 *     summary: Modifier partiellement un profil (propriétaire ou ADMIN). Le champ userId est ignoré.
 *     tags: [Customers]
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
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               licenseNumber: { type: string }
 *     responses:
 *       200: { description: Profil modifié }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch('/:id', authenticate, validate(v.updateValidator), ctrl.update);

/**
 * @openapi
 * /api/customers/{id}:
 *   delete:
 *     summary: Supprimer un profil (ADMIN, refusé si réservations actives)
 *     tags: [Customers]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Profil supprimé }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.delete('/:id', authenticate, admin, validate(v.idValidator), ctrl.remove);

// authorize est placé avant validate : un rôle non autorisé ne voit pas les erreurs de validation
router.get('/', authenticate, staff, ctrl.list);
router.get('/:id', authenticate, validate(v.idValidator), ctrl.getById);
router.post('/', authenticate, admin, validate(v.createValidator), ctrl.create);
router.put('/:id', authenticate, validate(v.replaceValidator), ctrl.replace);
router.patch('/:id', authenticate, validate(v.updateValidator), ctrl.update);
router.delete('/:id', authenticate, admin, validate(v.idValidator), ctrl.remove);

export default router;