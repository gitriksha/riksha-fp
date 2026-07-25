const path = require('node:path');
const fs = require('node:fs');
const Database = require('better-sqlite3');

function initDatabase(dbPath) {
    const isNewDb = !fs.existsSync(dbPath);

    const db = new Database(dbPath);
    db.pragma('foreign_keys = ON');

    if (isNewDb) {
        const schemaPath = path.join(__dirname, 'migrations', '001_initial_schema.sql');
        db.exec(fs.readFileSync(schemaPath, 'utf8'));
    }

    return db;
}

module.exports = { initDatabase };