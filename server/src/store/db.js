import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
const dbPath=process.env.DATABASE_PATH||'./data/assistant.sqlite';
fs.mkdirSync(path.dirname(path.resolve(dbPath)),{recursive:true});
export const db=new Database(dbPath);
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, role TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, email_id TEXT, thread_id TEXT, title TEXT NOT NULL, summary TEXT, priority TEXT DEFAULT 'medium', due_at TEXT, status TEXT DEFAULT 'open', suggested_action TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, task_id TEXT, title TEXT NOT NULL, body TEXT NOT NULL, read INTEGER DEFAULT 0, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS processed_emails (email_id TEXT PRIMARY KEY, processed_at TEXT NOT NULL);
`);
export function getSetting(key){return db.prepare('SELECT value FROM settings WHERE key=?').get(key)?.value??null;}
export function setSetting(key,value){db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,String(value));}
