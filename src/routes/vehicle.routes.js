import { Router } from 'express';
import * as ctrl from '../controllers/vehicle.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import * as v from '../validators/vehicle.validator.js';

const router = Router();
const staff = authorize('ADMIN', 'AGENT');


/**
 * @openapi
 * /api/vehicles/{id}:
 *   get:
 *     summary: Détail d'un véhicule avec son agence
 *     tags: [Vehicles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Véhicule trouvé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Vehicle' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */


/**
 * @openapi
 * /api/vehicles:
 *   post:
 *     summary: Ajouter un véhicule (ADMIN, AGENT)
 *     tags: [Vehicles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [brand, model, registration, category, dailyPrice, year, agencyId]
 *             properties:
 *               brand: { type: string, example: Toyota }
 *               model: { type: string, example: Corolla }
 *               registration: { type: string, example: "TN123456" }
 *               category: { $ref: '#/components/schemas/VehicleCategory' }
 *               dailyPrice: { type: number, exclusiveMinimum: 0, example: 50 }
 *               year: { type: integer, example: 2022 }
 *               available: { type: boolean, example: true }
 *               agencyId: { type: integer, example: 1 }
 *     responses:
 *       201: { description: Véhicule créé, content: { application/json: { schema: { $ref: '#/components/schemas/Vehicle' } } } }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.post('/', authenticate, staff, validate(v.createVehicleValidator), ctrl.create);

/**
 * @openapi
 * /api/vehicles/{id}:
 *   put:
 *     summary: Remplacer les informations d'un véhicule (ADMIN, AGENT)
 *     tags: [Vehicles]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [brand, model, registration, category, dailyPrice, year, agencyId]
 *             properties:
 *               brand: { type: string }
 *               model: { type: string }
 *               registration: { type: string }
 *               category: { $ref: '#/components/schemas/VehicleCategory' }
 *               dailyPrice: { type: number, exclusiveMinimum: 0 }
 *               year: { type: integer }
 *               available: { type: boolean }
 *               agencyId: { type: integer }
 *     responses:
 *       200: { description: Véhicule remplacé }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.put('/:id', authenticate, staff, validate(v.replaceVehicleValidator), ctrl.replace);

/**
 * @openapi
 * /api/vehicles/{id}:
 *   patch:
 *     summary: Modifier partiellement un véhicule (ADMIN, AGENT)
 *     tags: [Vehicles]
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
 *               brand: { type: string }
 *               model: { type: string }
 *               registration: { type: string }
 *               category: { $ref: '#/components/schemas/VehicleCategory' }
 *               dailyPrice: { type: number, exclusiveMinimum: 0 }
 *               year: { type: integer }
 *               available: { type: boolean }
 *               agencyId: { type: integer }
 *     responses:
 *       200: { description: Véhicule modifié }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch('/:id', authenticate, staff, validate(v.updateVehicleValidator), ctrl.update);



/**
 * @openapi
 * /api/vehicles/{id}:
 *   delete:
 *     summary: Supprimer un véhicule (ADMIN uniquement, refusé si réservation active)
 *     tags: [Vehicles]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Véhicule supprimé }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), validate(v.getVehicleValidator), ctrl.remove);







router.get('/', authenticate, validate(v.listVehiclesValidator), ctrl.list);
router.get('/:id', authenticate, validate(v.getVehicleValidator), ctrl.getById);
router.post('/', authenticate, staff, validate(v.createVehicleValidator), ctrl.create);
router.put('/:id', authenticate, staff, validate(v.replaceVehicleValidator), ctrl.replace);
router.patch('/:id', authenticate, staff, validate(v.updateVehicleValidator), ctrl.update);
router.delete('/:id', authenticate, authorize('ADMIN'), validate(v.getVehicleValidator), ctrl.remove);

export default router;