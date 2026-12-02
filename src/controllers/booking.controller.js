const Booking = require("../models/Booking");
const Property = require("../models/Property");

exports.createBooking = async (req, res) => {
  const { propertyId, checkIn, checkOut, guests } = req.body;
  const start = new Date(checkIn), end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start <= new Date() || end <= start) {
    return res.status(400).json({ success: false, message: "Choose valid future check-in and check-out dates" });
  }
  const property = await Property.findById(propertyId);
  if (!property || property.status !== "active" || !property.isAvailable) return res.status(404).json({ success: false, message: "Property is unavailable" });
  if (String(property.host) === String(req.user._id)) return res.status(400).json({ success: false, message: "You cannot book your own property" });
  if (!Number.isInteger(Number(guests)) || Number(guests) < 1 || Number(guests) > property.maxGuests) {
    return res.status(400).json({ success: false, message: "Guest count exceeds property capacity" });
  }
  const conflict = await Booking.exists({
    property: propertyId,
    status: { $in: ["pending", "confirmed"] },
    checkIn: { $lt: end },
    checkOut: { $gt: start }
  });
  if (conflict) return res.status(409).json({ success: false, message: "Property is already booked for these dates" });
  const nights = Math.ceil((end - start) / 86400000);
  const booking = await Booking.create({
    property: propertyId, guest: req.user._id, checkIn: start, checkOut: end,
    guests: Number(guests), totalPrice: nights * property.pricePerNight
  });
  res.status(201).json({ success: true, booking });
};

exports.myBookings = async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id }).populate("property", "title images address pricePerNight").sort({ createdAt: -1 });
  res.json({ success: true, bookings });
};

exports.hostBookings = async (req, res) => {
  const properties = await Property.find({ host: req.user._id }).select("_id");
  const bookings = await Booking.find({ property: { $in: properties.map(p => p._id) } })
    .populate("property", "title").populate("guest", "name email").sort({ createdAt: -1 });
  res.json({ success: true, bookings });
};

exports.cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
  if (String(booking.guest) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Not allowed to cancel this booking" });
  if (booking.status === "completed") return res.status(400).json({ success: false, message: "Completed booking cannot be cancelled" });
  booking.status = "cancelled";
  await booking.save();
  res.json({ success: true, booking });
};
