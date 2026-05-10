import { Notification } from '../models/indexModel.js';

export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.findAll({
            where: { userId: req.session.user.id },
            order: [['createdAt', 'DESC']]
        });

        await Notification.update({ isRead: true }, {
            where: { userId: req.session.user.id, isRead: false }
        });

        res.render('notifications', {
            notifications,
            user: req.session.user,
            title: req.t('nav.notifications')
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Error server');
    }
};