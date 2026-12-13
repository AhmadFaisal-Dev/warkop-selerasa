import Joi from 'joi';

const VALID_CATEGORIES = ['Kopi', 'Non-Kopi', 'Snack', 'Makanan'];

const menuIdSchema = Joi.string().uuid().required().messages({
  'string.base': 'ID menu harus berupa teks UUID.',
  'string.empty': 'ID menu wajib diisi.',
  'string.guid': 'Format ID menu tidak valid.',
  'any.required': 'ID menu wajib diisi.',
});

const createMenuSchema = Joi.object({
  name: Joi.string().trim().min(2).required().messages({
    'string.base': 'Nama menu harus berupa teks.',
    'string.empty': 'Nama menu wajib diisi.',
    'string.min': 'Nama menu minimal 2 karakter.',
    'any.required': 'Nama menu wajib diisi.',
  }),
  category: Joi.string()
    .valid(...VALID_CATEGORIES)
    .required()
    .messages({
      'any.only': `Kategori harus salah satu dari: ${VALID_CATEGORIES.join(', ')}.`,
      'any.required': 'Kategori menu wajib diisi.',
    }),
  price: Joi.number().integer().min(0).required().messages({
    'number.base': 'Harga menu harus berupa angka bulat.',
    'number.integer': 'Harga menu harus berupa angka bulat.',
    'number.min': 'Harga menu tidak boleh negatif.',
    'any.required': 'Harga menu wajib diisi.',
  }),
  description: Joi.string().trim().allow('').default('').messages({
    'string.base': 'Deskripsi menu harus berupa teks.',
  }),
  image_url: Joi.string().trim().allow('').default('').messages({
    'string.base': 'URL gambar menu harus berupa teks.',
  }),
  is_available: Joi.boolean().default(true).messages({
    'boolean.base': 'Status ketersediaan harus berupa boolean.',
  }),
  is_favorite: Joi.boolean().default(false).messages({
    'boolean.base': 'Status favorit harus berupa boolean.',
  }),
});

const updateMenuSchema = Joi.object({
  name: Joi.string().trim().min(2).messages({
    'string.base': 'Nama menu harus berupa teks.',
    'string.empty': 'Nama menu tidak boleh kosong.',
    'string.min': 'Nama menu minimal 2 karakter.',
  }),
  category: Joi.string()
    .valid(...VALID_CATEGORIES)
    .messages({
      'any.only': `Kategori harus salah satu dari: ${VALID_CATEGORIES.join(', ')}.`,
    }),
  price: Joi.number().integer().min(0).messages({
    'number.base': 'Harga menu harus berupa angka bulat.',
    'number.integer': 'Harga menu harus berupa angka bulat.',
    'number.min': 'Harga menu tidak boleh negatif.',
  }),
  description: Joi.string().trim().allow('').messages({
    'string.base': 'Deskripsi menu harus berupa teks.',
  }),
  image_url: Joi.string().trim().allow('').messages({
    'string.base': 'URL gambar menu harus berupa teks.',
  }),
  is_available: Joi.boolean().messages({
    'boolean.base': 'Status ketersediaan harus berupa boolean.',
  }),
  is_favorite: Joi.boolean().messages({
    'boolean.base': 'Status favorit harus berupa boolean.',
  }),
})
  .min(1)
  .messages({
    'object.min': 'Minimal satu field harus dikirim untuk memperbarui menu.',
  });

export const validateMenuId = (id) => {
  const { error, value } = menuIdSchema.validate(id);

  if (error) {
    const err = new Error(error.details[0].message);
    err.statusCode = 400;
    throw err;
  }

  return value;
};

export const validateCreateMenu = (payload) => {
  const { error, value } = createMenuSchema.validate(payload || {}, {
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

export const validateUpdateMenu = (payload) => {
  const { error, value } = updateMenuSchema.validate(payload || {}, {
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
