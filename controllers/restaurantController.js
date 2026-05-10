import { Op } from 'sequelize';
import { Restaurant, Review, User, Favorite, RestaurantImage, MenuItem } from '../models/indexModel.js';
import { sequelize } from '../config/database.js';
import { cloudinary } from '../config/cloudinary.js';

export const getAllRestaurants = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 8;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const user = req.session.user; // Получаем пользователя из сессии

        const whereCondition = search ? { name: { [Op.like]: `%${search}%` } } : {};

        const results = await Restaurant.findAll({
            where: whereCondition,
            limit,
            offset,
            attributes: {
                include: [
                    [sequelize.fn('COUNT', sequelize.col('Reviews.id')), 'reviewCount'],
                    [sequelize.fn('IFNULL', sequelize.fn('AVG', sequelize.col('Reviews.rating')), 0), 'avgRating'],
                    [sequelize.literal(`( (COUNT(Reviews.id) / (COUNT(Reviews.id) + 5)) * IFNULL(AVG(Reviews.rating), 0) + (5 / (COUNT(Reviews.id) + 5)) * (SELECT IFNULL(AVG(rating), 0) FROM reviews) )`), 'smartRating']
                ]
            },
            include: [{ model: Review, as: 'Reviews', attributes: [] }],
            group: ['Restaurant.id'],
            order: [[sequelize.literal('smartRating'), 'DESC']],
            subQuery: false
        });

        let favoriteIds = [];
        if (user) {
            const favorites = await Favorite.findAll({ where: { userId: user.id } });
            favoriteIds = favorites.map(f => f.restaurantId);
        }

        const restaurantsWithFav = results.map(r => {
            const plainRestaurant = r.get({ plain: true });
            plainRestaurant.isFavorite = favoriteIds.includes(r.id);
            plainRestaurant.avgRating = r.getDataValue('avgRating');
            return plainRestaurant;
        });

        const categoriesData = await Restaurant.findAll({
            attributes: [[sequelize.fn('DISTINCT', sequelize.col('cuisine_type')), 'category']],
            raw: true
        });

        const totalCount = await Restaurant.count({ where: whereCondition });

        res.render('restaurants', {
            restaurants: restaurantsWithFav, // Используем обработанный массив
            categories: categoriesData.map(c => ({ category: c.category })),
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
            user: user,
            searchName: search,
            selectedCategory: req.query.category || '',
            selectedPrice: req.query.price || '',
            search
        });
    } catch (err) {
        console.error("Error in getAllRestaurants:", err);
        next(err);
    }
};

export const getOne = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = req.session?.user || null;

        const restaurant = await Restaurant.findByPk(id, {
            attributes: {
                include: [
                    [sequelize.fn('IFNULL', sequelize.fn('AVG', sequelize.col('Reviews.rating')), 0), 'avgRating']
                ]
            },
            include: [
                { model: RestaurantImage, as: 'images' },
                { model: MenuItem, as: 'menuItems' },
                {
                    model: Review,
                    as: 'Reviews',
                    attributes: []
                }
            ],
            group: ['Restaurant.id', 'images.id', 'menuItems.id']
        });

        if (!restaurant) return res.status(404).send("Restaurant not found");

        const reviews = await Review.findAll({
            where: { restaurantId: id },
            include: [{ model: User, as: 'user', attributes: ['username'] }],
            order: [['createdAt', 'DESC']]
        });

        let isFavorite = false;
        if (user) {
            const fav = await Favorite.findOne({ where: { userId: user.id, restaurantId: id } });
            isFavorite = !!fav;
        }

        res.render('detail-page', {
            restaurant,
            reviews,
            isFavorite,
            user,
            images: restaurant.images || [],
            menu: restaurant.menuItems || []
        });
    } catch (err) {
        console.error("Error in getOne:", err);
        next(err);
    }
};




