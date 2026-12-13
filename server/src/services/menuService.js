import pool from '../config/db.js';

const ALLOWED_UPDATE_COLUMNS = [
  'name',
  'category',
  'price',
  'description',
  'image_url',
  'is_available',
  'is_favorite',
];

export const getAllMenus = async ({ category, search } = {}) => {
  const conditions = ['is_active = TRUE'];
  const values = [];

  if (typeof category === 'string' && category.trim() !== '' && category.trim() !== 'Semua') {
    values.push(category.trim());
    conditions.push(`category = $${values.length}`);
  }

  if (typeof search === 'string' && search.trim() !== '') {
    values.push(`%${search.trim()}%`);
    conditions.push(`name ILIKE $${values.length}`);
  }

  const query = `
    SELECT id, name, category, price, description, image_url, is_active, is_available, is_favorite, created_at, updated_at
    FROM menus
    WHERE ${conditions.join(' AND ')}
    ORDER BY is_favorite DESC, created_at ASC
  `;

  const result = await pool.query(query, values);
  return result.rows;
};

export const createMenu = async (payload) => {
  const {
    name,
    category,
    price,
    description,
    image_url,
    is_available,
    is_favorite,
  } = payload;

  const result = await pool.query(
    `INSERT INTO menus (name, category, price, description, image_url, is_available, is_favorite)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [name, category, price, description, image_url, is_available, is_favorite]
  );

  return result.rows[0];
};

export const updateMenu = async (id, payload) => {
  const setClauses = [];
  const values = [id];

  for (const col of ALLOWED_UPDATE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(payload, col) && payload[col] !== undefined) {
      values.push(payload[col]);
      setClauses.push(`${col} = $${values.length}`);
    }
  }

  setClauses.push('updated_at = NOW()');

  const result = await pool.query(
    `UPDATE menus
     SET ${setClauses.join(', ')}
     WHERE id = $1 AND is_active = TRUE
     RETURNING *`,
    values
  );

  if (result.rowCount === 0) {
    const err = new Error('Menu tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  return result.rows[0];
};

export const deleteMenu = async (id) => {
  const result = await pool.query(
    `UPDATE menus
     SET is_active = FALSE, updated_at = NOW()
     WHERE id = $1 AND is_active = TRUE
     RETURNING id`,
    [id]
  );

  if (result.rowCount === 0) {
    const err = new Error('Menu tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  return result.rows[0];
};
