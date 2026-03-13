const mariadb = require('mariadb');
const client = mariadb.createConnection({
    host: '82.197.82.74',
    user: 'u425748421_status_admin',
    password: 'Shaw666@?',
    database: 'u425748421_statusping',
    connectTimeout: 30000,
});

client.then(async conn => {
    console.log('CONNECTED');
    const rows = await conn.query('SELECT name, email, statusSlug FROM users');
    console.log('USERS:', JSON.stringify(rows, null, 2));
    await conn.end();
}).catch(err => {
    console.error('ERROR:', err.message);
    process.exit(1);
});
