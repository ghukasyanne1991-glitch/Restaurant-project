import express from 'express';
import { getChat, getMyChats } from '../controllers/chatController.js';
import { isAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', isAuth, getMyChats);

router.get('/:userId', isAuth, getChat);

export default router;
