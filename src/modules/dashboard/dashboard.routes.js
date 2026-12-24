import { Router } from 'express';
import { verifyToken } from '../../middleware/verifyToken.js';
import * as dashboardController from './dashboard.controller.js';

const router = Router();

// Je kono logged-in role, kon role er number dibo ta service e req.user theke thik hoy.
router.get('/stats', verifyToken, dashboardController.stats);

export default router;
