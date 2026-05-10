import express from 'express';
import { upload, cloudinary } from '../config/cloudinary.js'; // Импортируем из нового конфига
import { isAuth, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/upload', (req, res) => {
    res.render('cloudinary');
});


router.post('/upload', isAuth, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'Файл не загружен' });


    res.json({
        url: req.file.path,
        public_id: req.file.filename
    });
});


router.post('/delete', isAuth, isAdmin, async (req, res) => {
    try {
        const { public_id } = req.body;
        if (!public_id) return res.status(400).json({ message: 'ID not specified' });

        const result = await cloudinary.uploader.destroy(public_id);

        res.json({ message: "Delete", result });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
