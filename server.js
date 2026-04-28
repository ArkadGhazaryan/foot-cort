require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = process.env.PORT || 3000;
const SQLITE_FILE = process.env.SQLITE_FILE || path.join(__dirname, "food-court.sqlite");
let db;

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(express.static(__dirname));

function now() {
  return new Date().toISOString();
}

function initDb() {
  db = new DatabaseSync(SQLITE_FILE);
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function readAll(table) {
  const rows = db.prepare(`SELECT data FROM ${table} ORDER BY created_at DESC`).all();
  return rows.map((row) => JSON.parse(row.data));
}

function replaceAll(table, records, idField) {
  const insert = db.prepare(`
    INSERT INTO ${table} (id, data, created_at, updated_at)
    VALUES (?, ?, ?, ?)
  `);

  const timestamp = now();
  db.exec("BEGIN");
  try {
    db.prepare(`DELETE FROM ${table}`).run();
    for (const record of records) {
      const id = String(record[idField] || record.phone || `${table}-${Date.now()}-${Math.random()}`);
      insert.run(id, JSON.stringify(record), record.createdAt || record.registeredAt || timestamp, timestamp);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function seedProducts() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
  if (count > 0) return;

  const file = path.join(__dirname, "products.json");
  if (!fs.existsSync(file)) return;

  const products = JSON.parse(fs.readFileSync(file, "utf8"));
  replaceAll("products", products, "id");
  console.log(`Seeded ${products.length} products`);
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, db: true, storage: "sqlite", file: SQLITE_FILE });
});

app.get("/api/products", (req, res, next) => {
  try {
    res.json(readAll("products"));
  } catch (error) {
    next(error);
  }
});

app.put("/api/products/sync", (req, res, next) => {
  try {
    const products = Array.isArray(req.body.products) ? req.body.products : [];
    replaceAll("products", products, "id");
    res.json({ ok: true, count: products.length });
  } catch (error) {
    next(error);
  }
});

app.get("/api/users", (req, res, next) => {
  try {
    res.json(readAll("users"));
  } catch (error) {
    next(error);
  }
});

app.put("/api/users/sync", (req, res, next) => {
  try {
    const users = Array.isArray(req.body.users) ? req.body.users : [];
    replaceAll("users", users, "phone");
    res.json({ ok: true, count: users.length });
  } catch (error) {
    next(error);
  }
});

app.get("/api/orders", (req, res, next) => {
  try {
    res.json(readAll("orders"));
  } catch (error) {
    next(error);
  }
});

app.put("/api/orders/sync", (req, res, next) => {
  try {
    const orders = Array.isArray(req.body.orders) ? req.body.orders : [];
    replaceAll("orders", orders, "id");
    res.json({ ok: true, count: orders.length });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ ok: false, message: error.message || "Server error" });
});

function start() {
  initDb();
  seedProducts();
  console.log(`SQLite connected: ${SQLITE_FILE}`);

  app.listen(PORT, () => {
    console.log(`Food Court Armenia is running: http://localhost:${PORT}`);
  });
}

try {
  start();
} catch (error) {
  console.error("Failed to start server");
  console.error(error);
  process.exit(1);
}
