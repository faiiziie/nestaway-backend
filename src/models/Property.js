const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
  host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 5000 },
  type: { type: String, enum: ["apartment", "house", "room", "studio", "villa"], required: true },
  pricePerNight: { type: Number, required: true, min: 1 },
  maxGuests: { type: Number, required: true, min: 1, max: 30 },
  bedrooms: { type: Number, default: 1, min: 0 },
  bathrooms: { type: Number, default: 1, min: 0 },
  amenities: [String],
  images: [String],
  address: {
    line1: { type: String, required: true },
    city: { type: String, required: true },
    state: String,
    country: { type: String, required: true },
    postalCode: String
  },
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: undefined }
  },
  isAvailable: { type: Boolean, default: true },
  status: { type: String, enum: ["active", "inactive"], default: "active" }
}, { timestamps: true });

propertySchema.index({ location: "2dsphere" });
propertySchema.index({ "address.city": 1, pricePerNight: 1 });

module.exports = mongoose.model("Property", propertySchema);
