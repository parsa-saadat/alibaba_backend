import reviewRouter from './review/review.route.js';
import { Router } from 'express';

import chatRouter from './chat/chat.route.js';

import productsRouter from './product/product.route.js';
import storageRouter from './storage/storage.route.js';
import authRouter from './auth/auth.route.js';
import usersRouter from './user/user.route.js';
import addressRouter from './address/address.routes.js';
import sellerRouter from './seller/seller.route.js';
import planRouter from './plan/plan.route.js';
import categoryRouter from './category/category.route.js';

const router = Router();
router.use('/', reviewRouter);

router.use('/', productsRouter);

router.use('/storage', storageRouter);

router.use('/auth', authRouter);

router.use('/user', usersRouter);


router.use('/', sellerRouter);

router.use('/', addressRouter);


router.use('/plan', planRouter);



router.use('/', categoryRouter);

router.use('/chat', chatRouter);

export default router;
