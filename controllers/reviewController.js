import { Review, Restaurant, Notification } from '../models/indexModel.js';

export const createReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        const restaurantId = req.params.id;
        const userId = req.session.user.id;

        // 1. Проверка на дубликат
        const existingReview = await Review.findOne({ where: { userId, restaurantId } });
        if (existingReview) {
            return res.status(400).send("You have already left a review for this restaurant.");
        }


       // 3. Работа с изображением (берем ссылку из Cloudinary)
        const imageUrl = req.file ? req.file.path : null;
        const imageId = req.file ? req.file.filename : null;


        await Review.create({
            rating,
            comment,
            image: imageUrl,
            cloudinary_id: imageId,
            userId,
            restaurantId,
            sentiment
        });

        const restaurant = await Restaurant.findByPk(restaurantId);
        if (restaurant && restaurant.ownerId) {
            const ownerId = restaurant.ownerId;
            const message = `New review (${rating}⭐) in "${restaurant.name}". Tone: ${sentiment}`;

            await Notification.create({ userId: ownerId, message });

            const io = req.app.get('io');
            if (io) {
                io.to(`user_${ownerId}`).emit('new_notification', { message });
            }
        }

        res.redirect(`/restaurant/${restaurantId}`);
    } catch (err) {
        console.error("Error saving review:", err);
        next(err);
    }
};