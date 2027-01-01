
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'fintrack',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: {
    rejectUnauthorized: true
  }
});

const promisePool = pool.promise();

promisePool.query('SELECT 1')
  .then(() => {
    console.log('TiDB connected successfully!');
  })
  .catch(err => {
    console.error('Database connection failed:', err.message);
  });

module.exports = promisePool;
