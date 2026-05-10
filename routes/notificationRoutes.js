import express from 'express';
import { getNotifications } from '../controllers/notificationController.js';
import { isAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', isAuth, getNotifications);

export default router;