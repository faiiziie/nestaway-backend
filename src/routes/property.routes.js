const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/property.controller");
const asyncHandler = require("../utils/asyncHandler");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");
const upload = require("../middleware/upload.middleware");

router.get("/", asyncHandler(controller.listProperties));
router.get("/:id", asyncHandler(controller.getProperty));
router.post("/", protect, [
  body("title").trim().notEmpty(),
  body("description").trim().notEmpty(),
  body("type").isIn(["apartment", "house", "room", "studio", "villa"]),
  body("pricePerNight").isFloat({ min: 1 }),
  body("maxGuests").isInt({ min: 1 }),
  body("address.line1").notEmpty(),
  body("address.city").notEmpty(),
  body("address.country").notEmpty()
], validate, asyncHandler(controller.createProperty));
router.patch("/:id", protect, asyncHandler(controller.updateProperty));
router.delete("/:id", protect, asyncHandler(controller.deleteProperty));
router.post("/:id/images", protect, upload.array("images", 8), asyncHandler(controller.uploadImages));
module.exports = router;
