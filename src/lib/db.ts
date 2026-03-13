// @ts-ignore
import * as mariadbNamespace from 'mariadb';

// Use require for better CommonJS interop with Next.js Turbopack
const mariadbClient = require('mariadb');

// Helper to parse MySQL connection string
const parseConnectionUrl = (url: string) => {
    try {
        const regex = /mysql:\/\/([^:]+):([^@]+)@([^/:]+)(?::(\d+))?\/([^?]+)/;
        const match = url.match(regex);
        if (!match) throw new Error("Invalid DATABASE_URL format");

        return {
            user: decodeURIComponent(match[1]),
            password: decodeURIComponent(match[2]),
            host: match[3],
            port: parseInt(match[4] || "3306", 10),
            database: match[5],
        };
    } catch (error) {
        console.error("Error parsing DATABASE_URL:", error);
        return {
            host: "82.197.82.74",
            port: 3306,
            user: "u425748421_status_admin",
            password: "Shaw666@?",
            database: "u425748421_statusping",
        };
    }
};

const config = process.env.DATABASE_URL
    ? parseConnectionUrl(process.env.DATABASE_URL)
    : {
        host: "82.197.82.74",
        port: 3306,
        user: "u425748421_status_admin",
        password: "Shaw666@?",
        database: "u425748421_statusping",
    };

// Use global to store the pool during development (singleton)
const globalWithPool = global as typeof globalThis & {
    mariadbPool: any;
};

if (!globalWithPool.mariadbPool) {
    console.log("DB: Creating new connection pool with STRICT limit 1...");
    globalWithPool.mariadbPool = mariadbClient.createPool({
        ...config,
        connectionLimit: 1, // Only ONE connection allowed at a time!
        connectTimeout: 30000,
        acquireTimeout: 30000,
        idleTimeout: 30000,
    });
}

const pool = globalWithPool.mariadbPool;

export const query = async (sql: string, params?: any[]) => {
    let conn;
    try {
        console.log(`DB Query Start: [${sql.substring(0, 50)}...]`);
        conn = await pool.getConnection();
        console.log("DB: Connection acquired");
        const res = await conn.query(sql, params);
        console.log("DB: Query completed");
        return res;
    } catch (err: any) {
        console.error('Database Query Error:', err.message);
        throw err;
    } finally {
        if (conn) {
            conn.release();
            console.log("DB: Connection released");
        }
    }
};

export default query;
