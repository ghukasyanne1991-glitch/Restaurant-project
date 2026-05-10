import express from 'express';
import { createReservation, getMyReservations, cancelReservation } from '../controllers/ReservationController.js';
import { validateReservation } from '../validators/ReservationValidator.js';
import { isAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/add', isAuth, validateReservation, createReservation);

router.get('/my', isAuth, getMyReservations);

router.post('/cancel/:id', isAuth, cancelReservation);

export default router;
