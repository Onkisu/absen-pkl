import pg from 'pg';

// DATE dikembalikan sebagai string 'YYYY-MM-DD' supaya tidak bergeser zona waktu
pg.types.setTypeParser(1082, (v) => v);

const pool = globalThis.pgPool ?? new pg.Pool({ connectionString: process.env.DATABASE_URL });
globalThis.pgPool = pool;

export async function q(sql, params) {
  return (await pool.query(sql, params)).rows;
}
