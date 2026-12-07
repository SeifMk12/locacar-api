import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.js';
import { authenticate } from '../middlewares/auth.js';
import { loginLimiter } from '../middlewares/rate-limit.js';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';

const router = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Inscription d'un client (le rôle est toujours CLIENT)
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email, password, phone, licenseNumber]
 *             properties:
 *               firstName: { type: string, example: Ali }
 *               lastName: { type: string, example: Ben Salah }
 *               email: { type: string, format: email, example: ali@locacar.tn }
 *               password: { type: string, minLength: 8, example: Secret123 }
 *               phone: { type: string, example: "20123456" }
 *               licenseNumber: { type: string, example: "LIC123456" }
 *     responses:
 *       201: { description: Compte et profil client créés (mot de passe jamais retourné) }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */


/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Renouvellement du token (rotation du refresh token via cookie)
 *     tags: [Auth]
 *     security: []
 *     responses:
 *       200: { description: Nouvel Access Token et nouveau cookie refreshToken }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.post('/refresh', ctrl.refresh);


/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Déconnexion de la session courante
 *     tags: [Auth]
 *     security: []
 *     responses:
 *       204: { description: Session révoquée, cookie supprimé }
 */
router.post('/logout', ctrl.logout);



/**
 * @openapi
 * /api/auth/logout-all:
 *   post:
 *     summary: Révocation de toutes les sessions de l'utilisateur
 *     tags: [Auth]
 *     responses:
 *       204: { description: Toutes les sessions révoquées }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.post('/logout-all', authenticate, ctrl.logoutAll);



/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Utilisateur connecté
 *     tags: [Auth]
 *     responses:
 *       200: { description: Profil public de l'utilisateur }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/me', authenticate, ctrl.me);   




router.post('/register', validate(registerValidator), ctrl.register);
router.post('/register', validate(registerValidator), ctrl.register);
router.post('/login', loginLimiter, validate(loginValidator), ctrl.login);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.post('/logout-all', authenticate, ctrl.logoutAll);
router.get('/me', authenticate, ctrl.me);

export default router;