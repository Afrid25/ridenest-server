import { Router } from 'express';
import { requireRole } from '../../middleware/requireRole.js';
import { validate, validateQuery } from '../../middleware/validate.js';
import { verifyToken } from '../../middleware/verifyToken.js';
import * as bookingController from './booking.controller.js';
import {
  createBookingSchema,
  decisionSchema,
  editBookingSchema,
  listQuerySchema,
} from './booking.schema.js';

const router = Router();
const customerOnly = [verifyToken, requireRole('customer')];
const ownerOnly = [verifyToken, requireRole('owner')];

router.post('/', ...customerOnly, validate(createBookingSchema), bookingController.create);
// /mine ar /requests ke /:id er age rakhi, nahole Express tader id dhore nibe.
router.get('/mine', ...customerOnly, validateQuery(listQuerySchema), bookingController.mine);
router.get('/requests', ...ownerOnly, validateQuery(listQuerySchema), bookingController.requests);
// Detail e customer, owner, admin shobai ashte pare, tai role check service e hoy.
router.get('/:id', verifyToken, bookingController.getOne);

router.patch('/:id', ...customerOnly, validate(editBookingSchema), bookingController.edit);
router.patch('/:id/cancel', ...customerOnly, bookingController.cancel);
router.patch('/:id/decision', ...ownerOnly, validate(decisionSchema), bookingController.decision);
router.patch('/:id/complete', ...ownerOnly, bookingController.complete);
router.delete('/:id', ...customerOnly, bookingController.remove);

export default router;
