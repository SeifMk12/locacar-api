import swaggerJsdoc from 'swagger-jsdoc';

const errorResponse = (description) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
    },
  },
});

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'LocaCar API',
      version: '1.0.0',
      description:
        'API de gestion d\'une agence de location de véhicules. ' +
        'Authentification par Access Token JWT (durée 15 min) et refresh token dans un cookie HttpOnly.',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Développement local' }],
    tags: [
      { name: 'Auth', description: 'Inscription, connexion et gestion des sessions' },
      { name: 'Vehicles', description: 'Véhicules : recherche, filtres et pagination' },
      { name: 'Reservations', description: 'Réservations, chevauchements et cycle de vie' },
      { name: 'Statistics', description: 'Statistiques générales et annuelles (ADMIN)' },
      { name: 'Agencies', description: 'Agences de location' },
      { name: 'Customers', description: 'Profils clients' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Ressource introuvable' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  part: { type: 'string', enum: ['params', 'query', 'body'] },
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        Role: { type: 'string', enum: ['ADMIN', 'AGENT', 'CLIENT'] },
        VehicleCategory: { type: 'string', enum: ['ECONOMY', 'COMPACT', 'SUV', 'LUXURY'] },
        ReservationStatus: {
          type: 'string',
          enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
        },
        Vehicle: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 2 },
            brand: { type: 'string', example: 'Toyota' },
            model: { type: 'string', example: 'Corolla' },
            registration: { type: 'string', example: 'TN123456' },
            category: { $ref: '#/components/schemas/VehicleCategory' },
            dailyPrice: { type: 'string', example: '50.00', description: 'Décimal renvoyé en chaîne par Prisma' },
            year: { type: 'integer', example: 2022 },
            available: { type: 'boolean', example: true },
            agencyId: { type: 'integer', example: 1 },
          },
        },
      },
      responses: {
        ValidationError: errorResponse('Données invalides (body, params ou query)'),
        Unauthorized: errorResponse('Token manquant ou invalide'),
        Forbidden: errorResponse('Rôle insuffisant pour cette opération'),
        NotFound: errorResponse('Ressource introuvable'),
        Conflict: errorResponse('Conflit avec l\'état actuel (chevauchement, doublon, statut incompatible)'),
      },
    },
    // Par défaut, toutes les routes exigent un token. Les routes publiques
    // (register, login, refresh, logout, health) doivent déclarer security: []
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
});