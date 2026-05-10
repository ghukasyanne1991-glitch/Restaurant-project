import express from 'express';
import { validate } from '../middleware/validate.js';
import { reviewSchema } from '../validators/reviewValidator.js';
import * as reviewController from '../controllers/reviewController.js';
import { isAuth } from '../middleware/auth.js';
import  { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/:id/review', isAuth, (req, res) => {
    res.render('add-review', {
        id: req.params.id,
        user: req.session.user
    });
});

router.post('/:id/review',
    isAuth,
    upload.single('image'),
    validate(reviewSchema),
    reviewController.createReview
);

export default router;