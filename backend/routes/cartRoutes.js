import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  mergeGuestCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getCart);

router.post(
  '/items',
  [
    body('productId').notEmpty().withMessage('Product ID is required.'),
    body('quantity').optional().isInt({ min: 1, max: 10 }).withMessage('Quantity must be 1-10.'),
  ],
  validateRequest,
  addToCart
);

router.post('/merge', mergeGuestCart);

router.put(
  '/items/:productId',
  [body('quantity').isInt({ min: 0, max: 10 }).withMessage('Quantity must be 0-10.')],
  validateRequest,
  updateCartItem
);

router.delete('/items/:productId', removeFromCart);
router.delete('/', clearCart);

export default router;
