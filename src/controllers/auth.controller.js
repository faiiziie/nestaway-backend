const User = require("../models/User");
const { createToken } = require("../utils/token");

exports.register = async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  if (role === "admin") return res.status(403).json({ success: false, message: "Cannot self-register as admin" });
  const user = await User.create({ name, email, password, phone, role: role === "host" ? "host" : "user" });
  const safeUser = user.toObject(); delete safeUser.password;
  res.status(201).json({ success: true, user: safeUser, token: createToken(user._id) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  const safeUser = user.toObject(); delete safeUser.password;
  res.json({ success: true, user: safeUser, token: createToken(user._id) });
};

exports.me = async (req, res) => res.json({ success: true, user: req.user });
