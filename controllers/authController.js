import User from '../models/userModel.js';

export const register = async (req, res, next) => {
    try {
        const user = await User.create(req.body);

        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };
        res.redirect('/restaurants');
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.send("Email or username already registered");
        }
        next(err);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user) return res.send('User not found');

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.send('Wrong password');

        req.session.user = { id: user.id, username: user.username, email: user.email };

        req.i18n.changeLanguage(user.language);

        res.redirect('/restaurants');
    } catch (err) {
        next(err);
    }
};

export const logout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
};