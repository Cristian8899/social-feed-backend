const fs = require('fs');
const path = require('path');
const pool = require('../src/infrastructure/db/postgres');

async function run() {
  const schemaPath = path.join(__dirname, '../src/infrastructure/db/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  await pool.query(sql);
  console.log('Database schema initialized successfully.');
  await pool.end();
}

run().catch((error) => {
  console.error('Failed to initialize database schema:', error);
  process.exit(1);
});