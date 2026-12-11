import db from '../../config/mongodb.config.js';
import { publicSellerController } from '../../module/seller/public-seller.js';
import { getSellerStatsController } from '../../module/seller/seller.controller.js';
import express from 'express';

import {
  getSellerController,
  getSellersController,
  registerSellerController,
  trustSellerController,
  updateSellerController,
} from '../../module/seller/seller.controller.js';
import { authenticateToken, authorizeRoles } from '../../module/seller/seller.middleware.js';

const router = express.Router();
router.get('/public/sellers/stats', async(req,res)=>{const ids=await db.collection('products').distinct('seller_id',{status:'ACTIVE',visibility:'PUBLIC'});const total=await db.collection('users').countDocuments({_id:{$in:ids},seller_active_status:{$nin:['inactive','INACTIVE']}});res.json({success:true,body:{total}});});
router.get('/public/seller/:id', publicSellerController);
router.get('/seller/stats', authenticateToken, getSellerStatsController);

router.post('/seller', authenticateToken, registerSellerController);

router.put('/seller/:id', authenticateToken, updateSellerController);

router.get('/seller/:id', authenticateToken, authorizeRoles('admin'), getSellerController);

router.get('/sellers', authenticateToken, authorizeRoles('admin'), getSellersController);

router.put('/seller/:id/trust', authenticateToken, authorizeRoles('admin'), trustSellerController);

export default router;
