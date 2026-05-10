import express from 'express';
import * as authController from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';
import { isAuth } from '../middleware/auth.js';
import { User } from '../models/indexModel.js';

const router = express.Router();

router.get('/register', (req, res) => res.render('register'));
router.get('/login', (req, res) => res.render('login'));

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.get('/logout', authController.logout);


router.post('/set-language', isAuth, async (req, res) => {
    try {
        const { lng } = req.body;
        const userId = req.session.user.id;

        await User.update({ language: lng }, { where: { id: userId } });
        req.session.user.language = lng;

        res.cookie('i18next', lng, {
            maxAge: 900000,
            httpOnly: true
        });

        req.i18n.changeLanguage(lng, () => {
            const returnUrl = req.get('referer') || '/';
            res.redirect(returnUrl);
        });
    } catch (err) {
        console.error(err);
        res.redirect('/');
    }
});



export default router;