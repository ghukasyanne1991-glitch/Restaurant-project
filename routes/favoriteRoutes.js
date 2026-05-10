import express from 'express';
import * as favoriteController from '../controllers/favoriteController.js';
import { isAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', isAuth, favoriteController.getFavorites);

///favorites/add/:id
router.post('/add/:id', isAuth, favoriteController.addFavorite);

///favorites/remove/:id
router.post('/remove/:id', isAuth, favoriteController.removeFavorite);

export default router;