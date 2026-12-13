import { Router } from 'express';
import * as menuController from '../controllers/menuController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', menuController.getMenus);
router.post('/', authMiddleware, menuController.createMenu);
router.put('/:id', authMiddleware, menuController.updateMenu);
router.delete('/:id', authMiddleware, menuController.deleteMenu);

export default router;
