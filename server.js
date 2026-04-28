require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const Product = require("./server/models/Product");
const User = require("./server/models/User");
const Order = require("./server/models/Order");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/food-court-armenia";

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(express.static(__dirname));

async function seedProducts() {
  const count = await Product.countDocuments();
  if (count > 0) return;
  const file = path.join(__dirname, "products.json");
  if (!fs.existsSync(file)) return;
  const products = JSON.parse(fs.readFileSync(file, "utf8"));
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products`);
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 });
});

app.get("/api/products", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (error) {
    next(error);
  }
});

app.put("/api/products/sync", async (req, res, next) => {
  try {
    const products = Array.isArray(req.body.products) ? req.body.products : [];
    await Product.deleteMany({});
    if (products.length) await Product.insertMany(products);
    res.json({ ok: true, count: products.length });
  } catch (error) {
    next(error);
  }
});

app.get("/api/users", async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

app.put("/api/users/sync", async (req, res, next) => {
  try {
    const users = Array.isArray(req.body.users) ? req.body.users : [];
    await User.deleteMany({});
    if (users.length) await User.insertMany(users);
    res.json({ ok: true, count: users.length });
  } catch (error) {
    next(error);
  }
});

app.get("/api/orders", async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

app.put("/api/orders/sync", async (req, res, next) => {
  try {
    const orders = Array.isArray(req.body.orders) ? req.body.orders : [];
    await Order.deleteMany({});
    if (orders.length) await Order.insertMany(orders);
    res.json({ ok: true, count: orders.length });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ ok: false, message: error.message || "Server error" });
});

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB connected");
  await seedProducts();
  app.listen(PORT, () => {
    console.log(`Food Court Armenia is running: http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server");
  console.error(error);
  process.exit(1);
});
