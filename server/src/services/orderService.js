import pool, { getClient } from '../config/db.js';
import { VALID_ORDER_STATUSES } from '../validators/orderValidator.js';

export const createOrder = async (userId, payload) => {
  const { customer_label, payment_method, notes, items } = payload;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    // 1. Pastikan sesi kasir masih valid di tabel users bila userId dikirim
    let cashierId = null;
    if (userId) {
      const userCheck = await client.query(
        'SELECT id FROM users WHERE id = $1 LIMIT 1',
        [userId]
      );
      if (userCheck.rowCount === 0) {
        const err = new Error('Sesi staf tidak valid. Silakan login ulang.');
        err.statusCode = 401;
        throw err;
      }
      cashierId = userCheck.rows[0].id;
    }

    // 2. Ambil data menu asli dari database dengan syarat is_active = TRUE
    const uniqueMenuIds = [...new Set(items.map((item) => item.menu_id))];
    const menusResult = await client.query(
      `SELECT id, name, price, is_available
       FROM menus
       WHERE id = ANY($1::uuid[]) AND is_active = TRUE`,
      [uniqueMenuIds]
    );

    const menuMap = new Map(menusResult.rows.map((menu) => [menu.id, menu]));

    // 3. Validasi ketersediaan setiap item & hitung ulang harga dari database
    let totalAmount = 0;
    const preparedItems = items.map((item) => {
      const menu = menuMap.get(item.menu_id);

      if (!menu) {
        const err = new Error(
          `Menu dengan ID "${item.menu_id}" tidak ditemukan atau sudah tidak aktif.`
        );
        err.statusCode = 400;
        throw err;
      }

      if (!menu.is_available) {
        const err = new Error(
          `Menu "${menu.name}" sedang habis dan tidak dapat dipesan.`
        );
        err.statusCode = 400;
        throw err;
      }

      const unitPrice = menu.price;
      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;

      return {
        menu_id: menu.id,
        menu_name_snapshot: menu.name,
        quantity: item.quantity,
        unit_price: unitPrice,
        subtotal,
      };
    });

    // 4. Naikkan nomor antrean harian secara atomik
    const counterResult = await client.query(
      `INSERT INTO daily_queue_counters (queue_date, last_number)
       VALUES (CURRENT_DATE, 1)
       ON CONFLICT (queue_date)
       DO UPDATE SET last_number = daily_queue_counters.last_number + 1
       RETURNING queue_date, last_number`
    );

    const { queue_date: orderDate, last_number: queueNumber } =
      counterResult.rows[0];

    // 5. Simpan header pesanan ke tabel orders
    const orderResult = await client.query(
      `INSERT INTO orders (
         queue_number,
         order_date,
         customer_label,
         payment_method,
         notes,
         total_amount,
         status,
         cashier_id
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'Menunggu Barista', $7)
       RETURNING *`,
      [
        queueNumber,
        orderDate,
        customer_label,
        payment_method,
        notes,
        totalAmount,
        cashierId,
      ]
    );

    const createdOrder = orderResult.rows[0];

    // 6. Simpan seluruh rincian item ke tabel order_items
    const insertedItems = [];
    for (const item of preparedItems) {
      const itemResult = await client.query(
        `INSERT INTO order_items (
           order_id,
           menu_id,
           menu_name_snapshot,
           quantity,
           unit_price,
           subtotal
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, order_id, menu_id, menu_name_snapshot, quantity, unit_price, subtotal`,
        [
          createdOrder.id,
          item.menu_id,
          item.menu_name_snapshot,
          item.quantity,
          item.unit_price,
          item.subtotal,
        ]
      );
      insertedItems.push(itemResult.rows[0]);
    }

    await client.query('COMMIT');

    return {
      ...createdOrder,
      items: insertedItems,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const getOrders = async ({ status, date } = {}) => {
  const conditions = [];
  const values = [];

  if (typeof status === 'string' && status.trim() !== '' && status.trim() !== 'Semua') {
    const trimmedStatus = status.trim();
    if (!VALID_ORDER_STATUSES.includes(trimmedStatus)) {
      const err = new Error(
        `Filter status harus salah satu dari: Semua, ${VALID_ORDER_STATUSES.join(', ')}.`
      );
      err.statusCode = 400;
      throw err;
    }
    values.push(trimmedStatus);
    conditions.push(`o.status = $${values.length}`);
  }

  if (typeof date === 'string' && date.trim() !== '') {
    const trimmedDate = date.trim();
    if (trimmedDate.toLowerCase() === 'today') {
      conditions.push('o.order_date = CURRENT_DATE');
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      values.push(trimmedDate);
      conditions.push(`o.order_date = $${values.length}`);
    } else {
      const err = new Error('Format filter tanggal harus YYYY-MM-DD atau "today".');
      err.statusCode = 400;
      throw err;
    }
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const ordersQuery = `
    SELECT
      o.id,
      o.queue_number,
      o.order_date,
      o.customer_label,
      o.payment_method,
      o.notes,
      o.total_amount,
      o.status,
      o.cashier_id,
      o.created_at,
      o.updated_at
    FROM orders o
    ${whereClause}
    ORDER BY
      CASE WHEN o.status = 'Menunggu Barista' THEN 0 ELSE 1 END ASC,
      CASE WHEN o.status = 'Menunggu Barista' THEN o.created_at END ASC,
      o.updated_at DESC
  `;

  const ordersResult = await pool.query(ordersQuery, values);

  if (ordersResult.rowCount === 0) {
    return [];
  }

  const orderIds = ordersResult.rows.map((order) => order.id);
  const itemsResult = await pool.query(
    `SELECT id, order_id, menu_id, menu_name_snapshot, quantity, unit_price, subtotal
     FROM order_items
     WHERE order_id = ANY($1::uuid[])`,
    [orderIds]
  );

  const itemsByOrderId = new Map();
  for (const item of itemsResult.rows) {
    if (!itemsByOrderId.has(item.order_id)) {
      itemsByOrderId.set(item.order_id, []);
    }
    itemsByOrderId.get(item.order_id).push(item);
  }

  return ordersResult.rows.map((order) => ({
    ...order,
    items: itemsByOrderId.get(order.id) || [],
  }));
};

export const updateOrderStatus = async (id, status) => {
  const orderResult = await pool.query(
    `UPDATE orders
     SET status = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, status]
  );

  if (orderResult.rowCount === 0) {
    const err = new Error('Pesanan tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  const updatedOrder = orderResult.rows[0];
  const itemsResult = await pool.query(
    `SELECT id, order_id, menu_id, menu_name_snapshot, quantity, unit_price, subtotal
     FROM order_items
     WHERE order_id = $1`,
    [updatedOrder.id]
  );

  return {
    ...updatedOrder,
    items: itemsResult.rows,
  };
};
