const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, maxlength: 1500 }
}, { timestamps: true });

reviewSchema.index({ property: 1, author: 1 }, { unique: true });
module.exports = mongoose.model("Review", reviewSchema);
