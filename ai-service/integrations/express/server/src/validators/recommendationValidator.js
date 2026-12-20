import Joi from 'joi';

const VALID_CATEGORIES = ['Kopi', 'Non-Kopi', 'Snack', 'Makanan'];

const filtersSchema = Joi.object({
  kategori: Joi.string().valid(...VALID_CATEGORIES),
  suhu: Joi.string().valid('Dingin', 'Panas', 'Hangat'),
  kemanisan: Joi.string().valid('Rendah', 'Sedang', 'Tinggi'),
  max_harga: Joi.number().integer().min(0),
  top_k: Joi.number().integer().min(1).max(5).default(3),
}).default({});

const requestSchema = Joi.object({
  prompt: Joi.string().trim().max(500).allow('').default(''),
  filters: filtersSchema,
}).custom((value, helpers) => {
  const hasPrompt = Boolean(value.prompt);
  const hasFilters = Object.entries(value.filters || {}).some(
    ([key, item]) => key !== 'top_k' && item !== undefined
  );
  if (!hasPrompt && !hasFilters) {
    return helpers.error('any.custom', { message: 'Isi prompt atau setidaknya satu filter preferensi.' });
  }
  return value;
}).messages({ 'any.custom': '{{#message}}' });

export const validateRecommendationRequest = (payload) => {
  const { error, value } = requestSchema.validate(payload || {}, {
    abortEarly: true,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const err = new Error(error.details[0].message);
    err.statusCode = 400;
    throw err;
  }

  return value;
};
