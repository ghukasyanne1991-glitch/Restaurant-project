import express from "express";
import * as paymentController from "../controllers/paymentController.js";
import { isAuth } from "../middleware/auth.js";

const router = express.Router();

router.get('/', (req, res) => res.render('payment', { status: 'info' }));
router.get('/payment-success', (req, res) => res.render('payment', { status: 'success' }));
router.get('/payment-cancel', (req, res) => res.render('payment', { status: 'cancel' }));

router.post("/create-checkout-session", isAuth, paymentController.createSession);
router.post("/webhook", express.json(), paymentController.handleWebhook);

export default router;