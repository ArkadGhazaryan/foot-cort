const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: String,
    city: String,
    address: String,
    discount: { type: Number, default: 0 },
    registeredAt: String,
    updatedAt: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
