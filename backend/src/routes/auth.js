import express from 'express';
import { signup, login, refresh, getProfile } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';
import { signupValidation, loginValidation, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

router.post('/signup', signupValidation, handleValidationErrors, signup);
router.post('/login', loginValidation, handleValidationErrors, login);
router.post('/refresh', refresh);
router.get('/profile', authenticateToken, getProfile);

export default router;
