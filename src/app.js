import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger.js';
import authRoutes from './routes/auth.routes.js';
import vehicleRoutes from './routes/vehicle.routes.js';
import reservationRoutes from './routes/reservation.routes.js';
import statisticsRoutes from './routes/statistics.routes.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import agencyRoutes from './routes/agency.routes.js';
import customerRoutes from './routes/customer.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/agencies', agencyRoutes);
 app.use('/api/customers', customerRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;