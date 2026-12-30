import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  },
});

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s]{10,15}$/)
      .withMessage('Please enter a valid phone number.'),
    body('password')
      .isLength({ min: 6, max: 100 })
      .withMessage('Password must be at least 6 characters.'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  loginLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  login
);

router.post('/logout', logout);
router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters.'),
    body('phone')
      .optional()
      .trim()
      .matches(/^[0-9+\-\s]{10,15}$/)
      .withMessage('Please enter a valid phone number.'),
    body('newPassword')
      .optional()
      .isLength({ min: 6, max: 100 })
      .withMessage('New password must be at least 6 characters.'),
  ],
  validateRequest,
  updateProfile
);

export default router;
