import {
  validateOrderId,
  validateCreateOrder,
  validateUpdateOrderStatus,
} from '../validators/orderValidator.js';
import * as orderService from '../services/orderService.js';

export const createOrder = async (req, res, next) => {
  try {
    const validPayload = validateCreateOrder(req.body);
    const order = await orderService.createOrder(req.user?.id, validPayload);

    return res.status(201).json({
      status: 'success',
      message: 'Transaksi berhasil dibuat.',
      data: { order },
    });
  } catch (err) {
    return next(err);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getOrders(req.query);

    return res.status(200).json({
      status: 'success',
      message: 'Daftar antrean pesanan berhasil diambil.',
      data: { orders },
    });
  } catch (err) {
    return next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const id = validateOrderId(req.params.id);
    const { status } = validateUpdateOrderStatus(req.body);
    const order = await orderService.updateOrderStatus(id, status);

    return res.status(200).json({
      status: 'success',
      message: 'Status pesanan berhasil diperbarui.',
      data: { order },
    });
  } catch (err) {
    return next(err);
  }
};
