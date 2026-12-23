import { Router } from 'express';
import { requireRole } from '../../middleware/requireRole.js';
import { validate, validateQuery } from '../../middleware/validate.js';
import { verifyToken } from '../../middleware/verifyToken.js';
import * as vehicleController from './vehicle.controller.js';
import { createVehicleSchema, listQuerySchema, updateVehicleSchema } from './vehicle.schema.js';

const router = Router();
const ownerOnly = [verifyToken, requireRole('owner')];

router.get('/', validateQuery(listQuerySchema), vehicleController.list);
// /mine ke /:id er age rakhi, nahole Express "mine" ke id dhore nibe.
router.get('/mine', ...ownerOnly, vehicleController.mine);
router.get('/:id', vehicleController.getOne);
router.get('/:id/booked-days', vehicleController.bookedDays);

router.post('/', ...ownerOnly, validate(createVehicleSchema), vehicleController.create);
router.patch('/:id', ...ownerOnly, validate(updateVehicleSchema), vehicleController.update);
router.delete('/:id', ...ownerOnly, vehicleController.remove);

export default router;
