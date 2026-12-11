import { duplicateProductController } from '../../module/product/product.controller.js';
import { getProductStatsController } from '../../module/product/product.controller.js';
import express from 'express';

import {
  createProductController,
  deleteProductController,
  getProductController,
  getProductPermController,
  getProductsController,
  getProductsPermController,
  searchStoresByProductController,
  updateProductController,
} from '../../module/product/product.controller.js';
import { authenticateToken, authorizeRoles } from '../../module/product/product.middleware.js';

const router = express.Router();
router.get('/product/stats', authenticateToken, getProductStatsController);

router.post('/product/:id/duplicate', authenticateToken, duplicateProductController);

router.post('/product', authenticateToken, createProductController);

router.get('/product', getProductsController);

router.get('/product/sellers', searchStoresByProductController);
router.get('/product/stores', searchStoresByProductController); // read-only compatibility alias

router.get('/product/:id', getProductController);

router.get('/perm/products', authenticateToken, getProductsPermController);

router.get('/perm/product/:productId', authenticateToken, getProductPermController);

router.put('/product/:id', authenticateToken, updateProductController);

router.delete('/product/:id', authenticateToken, deleteProductController);

export default router;
