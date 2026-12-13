import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const runMigration = async () => {
  try {
    const sqlPath = path.resolve(__dirname, '../../migrations/001_init_schema.sql');
    const sql = await readFile(sqlPath, 'utf-8');

    console.log('Menjalankan migrasi database (001_init_schema.sql)...');
    await pool.query(sql);
    console.log('Migrasi berhasil: 6 tabel siap digunakan.');
  } catch (err) {
    console.error('Gagal menjalankan migrasi:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

runMigration();
