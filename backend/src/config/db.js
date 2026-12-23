const { Pool } = require("pg");

let pool;

if (process.env.DATABASE_URL) {
    // Production: Supabase PostgreSQL
    pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false,
        },
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
    });
} else {
    // Local development: existing PostgreSQL
    pool = new Pool({
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME || "sweety_db",
        user: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD,
    });
}

pool.on("error", (err) => {
    console.error("Unexpected database pool error:", err.message);
});

module.exports = pool;