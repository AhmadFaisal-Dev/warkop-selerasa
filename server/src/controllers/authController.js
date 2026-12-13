import { validateLoginInput } from '../validators/authValidator.js';
import * as authService from '../services/authService.js';

export const login = async (req, res, next) => {
  try {
    const { identifier, password } = validateLoginInput(req.body);
    const data = await authService.login({ identifier, password });

    return res.status(200).json({
      status: 'success',
      message: 'Login berhasil.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};

export const getMe = (req, res) => {
  return res.status(200).json({
    status: 'success',
    message: 'Data staf terverifikasi.',
    data: {
      user: req.user,
    },
  });
};
