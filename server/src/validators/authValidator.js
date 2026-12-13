import Joi from 'joi';

const loginSchema = Joi.object({
  identifier: Joi.string().trim().min(1).messages({
    'string.base': 'Username atau email harus berupa teks.',
    'string.empty': 'Username atau email wajib diisi.',
    'string.min': 'Username atau email wajib diisi.',
  }),
  username: Joi.string().trim().min(1).messages({
    'string.base': 'Username harus berupa teks.',
    'string.empty': 'Username wajib diisi.',
    'string.min': 'Username wajib diisi.',
  }),
  password: Joi.string().min(1).required().messages({
    'string.base': 'Password harus berupa teks.',
    'string.empty': 'Password wajib diisi.',
    'string.min': 'Password wajib diisi.',
    'any.required': 'Password wajib diisi.',
  }),
})
  .or('identifier', 'username')
  .messages({
    'object.missing': 'Username atau email wajib diisi.',
  });

export const validateLoginInput = (payload) => {
  const { error, value } = loginSchema.validate(payload || {}, {
    abortEarly: true,
    stripUnknown: true,
  });

  if (error) {
    const err = new Error(error.details[0].message);
    err.statusCode = 400;
    throw err;
  }

  return {
    identifier: value.identifier || value.username,
    password: value.password,
  };
};
