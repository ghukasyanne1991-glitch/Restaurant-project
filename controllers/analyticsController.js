import { User, Restaurant, Review, Favorite, sequelize } from '../models/indexModel.js';

export const getAnalytics = async (req, res, next) => {
    try {
        const usersGrowth = await User.findAll({
            attributes: [
                [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'users']
            ],
            group: [sequelize.fn('DATE', sequelize.col('created_at'))],
            order: [['date', 'ASC']],
            raw: true
        });

        const topRestaurants = await Restaurant.findAll({
            attributes: [
                'name',
                [sequelize.fn('COUNT', sequelize.col('Reviews.id')), 'reviews_count']
            ],
            include: [{ model: Review, attributes: [] }],
            group: ['Restaurant.id'],
            order: [[sequelize.literal('reviews_count'), 'DESC']],
            limit: 5,
            raw: true
        });

        const topFavorites = await Restaurant.findAll({
            attributes: [
                'name',
                [sequelize.fn('COUNT', sequelize.col('Favorites.id')), 'favorites_count']
            ],
            include: [{ model: Favorite, attributes: [] }],
            group: ['Restaurant.id'],
            order: [[sequelize.literal('favorites_count'), 'DESC']],
            limit: 5,
            raw: true
        });

        res.render('admin/analytics', {
            usersGrowth,
            topRestaurants,
            topFavorites,
            user: req.session.user
        });
    } catch (err) {
        next(err);
    }
};