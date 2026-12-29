import mysql from "mysql2/promise";

const globalForMysql = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
};

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "dental_clinic_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: "+01:00",
    dateStrings: true,
  });
}

export function getPool(): mysql.Pool {
  if (!globalForMysql.mysqlPool) {
    globalForMysql.mysqlPool = createPool();
  }
  return globalForMysql.mysqlPool;
}

export async function query<T>(
  sql: string,
  params: (string | number | boolean | null | undefined)[] = []
): Promise<T> {
  const pool = getPool();
  const normalized = params.map((p) => (p === undefined ? null : p));
  const [rows] = await pool.execute(sql, normalized);
  return rows as T;
}

export type QueryResultHeader = mysql.ResultSetHeader;
