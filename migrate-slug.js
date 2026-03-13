
const mariadb = require('mariadb');
const dotenv = require('dotenv');
dotenv.config();

async function addSlugColumn() {
    console.log('Adding statusSlug column to users table...');
    const pool = mariadb.createPool({
        host: '82.197.82.74',
        user: 'u425748421_status_admin',
        password: 'Shaw666@?',
        database: 'u425748421_statusping',
        connectTimeout: 30000,
    });

    let conn;
    try {
        conn = await pool.getConnection();

        // Check if column exists
        const cols = await conn.query("SHOW COLUMNS FROM users LIKE 'statusSlug'");
        if (cols.length === 0) {
            await conn.query("ALTER TABLE users ADD COLUMN statusSlug VARCHAR(255) UNIQUE AFTER email");
            console.log('Column statusSlug added.');

            // Populate existing users with a slug (using ID as fallback)
            const users = await conn.query("SELECT id FROM users WHERE statusSlug IS NULL");
            for (const user of users) {
                const slug = user.id.split('-')[0]; // Simple slug from ID first part
                await conn.query("UPDATE users SET statusSlug = ? WHERE id = ?", [slug, user.id]);
            }
            console.log('Updated existing users with slugs.');
        } else {
            console.log('Column statusSlug already exists.');
        }

    } catch (err) {
        console.error('Error during migration:', err);
    } finally {
        if (conn) conn.release();
        await pool.end();
    }
}

addSlugColumn();
