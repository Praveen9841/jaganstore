import { Router } from 'express';
import { body } from 'express-validator';
import {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getWishlist);

router.post(
  '/toggle',
  [body('productId').notEmpty().withMessage('Product ID is required.')],
  validateRequest,
  toggleWishlist
);

router.delete('/:productId', removeFromWishlist);

export default router;
