import mongoose from "mongoose";

const timerSchema = new mongoose.Schema({
  // 1. Ownership & Identity
  shop: {
    type: String,
    required: true,
    index: true, // Indexed for fast lookups when the store loads
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },

  // 2. Timing Logic
  startTime: {
    type: Date,
    default: Date.now,
  },
  endTime: {
    type: Date,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },

  // 3. Visual Configuration (Stored as an object)
  displayConfig: {
    textColor: { type: String, default: "#000000" },
    backgroundColor: { type: String, default: "#ffffff" },
    fontSize: { type: String, default: "18px" },
    labelStyle: {
      type: String,
      enum: ["uppercase", "lowercase", "capitalize"],
      default: "uppercase",
    },
  },

  // 4. Targeting (Which products show this timer?)
  // Store Shopify Product IDs (e.g., "gid://shopify/Product/12345")
  targetProducts: [
    {
      type: String,
    },
  ],

  createdAt: { type: Date, default: Date.now },
});

// Create the model
const Timer = mongoose.model("Timer", timerSchema);

export default Timer;
