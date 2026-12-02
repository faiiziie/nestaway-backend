const Property = require("../models/Property");
const Booking = require("../models/Booking");
const cloudinary = require("../config/cloudinary");
const { geocodeAddress } = require("../utils/geocode");

exports.createProperty = async (req, res) => {
  const payload = { ...req.body, host: req.user._id };
  if (typeof payload.amenities === "string") payload.amenities = payload.amenities.split(",").map(x => x.trim()).filter(Boolean);
  if (req.body.longitude !== undefined && req.body.latitude !== undefined) {
    payload.location = { type: "Point", coordinates: [Number(req.body.longitude), Number(req.body.latitude)] };
  } else {
    const address = `${payload.address.line1}, ${payload.address.city}, ${payload.address.country}`;
    const location = await geocodeAddress(address);
    if (location) payload.location = location;
  }
  const property = await Property.create(payload);
  res.status(201).json({ success: true, property });
};

exports.listProperties = async (req, res) => {
  const { city, type, minPrice, maxPrice, guests, page = 1, limit = 12 } = req.query;
  const filter = { status: "active", isAvailable: true };
  if (city) filter["address.city"] = new RegExp(city, "i");
  if (type) filter.type = type;
  if (guests) filter.maxGuests = { $gte: Number(guests) };
  if (minPrice || maxPrice) filter.pricePerNight = {
    ...(minPrice ? { $gte: Number(minPrice) } : {}),
    ...(maxPrice ? { $lte: Number(maxPrice) } : {})
  };
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const properties = await Property.find(filter).populate("host", "name avatar")
    .sort({ createdAt: -1 }).skip((Math.max(Number(page), 1) - 1) * safeLimit).limit(safeLimit);
  const total = await Property.countDocuments(filter);
  res.json({ success: true, count: properties.length, total, page: Number(page), properties });
};

exports.getProperty = async (req, res) => {
  const property = await Property.findById(req.params.id).populate("host", "name avatar");
  if (!property) return res.status(404).json({ success: false, message: "Property not found" });
  res.json({ success: true, property });
};

exports.updateProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ success: false, message: "Property not found" });
  if (String(property.host) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Not allowed to update this property" });
  }
  const allowed = ["title", "description", "type", "pricePerNight", "maxGuests", "bedrooms", "bathrooms", "amenities", "address", "isAvailable", "status"];
  allowed.forEach(key => { if (req.body[key] !== undefined) property[key] = req.body[key]; });
  await property.save();
  res.json({ success: true, property });
};

exports.deleteProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ success: false, message: "Property not found" });
  if (String(property.host) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Not allowed to delete this property" });
  }
  const activeBookings = await Booking.countDocuments({ property: property._id, status: { $in: ["pending", "confirmed"] }, checkOut: { $gt: new Date() } });
  if (activeBookings) return res.status(409).json({ success: false, message: "Property has upcoming bookings and cannot be deleted" });
  await property.deleteOne();
  res.json({ success: true, message: "Property deleted" });
};

exports.uploadImages = async (req, res) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ success: false, message: "Cloudinary is not configured" });
  }
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ success: false, message: "Property not found" });
  if (String(property.host) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Not allowed to upload images for this property" });
  }
  const urls = await Promise.all(req.files.map(file => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "nestaway/properties", resource_type: "image" }, (err, result) => {
      if (err) return reject(err);
      resolve(result.secure_url);
    });
    stream.end(file.buffer);
  })));
  property.images.push(...urls);
  await property.save();
  res.json({ success: true, images: property.images });
};