// 3. СОЗДАНИЕ (с первым фото как обложкой)
export const create = async (req, res, next) => {
    try {
        // 1. Сначала проверяем файлы
        if (!req.files || req.files.length === 0) {
            return res.status(400).send('Загрузите хотя бы одно изображение');
        }

        // 2. Создаем ресторан ОДИН РАЗ
        const restaurant = await Restaurant.create({
            name: req.body.name,
            description: req.body.description,
            address: req.body.address,
            latitude: req.body.latitude,
            longitude: req.body.longitude,
            cuisineType: req.body.cuisineType,
            priceRange: req.body.priceRange,
            image: req.files[0].path, // Главное фото
            ownerId: req.session.user.id
        });

        // 3. Сохраняем остальные фото в галерею
        const imageData = req.files.map(file => ({
            restaurantId: restaurant.id,
            imageUrl: file.path,
            publicId: file.filename
        }));

        await RestaurantImage.bulkCreate(imageData);

        res.redirect('/restaurants');
    } catch (err) {
        console.error("Ошибка при создании ресторана:", err);
        next(err);
    }
};



// 4. ФОРМА РЕДАКТИРОВАНИЯ
export const renderEditForm = async (req, res, next) => {
    try {
        const restaurant = await Restaurant.findByPk(req.params.id);
        if (!restaurant) return res.status(404).send('Not Found');

        if (restaurant.ownerId !== req.session.user.id && req.session.user.role !== 'admin') {
            return res.status(403).send('Forbidden');
        }

        res.render('edit-restaurant', { restaurant, user: req.session.user });
    } catch (err) {
        next(err);
    }
};

// 5. ОБНОВЛЕНИЕ
export const update = async (req, res, next) => {
    try {
        const restaurant = await Restaurant.findByPk(req.params.id);
        if (!restaurant) return res.status(404).send('Restaurant not found');

        if (restaurant.ownerId !== req.session.user.id && req.session.user.role !== 'admin') {
            return res.status(403).send('Forbidden');
        }

        const { name, description, address, cuisineType } = req.body;
        await restaurant.update({ name, description, address, cuisineType });

        res.redirect(`/restaurant/${restaurant.id}`);
    } catch (err) {
        next(err);
    }
};

// 6. УДАЛЕНИЕ РЕСТОРАНА (с чисткой Cloudinary)
export const remove = async (req, res, next) => {
    try {
        const restaurant = await Restaurant.findByPk(req.params.id, {
            include: [{ model: RestaurantImage, as: 'images' }]
        });
        if (!restaurant) return res.status(404).send('Not found');
        if (restaurant.ownerId !== req.session.user.id && req.session.user.role !== 'admin') {
            return res.status(403).send('Forbidden');
        }

        // Удаляем из Cloudinary через алиас 'images'
        if (restaurant.images && restaurant.images.length > 0) {
            const deletePromises = restaurant.images.map(img => cloudinary.uploader.destroy(img.publicId));
            await Promise.all(deletePromises);
        }

        await restaurant.destroy();
        res.redirect('/restaurants');
    } catch (err) { next(err); }
};

// 8. ПОБЛИЗОСТИ
export const getNearbyPage = async (req, res, next) => {
    try {
        let { latitude, longitude, radius = 20, cuisineType } = req.query;
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);
        const categories = await Restaurant.findAll({
            attributes: [[sequelize.fn('DISTINCT', sequelize.col('cuisine_type')), 'cuisineType']],
            raw: true
        });

        let restaurants = [];
        if (!isNaN(lat) && !isNaN(lng)) {
            const distanceAttr = sequelize.literal(`(6371 * acos(cos(radians(${lat})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${lng})) + sin(radians(${lat})) * sin(radians(latitude))))`);

            restaurants = await Restaurant.findAll({
                where: cuisineType ? { cuisineType: cuisineType } : {}, // Убедитесь, что имя поля в БД совпадает
                attributes: { include: [[distanceAttr, 'distance']] },
                having: sequelize.literal(`distance < ${parseFloat(radius)}`),
                order: [['distance', 'ASC']]
            });
        }
        res.render('nearby-combined', { restaurants, categories, selectedCuisine: cuisineType || '', user: req.session.user || null, userCoords: { lat, lng } });
    } catch (err) { next(err); }
};

export const deleteImage = async (req, res, next) => {
    try {
        const image = await RestaurantImage.findByPk(req.params.id);
        if (!image) return res.status(404).send('Not found');
        await cloudinary.uploader.destroy(image.publicId);
        await image.destroy();
        res.redirect('back');
    } catch (err) { next(err); }
};