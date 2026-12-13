import {
  validateMenuId,
  validateCreateMenu,
  validateUpdateMenu,
} from '../validators/menuValidator.js';
import * as menuService from '../services/menuService.js';

export const getMenus = async (req, res, next) => {
  try {
    const menus = await menuService.getAllMenus(req.query);

    return res.status(200).json({
      status: 'success',
      message: 'Daftar menu berhasil diambil.',
      data: { menus },
    });
  } catch (err) {
    return next(err);
  }
};

export const createMenu = async (req, res, next) => {
  try {
    const payload = validateCreateMenu(req.body);
    const menu = await menuService.createMenu(payload);

    return res.status(201).json({
      status: 'success',
      message: 'Menu berhasil ditambahkan.',
      data: { menu },
    });
  } catch (err) {
    return next(err);
  }
};

export const updateMenu = async (req, res, next) => {
  try {
    const id = validateMenuId(req.params.id);
    const payload = validateUpdateMenu(req.body);
    const menu = await menuService.updateMenu(id, payload);

    return res.status(200).json({
      status: 'success',
      message: 'Menu berhasil diperbarui.',
      data: { menu },
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteMenu = async (req, res, next) => {
  try {
    const id = validateMenuId(req.params.id);
    await menuService.deleteMenu(id);

    return res.status(200).json({
      status: 'success',
      message: 'Menu berhasil dihapus.',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
};
