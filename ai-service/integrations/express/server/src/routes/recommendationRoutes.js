import { Router } from 'express';
import * as recommendationController from '../controllers/recommendationController.js';

const router = Router();

// Public endpoint for customer recommendation assistant.
router.post('/', recommendationController.recommendMenus);

export default router;
