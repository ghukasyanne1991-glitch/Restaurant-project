import moment from 'moment';
import { Reservation, Restaurant, Notification } from '../models/indexModel.js';

export const createReservation = async (req, res, next) => {
    try {
        const { restaurantId, reservationDate, guestsCount, comment } = req.body;
        const userId = req.session.user.id;

        // 1. Ищем ресторан
        const restaurant = await Restaurant.findByPk(restaurantId);
        if (!restaurant) return res.status(404).send("Restaurant not found");

        // 2. Проверка владельца
        if (restaurant.ownerId === userId) {
            return res.status(400).send("You cannot make reservations at your establishment");
        }

        // 3. Сохранение брони (ТОЛЬКО ОДИН РАЗ)
        await Reservation.create({
            restaurantId,
            reservationDate,
            guestsCount,
            comment,
            userId: userId
        });

        // 4. Уведомления
        const displayDate = moment(reservationDate).format('LLL');

        await Notification.create({
            userId: restaurant.ownerId,
            message: `New reservation in "${restaurant.name}" on ${displayDate}`
        });

        const io = req.app.get('io');
        if (io) {
            io.to(`user_${restaurant.ownerId}`).emit('new_notification', {
                message: `New reservation in  ${restaurant.name}!`
            });
        }

        res.redirect('/Reservations/my');
    } catch (err) {
        console.error("Reservation error:", err);
        next(err);
    }
};

export const getMyReservations = async (req, res, next) => {
    try {
        const userReservations = await Reservation.findAll({
            where: { userId: req.session.user.id },
            include: [{ model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'address'] }],
            order: [['reservationDate', 'DESC']]
        });
        res.render('user-reservation', {
            Reservations: userReservations,
            user: req.session.user,
            title: 'My bookings',
            t: req.t,
            currentLng: req.language || 'ru'
        });
    } catch (err) {
        next(err);
    }
};

export const cancelReservation = async (req, res, next) => {
    try {
        const { id } = req.params;
        const resObj = await Reservation.findOne({ where: { id, userId: req.session.user.id } });

        if (!resObj) return res.status(404).send("Reservation not found");

        await resObj.update({ status: 'cancelled' });
        res.redirect('/Reservations/my');
    } catch (err) {
        next(err);
    }
};
