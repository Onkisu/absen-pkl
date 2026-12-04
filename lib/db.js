import pg from 'pg';

// DATE dikembalikan sebagai string 'YYYY-MM-DD' supaya tidak bergeser zona waktu
pg.types.setTypeParser(1082, (v) => v);

const pool = globalThis.pgPool ?? new pg.Pool({ connectionString: process.env.DATABASE_URL });
globalThis.pgPool = pool;

export async function q(sql, params) {
  return (await pool.query(sql, params)).rows;
}

// Semua query berhasil, atau semuanya dibatalkan
export async function transaksi(fn) {
  const c = await pool.connect();
  const jalan = async (sql, params) => (await c.query(sql, params)).rows;
  try {
    await c.query('BEGIN');
    const hasil = await fn(jalan);
    await c.query('COMMIT');
    return hasil;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}