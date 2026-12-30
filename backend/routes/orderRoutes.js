import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderByNumber,
} from '../controllers/orderController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  optionalAuth,
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email address is required.'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s]{10,15}$/)
      .withMessage('Valid phone number is required.'),
    body('address').trim().isLength({ min: 6 }).withMessage('Complete delivery address is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('pinCode').trim().matches(/^\d{6}$/).withMessage('Valid 6-digit PIN code is required.'),
  ],
  validateRequest,
  createOrder
);

router.get('/my-orders', protect, getMyOrders);
router.get('/:orderNumber', optionalAuth, getOrderByNumber);

export default router;
