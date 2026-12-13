import 'dotenv/config';
import bcrypt from 'bcrypt';
import pool from '../config/db.js';

const initialMenus = [
  {
    name: 'Es Kopi Susu',
    category: 'Kopi',
    price: 18000,
    description: 'Espresso robusta pilihan dipadu susu segar dan gula aren khas warkop.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: true,
  },
  {
    name: 'Kopi Tubruk Selerasa',
    category: 'Kopi',
    price: 12000,
    description: 'Seduhan kopi hitam klasik beraroma pekat dengan ampas halus.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: false,
  },
  {
    name: 'Americano Dingin',
    category: 'Kopi',
    price: 16000,
    description: 'Double shot espresso disajikan dingin dengan rasa bersih dan segar.',
    image_url: '',
    is_active: true,
    is_available: false,
    is_favorite: false,
  },
  {
    name: 'Es Teh Tarik',
    category: 'Non-Kopi',
    price: 14000,
    description: 'Teh hitam seduh pekat dikocok bersama susu kental manis hingga berbusa.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: true,
  },
  {
    name: 'Matcha Latte Dingin',
    category: 'Non-Kopi',
    price: 20000,
    description: 'Bubuk matcha Jepang lembut berpadu susu creamy dingin tanpa rasa pahit berlebih.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: false,
  },
  {
    name: 'Pisang Goreng Keju',
    category: 'Snack',
    price: 15000,
    description: 'Pisang kepok goreng renyah hangat dengan taburan keju parut dan susu manis.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: true,
  },
  {
    name: 'Roti Bakar Cokelat Keju',
    category: 'Snack',
    price: 18000,
    description: 'Roti panggang mentega renyah berisi lelehan cokelat meses dan keju cheddar.',
    image_url: '',
    is_active: true,
    is_available: false,
    is_favorite: false,
  },
  {
    name: 'Indomie Goreng Telur Kornet',
    category: 'Makanan',
    price: 19000,
    description: 'Mie goreng andalan warkop disajikan hangat dengan telur mata sapi dan kornet.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: false,
  },
  {
    name: 'Nasi Goreng Warkop',
    category: 'Makanan',
    price: 24000,
    description: 'Nasi goreng bumbu rempah gurih dengan suwiran ayam, telur orak-arik, dan kerupuk.',
    image_url: '',
    is_active: true,
    is_available: true,
    is_favorite: false,
  },
];

const runSeed = async () => {
  try {
    console.log('Menjalankan seeder database...');

    // 1. Seed akun staf kasir default
    const passwordHash = await bcrypt.hash('kasir123', 10);
    const userResult = await pool.query(
      `INSERT INTO users (name, username, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      ['Staf Kasir', 'kasir', 'kasir@warkopselerasa.id', passwordHash, 'kasir']
    );

    if (userResult.rowCount > 0) {
      console.log('- Akun staf default berhasil ditambahkan (kasir@warkopselerasa.id).');
    } else {
      console.log('- Akun staf default sudah ada, dilewati.');
    }

    // 2. Seed daftar menu awal secara idempotent
    let insertedMenusCount = 0;
    for (const menu of initialMenus) {
      const existing = await pool.query(
        'SELECT 1 FROM menus WHERE name = $1 LIMIT 1',
        [menu.name]
      );

      if (existing.rowCount === 0) {
        await pool.query(
          `INSERT INTO menus (name, category, price, description, image_url, is_active, is_available, is_favorite)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            menu.name,
            menu.category,
            menu.price,
            menu.description,
            menu.image_url,
            menu.is_active,
            menu.is_available,
            menu.is_favorite,
          ]
        );
        insertedMenusCount += 1;
      }
    }

    console.log(`- Menu awal: ${insertedMenusCount} ditambahkan, ${initialMenus.length - insertedMenusCount} sudah ada.`);
    console.log('Seeder selesai.');
  } catch (err) {
    console.error('Gagal menjalankan seeder:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

runSeed();
