import cookieParser from 'cookie-parser';
import express from 'express';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import adminRoutes from './modules/admin/admin.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import bookingRoutes from './modules/bookings/booking.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import paymentRoutes from './modules/payments/payment.routes.js';
import vehicleRoutes from './modules/vehicles/vehicle.routes.js';
import { AppError } from './utils/AppError.js';

const app = express();

app.use(express.json());
app.use(cookieParser());

// Health DB er age, tai DB bondho thakleo server alive ta dekha jay.
app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

// Prottek request er age DB ready kore nei. Cache kora, tai bar bar connect hoy na.
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res, next) => {
  next(new AppError(404, 'Route not found'));
});

// Sob route er pore, nahole error dhorte parbe na.
app.use(errorHandler);

// Vercel nijei app chalay, tai production e listen kori na.
if (env.nodeEnv !== 'production') {
  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

export default app;
