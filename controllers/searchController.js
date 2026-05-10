import { Restaurant, Review } from '../models/indexModel.js';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';


export const search = async (req, res, next) => {
    try {
        const { city, name, price, category } = req.query;
        let where = {};

        if (city) where.address = { [Op.like]: `%${city}%` };
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (price) where.priceRange = price;
        if (category) where.cuisineType = category;

        const results = await Restaurant.findAll({
            where,
            attributes: {
                include: [[sequelize.fn('AVG', sequelize.col('Reviews.rating')), 'avg_rating']]
            },
            include: [{
                model: Review,
                as: 'Reviews',
                attributes: []
            }],
            group: ['Restaurant.id']
        });

        const categories = await Restaurant.findAll({
            attributes: [[sequelize.fn('DISTINCT', sequelize.col('cuisine_type')), 'category']],
            raw: true
        });

        res.render('search', {
            restaurants: results,
            categories: categories.map(c => ({ category: c.category })),
            searchName: name || '',
            selectedPrice: price || '',
            selectedCategory: category || '',
            user: req.session.user
        });
    } catch (err) {
        next(err);
    }
};

// 2. API подсказок
export const suggest = async (req, res) => {
    try {
        const { term } = req.query;
        if (!term) return res.json([]);

        const suggestions = await Restaurant.findAll({
            where: { name: { [Op.like]: `%${term}%` } },
            attributes: ['id', 'name', 'cuisineType', 'image'],
            limit: 5
        });
        res.json(suggestions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
