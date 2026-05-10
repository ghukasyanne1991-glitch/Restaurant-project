import { Sequelize, Op } from 'sequelize';
import { Restaurant } from '../models/indexModel.js';

export const getNearbyPage = async (req, res, next) => {
    try {
        let { latitude, longitude, radius = 20, cuisineType } = req.query;
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        const userCoords = { lat, lng };

        const categories = await Restaurant.findAll({
            attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('cuisine_type')), 'cuisineType']],
            raw: true
        });

        let restaurants = [];

        if (!isNaN(lat) && !isNaN(lng)) {
            const distanceAttr = Sequelize.literal(`(6371 * acos(cos(radians(${lat})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${lng})) + sin(radians(${lat})) * sin(radians(latitude))))`);

            restaurants = await Restaurant.findAll({
                where: cuisineType ? { cuisineType } : {},
                attributes: {
                    include: [[distanceAttr, 'distance']]
                },
                order: [[Sequelize.literal('distance'), 'ASC']],
                having: Sequelize.literal(`distance < ${parseFloat(radius)}`)
            });
        }

        res.render('nearby', {
            restaurants,
            categories: categories.filter(c => c.cuisineType),
            selectedCuisine: cuisineType || '',
            user: req.session.user || null,
            userCoords
        });
    } catch (err) {
        console.error("Error in getNearbyPage:", err);
        next(err);
    }
};

