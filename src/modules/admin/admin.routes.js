import { Router } from 'express';
import { requireRole } from '../../middleware/requireRole.js';
import { validate, validateQuery } from '../../middleware/validate.js';
import { verifyToken } from '../../middleware/verifyToken.js';
import { listQuerySchema as bookingListQuerySchema } from '../bookings/booking.schema.js';
import * as adminController from './admin.controller.js';
import {
  paymentListQuerySchema,
  roleSchema,
  statusSchema,
  userListQuerySchema,
} from './admin.schema.js';

const router = Router();

// Ekbar-i likhi, tai kono route e role check bhule jaoya jabe na.
router.use(verifyToken, requireRole('admin'));

router.get('/users', validateQuery(userListQuerySchema), adminController.users);
router.patch('/users/:id/role', validate(roleSchema), adminController.changeRole);
router.patch('/users/:id/status', validate(statusSchema), adminController.changeStatus);
router.get('/bookings', validateQuery(bookingListQuerySchema), adminController.bookings);
router.get('/payments', validateQuery(paymentListQuerySchema), adminController.payments);
router.patch('/payments/:id/refunded', adminController.markRefunded);

export default router;
