const Database = require("better-sqlite3")
const fs = require("fs")
const path = require("path")

const dbDir = path.join(__dirname, "db")
fs.mkdirSync(dbDir, { recursive: true })

const db = new Database(path.join(dbDir, "todo.db"))

db.exec(`
    CREATE TABLE IF NOT EXISTS tasks(
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        done BOOLEAN NOT NULL DEFAULT 0
    )
`)

module.exports = db