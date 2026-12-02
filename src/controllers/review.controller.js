const Review = require("../models/Review");
const Booking = require("../models/Booking");

exports.createReview = async (req, res) => {
  const { propertyId, bookingId, rating, comment } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking || String(booking.guest) !== String(req.user._id) ||
      String(booking.property) !== String(propertyId) || booking.status !== "completed") {
    return res.status(403).json({ success: false, message: "A completed booking is required to review this property" });
  }
  const review = await Review.create({ property: propertyId, booking: bookingId, author: req.user._id, rating, comment });
  res.status(201).json({ success: true, review });
};

exports.propertyReviews = async (req, res) => {
  const reviews = await Review.find({ property: req.params.propertyId }).populate("author", "name avatar").sort({ createdAt: -1 });
  res.json({ success: true, reviews });
};
