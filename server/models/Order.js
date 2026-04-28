const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    qty: Number,
    price: Number
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    date: String,
    status: { type: String, default: "Новый заказ" },
    customer: {
      name: String,
      phone: String,
      city: String,
      address: String,
      discount: Number
    },
    items: [OrderItemSchema],
    subtotal: Number,
    discount: { type: Number, default: 0 },
    total: Number
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
