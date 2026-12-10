const path = require('path')
const Database = require('better-sqlite3')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'database.db')
const db = new Database(dbPath)

db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')

// 1. Авторы
db.exec(`CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`)

// 2. Книги
db.exec(`CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    a_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    done INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (a_id) REFERENCES authors(id) ON DELETE CASCADE
)`)

// 3. Жанры
db.exec(`CREATE TABLE IF NOT EXISTS genres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    b_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (b_id) REFERENCES books(id) ON DELETE CASCADE
)`)

db.pragma('user_version = 1')
module.exports = db