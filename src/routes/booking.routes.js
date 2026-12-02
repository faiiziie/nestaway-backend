const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/booking.controller");
const asyncHandler = require("../utils/asyncHandler");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

router.use(protect);
router.post("/", [
  body("propertyId").isMongoId(),
  body("checkIn").isISO8601(),
  body("checkOut").isISO8601(),
  body("guests").isInt({ min: 1 })
], validate, asyncHandler(controller.createBooking));
router.get("/my", asyncHandler(controller.myBookings));
router.get("/host", asyncHandler(controller.hostBookings));
router.patch("/:id/cancel", asyncHandler(controller.cancelBooking));
module.exports = router;
