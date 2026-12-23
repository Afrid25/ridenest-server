import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { verifyToken } from '../../middleware/verifyToken.js';
import * as authController from './auth.controller.js';
import { googleSchema, loginSchema, registerSchema } from './auth.schema.js';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/google', validate(googleSchema), authController.google);
router.post('/logout', authController.logout);
// verifyToken age, tai controller e pouchanor age req.user ready.
router.get('/me', verifyToken, authController.me);

export default router;
