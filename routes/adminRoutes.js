import express from "express";
import * as adminController from '../controllers/adminController.js';
import { isAuth, isAdmin } from '../middleware/auth.js';
import { Review, User, Restaurant } from '../models/indexModel.js';

const router = express.Router();

router.use(isAuth, isAdmin);

router.get('/reviews', async (req, res, next) => {
    try {
        const reviews = await Review.findAll({
            include: [
                { model: User, attributes: ['username'] },
                { model: Restaurant, attributes: ['name'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.render('admin/reviews', { reviews, user: req.session.user });
    } catch (err) {
        next(err);
    }
});

router.post('/reviews/:id/delete', async (req, res, next) => {
    try {
        await Review.destroy({ where: { id: req.params.id } });
        res.redirect('/admin/reviews');
    } catch (err) {
        next(err);
    }
});

router.get('/dashboard', adminController.getDashboard);
router.post('/user-role', adminController.updateUserRole);
router.post('/delete-restaurant', adminController.deleteRestaurant);
router.post('/feature', adminController.featureRestaurant);

export default router;