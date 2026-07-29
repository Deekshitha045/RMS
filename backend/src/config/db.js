const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
const { config } = require('./env');

let useSqlite = false;
let sqliteDb = null;
let mysqlPool = null;
let dbInitialized = false;

// Create MySQL pool configuration
mysqlPool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+05:30',
  ssl: config.db.ssl
    ? { rejectUnauthorized: config.db.sslRejectUnauthorized, minVersion: 'TLSv1.2' }
    : undefined,
});

async function getSqliteDb() {
  if (!sqliteDb) {
    const dbPath = path.join(__dirname, '../../school_receipt_system.sqlite');
    sqliteDb = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
  }
  return sqliteDb;
}

function cleanSqlForSqlite(sql) {
  let cleaned = sql
    .replace(/^\s*SHOW\s+TABLES\s*/gi, "SELECT name AS Tables_in_db FROM sqlite_master WHERE type='table'")
    .replace(/INT AUTO_INCREMENT PRIMARY KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/INT AUTO_INCREMENT/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/ENGINE\s*=\s*\w+/gi, '')
    .replace(/INSERT IGNORE INTO/gi, 'INSERT OR IGNORE INTO')
    .replace(/ENUM\([^)]+\)/gi, 'TEXT')
    .replace(/LONGBLOB/gi, 'BLOB')
    .replace(/ON UPDATE CURRENT_TIMESTAMP/gi, '');
  return cleaned;
}

async function checkDatabase() {
  if (dbInitialized) return;
  try {
    const conn = await mysqlPool.getConnection();
    await conn.query('SELECT 1');
    conn.release();
    useSqlite = false;
  } catch (err) {
    console.warn(`⚠️ MySQL connection failed (${err.message}).`);
    console.log('✅ Switching to local SQLite database (school_receipt_system.sqlite)...');
    useSqlite = true;
    await getSqliteDb();
  }
  dbInitialized = true;
}

/**
 * Standard query helper (works for both MySQL & SQLite)
 */
async function query(sql, params = []) {
  await checkDatabase();

  if (useSqlite) {
    const db = await getSqliteDb();
    const cleanSql = cleanSqlForSqlite(sql);
    const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|SHOW|DESCRIBE)/i.test(sql.trim());

    if (isSelect) {
      return await db.all(cleanSql, params);
    } else {
      const res = await db.run(cleanSql, params);
      return { insertId: res.lastID, affectedRows: res.changes, lastID: res.lastID, changes: res.changes };
    }
  }

  const [rows] = await mysqlPool.query(sql, params);
  return rows;
}

/**
 * Transaction helper (works for both MySQL & SQLite)
 */
async function withTransaction(work) {
  await checkDatabase();

  if (useSqlite) {
    const db = await getSqliteDb();
    await db.run('BEGIN TRANSACTION');
    const client = {
      query: async (sql, params = []) => {
        const cleanSql = cleanSqlForSqlite(sql);
        const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|SHOW|DESCRIBE)/i.test(sql.trim());
        if (isSelect) {
          const rows = await db.all(cleanSql, params);
          return [rows, []];
        } else {
          const res = await db.run(cleanSql, params);
          const resultObj = { insertId: res.lastID, affectedRows: res.changes, lastID: res.lastID, changes: res.changes };
          return [resultObj, []];
        }
      }
    };
    try {
      const result = await work(client);
      await db.run('COMMIT');
      return result;
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  }

  const connection = await mysqlPool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

const poolWrapper = {
  getConnection: async () => {
    await checkDatabase();
    if (useSqlite) {
      const db = await getSqliteDb();
      return {
        query: async (sql, params = []) => {
          const cleanSql = cleanSqlForSqlite(sql);
          const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|SHOW)/i.test(sql.trim());
          if (isSelect) {
            const rows = await db.all(cleanSql, params);
            return [rows, []];
          } else {
            const res = await db.run(cleanSql, params);
            return [{ insertId: res.lastID, affectedRows: res.changes }, []];
          }
        },
        release: () => {}
      };
    }
    return mysqlPool.getConnection();
  },
  query: async (sql, params = []) => {
    await checkDatabase();
    if (useSqlite) {
      const db = await getSqliteDb();
      const cleanSql = cleanSqlForSqlite(sql);
      const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|SHOW)/i.test(sql.trim());
      if (isSelect) {
        const rows = await db.all(cleanSql, params);
        return [rows, []];
      } else {
        const res = await db.run(cleanSql, params);
        return [{ insertId: res.lastID, affectedRows: res.changes }, []];
      }
    }
    return mysqlPool.query(sql, params);
  }
};

module.exports = {
  pool: poolWrapper,
  query,
  withTransaction,
  checkDatabase
};