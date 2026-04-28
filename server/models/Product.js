const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    categoryName: String,
    price: { type: Number, required: true },
    image: { type: String, required: true },
    badge: String,
    popular: { type: Boolean, default: false },
    description: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
