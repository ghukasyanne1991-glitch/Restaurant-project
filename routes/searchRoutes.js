import express from 'express';
import * as searchController from '../controllers/searchController.js';
import { validate } from '../middleware/validate.js';
import { searchSchema } from '../validators/restaurantValidator.js';

const router = express.Router();

router.get('/', validate(searchSchema, 'query'), searchController.search);

router.get('/suggest', searchController.suggest);

export default router;
