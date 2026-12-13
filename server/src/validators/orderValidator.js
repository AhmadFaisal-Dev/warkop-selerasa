import Joi from 'joi';

export const VALID_ORDER_STATUSES = ['Menunggu Barista', 'Selesai'];

const orderIdSchema = Joi.string().uuid().required().messages({
  'string.base': 'ID pesanan harus berupa teks UUID.',
  'string.empty': 'ID pesanan wajib diisi.',
  'string.guid': 'Format ID pesanan tidak valid.',
  'any.required': 'ID pesanan wajib diisi.',
});

const orderItemSchema = Joi.object({
  menu_id: Joi.string().uuid().required().messages({
    'string.base': 'ID menu pada item harus berupa teks UUID.',
    'string.empty': 'ID menu pada item wajib diisi.',
    'string.guid': 'Format ID menu pada item tidak valid.',
    'any.required': 'ID menu pada item wajib diisi.',
  }),
  quantity: Joi.number().integer().min(1).required().messages({
    'number.base': 'Jumlah pesanan per item harus berupa angka bulat.',
    'number.integer': 'Jumlah pesanan per item harus berupa angka bulat.',
    'number.min': 'Jumlah pesanan per item minimal 1.',
    'any.required': 'Jumlah pesanan per item wajib diisi.',
  }),
});

const createOrderSchema = Joi.object({
  customer_label: Joi.string().trim().allow(''),
  customer_name: Joi.string().trim().allow(''),
  payment_method: Joi.string()
    .trim()
    .valid('Cash', 'QRIS', 'Tunai', 'cash', 'qris', 'tunai')
    .default('Cash')
    .messages({
      'any.only': 'Metode pembayaran harus salah satu dari: Cash, QRIS.',
    }),
  notes: Joi.string().trim().allow('').default('').messages({
    'string.base': 'Catatan pesanan harus berupa teks.',
  }),
  items: Joi.array().items(orderItemSchema).min(1).required().messages({
    'array.base': 'Daftar item pesanan harus berupa array.',
    'array.min': 'Pesanan wajib memiliki minimal 1 item menu.',
    'any.required': 'Daftar item pesanan wajib diisi.',
  }),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...VALID_ORDER_STATUSES)
    .required()
    .messages({
      'any.only': `Status pesanan harus salah satu dari: ${VALID_ORDER_STATUSES.join(', ')}.`,
      'any.required': 'Status pesanan wajib diisi.',
    }),
});

export const validateOrderId = (id) => {
  const { error, value } = orderIdSchema.validate(id);

  if (error) {
    const err = new Error(error.details[0].message);
    err.statusCode = 400;
    throw err;
  }

  return value;
};

export const validateCreateOrder = (payload) => {
  const { error, value } = createOrderSchema.validate(payload || {}, {
    abortEarly: true,
    stripUnknown: true,
  });

  if (error) {
    const err = new Error(error.details[0].message);
    err.statusCode = 400;
    throw err;
  }

  const rawCustomer = value.customer_label || value.customer_name || '';
  const customer_label = rawCustomer.trim() || 'Pelanggan';

  const normalizedPayment =
    value.payment_method.toLowerCase() === 'qris' ? 'QRIS' : 'Cash';

  return {
    customer_label,
    payment_method: normalizedPayment,
    notes: value.notes,
    items: value.items,
  };
};

export const validateUpdateOrderStatus = (payload) => {
  const { error, value } = updateOrderStatusSchema.validate(payload || {}, {
    abortEarly: true,
    stripUnknown: true,
  });

  if (error) {
    const err = new Error(error.details[0].message);
    err.statusCode = 400;
    throw err;
  }

  return value;
};
