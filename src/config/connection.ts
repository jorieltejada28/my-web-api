// src/config/connection.ts
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load .env variables
dotenv.config();

// Create the connection pool
const pool = mysql.createPool({
  // Adding '|| ""' or '|| "localhost"' tells TS: "If the env is missing, use this string"
  host: process.env.db_host || 'localhost',
  user: process.env.db_user || 'root', 
  password: process.env.db_password || '', 
  database: process.env.db_name || '', 
  port: Number(process.env.db_port) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const testDbConnection = async (): Promise<void> => {
  try {
    const connection = await pool.getConnection();
    console.log('[Database]: Connected to MySQL successfully.');
    connection.release();
  } catch (error) {
    console.error('[Database]: Connection failed:', error);
    process.exit(1); 
  }
};

export default pool;