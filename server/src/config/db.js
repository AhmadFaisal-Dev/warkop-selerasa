import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

const buildPoolConfig = (urlStr) => {
  if (!urlStr) {
    return { connectionString: urlStr };
  }

  try {
    const parsedUrl = new URL(urlStr);
    const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(parsedUrl.hostname);

    if (isLocalHost || process.env.DB_SSL === 'false') {
      return { connectionString: urlStr, ssl: false };
    }

    // Hapus sslmode bawaan URL agar tidak menimpa opsi ssl pg.Client
    // (mencegah error SELF_SIGNED_CERT_IN_CHAIN pada Supabase Pooler)
    parsedUrl.searchParams.delete('sslmode');

    return {
      connectionString: parsedUrl.toString(),
      ssl: { rejectUnauthorized: false },
    };
  } catch {
    return {
      connectionString: urlStr,
      ssl: { rejectUnauthorized: false },
    };
  }
};

const pool = new Pool(buildPoolConfig(process.env.DATABASE_URL));

export const getClient = () => pool.connect();

export { pool };
export default pool;
