import { Favorite, Restaurant, Review } from '../models/indexModel.js';
import { sequelize } from '../config/database.js';

export const getFavorites = async (req, res, next) => {
    try {
        const userId = req.session.user.id;

        const favorites = await Favorite.findAll({
            where: { userId },
            include: [{
                model: Restaurant,
                as: 'restaurant',
                attributes: {
                    include: [
                        [
                            sequelize.literal(`(
                                SELECT IFNULL(AVG(rating), 0)
                                FROM reviews AS Review
                                WHERE Review.restaurant_id = restaurant.id
                            )`),
                            'avg_rating'
                        ]
                    ]
                }
            }]
        });

        const restaurants = favorites.map(f => f.restaurant);

        res.render('favorite', {
            restaurants,
            user: req.session.user
        });
    } catch (err) {
        console.error("Error in getFavorites:", err);
        next(err);
    }
};


export const addFavorite = async (req, res, next) => {
    try {
        const restaurantId = req.params.id;
        const userId = req.session.user.id;

        await Favorite.findOrCreate({
            where: { userId, restaurantId }
        });

        res.redirect(req.get('referer') || '/restaurants');
    } catch (err) {
        next(err);
    }
};



export const removeFavorite = async (req, res, next) => {
    try {
        const restaurantId = req.params.id;
        const userId = req.session.user.id;

        await Favorite.destroy({
            where: { userId, restaurantId }
        });

        const backURL = req.header('Referer') || '/favorite';
        res.redirect(backURL);
    } catch (err) {
        next(err);
    }
};