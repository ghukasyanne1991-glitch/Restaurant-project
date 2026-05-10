import express from 'express';
import { upload } from '../middleware/multer.js';
import * as restaurantController from '../controllers/restaurantController.js';
import { isAuth, isOwner } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
    createRestaurantSchema,
    searchSchema as getAllQuerySchema,
    nearbySchema as nearbyQuerySchema,
} from '../validators/restaurantValidator.js';


const router = express.Router();


router.get('/restaurants', validate(getAllQuerySchema, 'query'), restaurantController.getAllRestaurants);

router.get('/restaurant/:id', restaurantController.getOne);

router.get('/nearby', validate(nearbyQuerySchema, 'query'), restaurantController.getNearbyPage);

router.get('/add-restaurant', isAuth, isOwner, (req, res) => {
    res.render('add-restaurant', { user: req.session.user });
});

router.post('/add-restaurant',
    isAuth,
    isOwner,
    upload.array('image', 5),
    validate(createRestaurantSchema),
    restaurantController.create
);

// РЕДАКТИРОВАНИЕ И УДАЛЕНИЕ
router.get('/restaurant/:id/edit', isAuth, isOwner, restaurantController.renderEditForm);
router.post('/restaurant/:id/update', isAuth, isOwner, restaurantController.update);
router.post('/restaurant/:id/delete', isAuth, isOwner, restaurantController.remove);
router.post('/delete-image/:id', isAuth, isOwner, restaurantController.deleteImage);

export default router;