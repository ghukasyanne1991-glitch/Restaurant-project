import express from 'express';
import { getAnalytics } from '../controllers/analyticsController.js';
import { isAuth, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', isAuth, isAdmin, getAnalytics);

export default router;
