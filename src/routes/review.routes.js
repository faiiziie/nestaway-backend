const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/review.controller");
const asyncHandler = require("../utils/asyncHandler");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

router.get("/property/:propertyId", asyncHandler(controller.propertyReviews));
router.post("/", protect, [
  body("propertyId").isMongoId(),
  body("bookingId").isMongoId(),
  body("rating").isInt({ min: 1, max: 5 }),
  body("comment").trim().notEmpty()
], validate, asyncHandler(controller.createReview));
module.exports = router;
