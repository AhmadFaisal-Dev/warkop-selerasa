import { validateRecommendationRequest } from '../validators/recommendationValidator.js';
import * as recommendationService from '../services/recommendationService.js';

export const recommendMenus = async (req, res, next) => {
  try {
    const payload = validateRecommendationRequest(req.body);
    const data = await recommendationService.getRecommendations(payload);

    return res.status(200).json({
      status: 'success',
      message: data.recommended_menus.length
        ? 'Rekomendasi menu berhasil diproses.'
        : 'Belum ada menu yang cocok dengan preferensi tersebut.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};
