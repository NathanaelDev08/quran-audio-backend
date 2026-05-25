import express from 'express';
import { getPreches, getPreche, createPreche, toggleFavorite } from '../controllers/precheController';
import { protect } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

router.get('/', getPreches);
router.get('/:id', getPreche);
router.post('/', protect, upload.single('audio'), createPreche);
router.post('/:id/favorite', protect, toggleFavorite);

export default router;
