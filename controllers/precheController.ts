import { Request, Response } from 'express';
import cloudinary from '../config/cloudinary';
import Preche from '../models/Preche';
import { AuthRequest } from '../middleware/auth';

// @desc    Get all preches
// @route   GET /api/preches
export const getPreches = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categorie, search, sort, limit } = req.query;
    let query: any = { estPublie: true };

    if (categorie) query.categorie = categorie;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { predicateur: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    let sortOption: any = { createdAt: -1 };
    if (sort === 'popular') sortOption = { nombreEcoutes: -1 };
    if (sort === 'favorites') sortOption = { nombreFavoris: -1 };

    const preches = await Preche.find(query)
      .sort(sortOption)
      .limit(Number(limit) || 50);

    res.json({
      success: true,
      count: preches.length,
      data: preches,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single preche
// @route   GET /api/preches/:id
export const getPreche = async (req: Request, res: Response): Promise<void> => {
  try {
    const preche = await Preche.findById(req.params.id);
    if (!preche) {
      res.status(404).json({ success: false, message: 'Prêche non trouvé' });
      return;
    }

    // Incrementer les écoutes
    preche.nombreEcoutes += 1;
    await preche.save();

    res.json({ success: true, data: preche });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create preche (Admin only)
// @route   POST /api/preches
export const createPreche = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'Fichier audio requis' });
      return;
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'video',
      folder: 'quran-audio/preches',
    });

    const preche = await Preche.create({
      ...req.body,
      audioUrl: result.secure_url,
      audioPublicId: result.public_id,
      duration: result.duration || 0,
      fileSize: result.bytes || 0,
    });

    res.status(201).json({ success: true, data: preche });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add to favorites
// @route   POST /api/preches/:id/favorite
export const toggleFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const precheId = req.params.id;

    const isFavorite = user.favorites.includes(precheId as any);

    if (isFavorite) {
      user.favorites = user.favorites.filter(id => id.toString() !== precheId);
    } else {
      user.favorites.push(precheId as any);
    }

    await user.save();

    // Update preche favorite count
    const preche = await Preche.findById(precheId);
    if (preche) {
      preche.nombreFavoris = isFavorite ? preche.nombreFavoris - 1 : preche.nombreFavoris + 1;
      await preche.save();
    }

    res.json({
      success: true,
      isFavorite: !isFavorite,
      favorites: user.favorites,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
