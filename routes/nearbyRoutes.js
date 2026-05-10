import express from 'express';
import * as nearbyController from '../controllers/nearbyController.js';
import { validate } from '../middleware/validate.js';
import { nearbySchema } from '../validators/restaurantValidator.js';

const router = express.Router();

router.get('/', validate(nearbySchema, 'query'), nearbyController.getNearbyPage);

export default router;