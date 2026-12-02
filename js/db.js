// Koneksi SQLite (sql.js) + penyimpanan ke localStorage
const DB_KEY = 'kasir_db_v1';
const SQL_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';

// Sama dengan database/schema.sql
const SCHEMA = `
CREATE TABLE IF NOT EXISTS produk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL UNIQUE,
  harga INTEGER NOT NULL CHECK (harga >= 0),
  stok INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0)
);
CREATE TABLE IF NOT EXISTS transaksi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  total INTEGER NOT NULL,
  bayar INTEGER NOT NULL,
  kembalian INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS detail_transaksi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transaksi_id INTEGER NOT NULL REFERENCES transaksi(id),
  produk_id INTEGER NOT NULL REFERENCES produk(id),
  jumlah INTEGER NOT NULL CHECK (jumlah > 0),
  subtotal INTEGER NOT NULL
);
`;

let db = null;

function bufToB64(buf) {
  let s = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < buf.length; i += CHUNK) {
    s += String.fromCharCode.apply(null, buf.subarray(i, i + CHUNK));
  }
  return btoa(s);
}

function b64ToBuf(b64) {
  const s = atob(b64);
  const buf = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) buf[i] = s.charCodeAt(i);
  return buf;
}

async function initDB() {
  const SQL = await initSqlJs({ locateFile: f => SQL_CDN + f });
  const saved = localStorage.getItem(DB_KEY);
  db = saved ? new SQL.Database(b64ToBuf(saved)) : new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(SCHEMA);
  saveDB();
}

function saveDB() {
  const data = db.export();
  localStorage.setItem(DB_KEY, bufToB64(data));
  db.run('PRAGMA foreign_keys = ON;'); // export() mereset pragma
}

// SELECT -> array of object
function query(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// INSERT / UPDATE / DELETE -> otomatis disimpan
function execute(sql, params = []) {
  db.run(sql, params);
  saveDB();
}
