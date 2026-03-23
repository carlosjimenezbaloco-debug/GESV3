import express from 'express';
import { login, me, refresh } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/refresh', authenticateToken, refresh);
router.get('/me', authenticateToken, me);

export default router;
