const router = require("express").Router();
const { body } = require("express-validator");
const auth = require("../controllers/auth.controller");
const asyncHandler = require("../utils/asyncHandler");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

router.post("/register", [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
], validate, asyncHandler(auth.register));
router.post("/login", [body("email").isEmail().normalizeEmail(), body("password").notEmpty()], validate, asyncHandler(auth.login));
router.get("/me", protect, asyncHandler(auth.me));
module.exports = router;
