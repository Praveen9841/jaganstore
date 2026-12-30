import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import {
  getDashboardStats,
  adminGetProducts,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
  uploadProductImage,
  adminGetCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  adminGetCustomers,
  adminGetCustomerDetails,
  adminUpdateCustomerStatus,
  adminGetOrders,
  adminGetOrderDetails,
  adminUpdateOrderStatus,
} from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Protect all admin routes
router.use(protect, requireRole('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Products
router.get('/products', adminGetProducts);
router.post(
  '/products',
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('brand').trim().notEmpty().withMessage('Brand is required.'),
    body('shortDescription').trim().notEmpty().withMessage('Description is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price in INR is required.'),
    body('images').isArray({ min: 1 }).withMessage('At least one product image URL is required.'),
  ],
  validateRequest,
  createProduct
);
router.put('/products/:id', updateProduct);
router.patch('/products/:id/stock', updateProductStock);
router.delete('/products/:id', deleteProduct);
router.post('/products/:id/images', upload.single('image'), uploadProductImage);

// Categories
router.get('/categories', adminGetCategories);
router.post(
  '/categories',
  [
    body('name').trim().notEmpty().withMessage('Category name is required.'),
    body('description').trim().notEmpty().withMessage('Category description is required.'),
    body('image').trim().notEmpty().withMessage('Category image URL is required.'),
  ],
  validateRequest,
  createCategory
);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Customers
router.get('/customers', adminGetCustomers);
router.get('/customers/:id', adminGetCustomerDetails);
router.patch('/customers/:id/status', adminUpdateCustomerStatus);

// Orders
router.get('/orders', adminGetOrders);
router.get('/orders/:id', adminGetOrderDetails);
router.patch('/orders/:id/status', adminUpdateOrderStatus);

export default router;
