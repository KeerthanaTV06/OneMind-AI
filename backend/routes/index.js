import { Router } from 'express';
import authRoutes from './authRoutes.js';
import apiRoutes from './apiRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/', apiRoutes);

export default router;
