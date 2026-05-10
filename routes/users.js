import { Router } from 'express';
import { isAuth } from "../middleware/auth.js";
import db from "../config/database.js";

const router = Router();
const { User } = db.models;

/* GET users listing. */
router.get('/', isAuth, (req, res) => {
  res.render('profile', { user: req.session.user });
});

router.get('/list', isAuth, async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'username', 'email']
    });

    res.json(users);
  } catch (err) {
    next(err);
  }
});

export default router;
