import { Restaurant } from '../models/indexModel.js';

export function isAuth(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    res.redirect('/auth/login');
}


export function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    if (!req.session.user) return res.redirect('/auth/login');

    res.status(403).send(req.t('errors.admin_only') || 'Access denied');
}

export async function isOwner(req, res, next) {
    try {
        const user = req.session.user;
        const restaurantId = req.params.id;

        if (!user) return res.redirect('/auth/login');
        if (user.role === 'admin') return next();

        if (user.role !== 'owner') {
            return res.status(403).send(req.t('errors.owner_only') || 'For owners only');
        }

        if (restaurantId) {
            const restaurant = await Restaurant.findByPk(restaurantId);
            if (!restaurant) return res.status(404).send(req.t('errors.not_found'));

            if (restaurant.ownerId !== user.id) {
                return res.status(403).send(req.t('errors.not_owner'));
            }
        }
        next();
    } catch (err) {
        next(err);
    }
}
