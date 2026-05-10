import { User, Restaurant, Review } from '../models/indexModel.js';
import { sequelize } from '../config/database.js';

export const getDashboard = async (req, res, next) => {
    try {
        const stats = {
            users: await User.count(),
            restaurants: await Restaurant.count(),
            reviews: await Review.count()
        };

        const users = await User.findAll({ order: [['id', 'DESC']] });

        const restaurants = await Restaurant.findAll({
            attributes: {
                include: [
                    [sequelize.fn('AVG', sequelize.col('Reviews.rating')), 'avg_rating']
                ]
            },
            include: [{ model: Review, attributes: [] }],
            group: ['Restaurant.id'],
            order: [['id', 'DESC']]
        });

        const featured = await Restaurant.findAll({ where: { isFeatured: true }, limit: 4 });

        res.render('admin/dashboard', {
            stats,
            users,
            restaurants,
            featured,
            sentimentData: { positive: 0, negative: 0, neutral: 0 }, // Заглушка
            user: req.session.user
        });
    } catch (err) {
        next(err);
    }
};

export const updateUserRole = async (req, res, next) => {
    try {
        const { id, role } = req.body;
        await User.update({ role }, { where: { id } });
        res.redirect('/admin/dashboard');
    } catch (err) {
        next(err);
    }
};

export const deleteRestaurant = async (req, res, next) => {
    try {
        const { id } = req.body;
        const restaurant = await Restaurant.findByPk(id);
        if (restaurant) await restaurant.destroy();
        res.redirect('/admin/dashboard');
    } catch (err) {
        next(err);
    }
};

export const featureRestaurant = async (req, res, next) => {
    try {
        const { id } = req.body;
        const restaurant = await Restaurant.findByPk(id);
        if (restaurant) {
            await restaurant.update({ isFeatured: !restaurant.isFeatured });
        }
        res.redirect('/admin/dashboard');
    } catch (err) {
        next(err);
    }
};
