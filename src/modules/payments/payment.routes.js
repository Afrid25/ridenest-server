import { Router } from 'express';
import { requireRole } from '../../middleware/requireRole.js';
import { validate } from '../../middleware/validate.js';
import { verifyToken } from '../../middleware/verifyToken.js';
import * as paymentController from './payment.controller.js';
import { confirmSchema, initSchema } from './payment.schema.js';

const router = Router();
const customerOnly = [verifyToken, requireRole('customer')];

router.post('/init', ...customerOnly, validate(initSchema), paymentController.init);
// Webhook nei. Customer ferot ele browser eta dake, server Stripe ke jiggesh kore.
router.post('/confirm', ...customerOnly, validate(confirmSchema), paymentController.confirm);

export default router;
