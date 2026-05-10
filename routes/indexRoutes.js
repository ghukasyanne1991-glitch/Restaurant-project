import express from 'express';
import { isAuth, isAdmin, isOwner } from '../middleware/auth.js';

const router = express.Router();

// --- ИМПОРТ РОУТЕРОВ ---
import authRouter from './authRoutes.js';
import paymentRouter from './paymentRoutes.js';
import usersRouter from './users.js';
import restaurantsRouter from './restaurantRoutes.js';
import searchRouter from './searchRoutes.js';
import reviewRouter from './reviewRoutes.js';
import favoriteRouter from "./favoriteRoutes.js";
import nearbyRouter from './nearbyRoutes.js';
import adminRouter from './adminRoutes.js';
import cloudinaryRouter from './cloudinaryRoutes.js';
import notificationsRouter from './notificationRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import ReservationRoutes from "./ReservationRoutes.js";
import chatRoutes from './chatRoutes.js';

// --- 1. ПУБЛИЧНЫЕ API И СЕРВИСЫ ---
router.use('/api', searchRouter);
router.use('/nearby', nearbyRouter);
router.use('/media', cloudinaryRouter);

// --- 2. АУТЕНТИФИКАЦИЯ ---
router.use('/auth', authRouter); //auth/register, //auth/login, //auth/logout

// --- 3. ГЛАВНАЯ СТРАНИЦА ---
router.get('/', (req, res) => {
  res.render('index', { title: 'Restaurant', user: req.session.user });
}); //+


// Обычные сообщения (доступны по /messages/...)
router.use('/chat', isAuth, chatRoutes);


// --- 4. ПУБЛИЧНЫЙ КОНТЕНТ ---
router.use('/', restaurantsRouter); //restaurants, /restaurant/:id и /add-restaurant
router.use('/search', searchRouter);


// --- 5. ЗАЩИЩЕННЫЕ РОУТЫ ---
router.use('/favorites', isAuth, favoriteRouter);
router.use('/payment', isAuth, paymentRouter);
router.use('/notifications', notificationsRouter);
router.use('/Reservations', isAuth, ReservationRoutes);

// Отзывы
router.use('/restaurant', isAuth, reviewRouter);

// Админка и пользователи
router.use('/admin', isAuth, isAdmin, adminRouter);
router.use('/users', isAuth, isAdmin, usersRouter);

router.use('/admin/analytics', analyticsRoutes);

export default router;