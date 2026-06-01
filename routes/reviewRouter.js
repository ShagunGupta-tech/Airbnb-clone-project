const express = require("express");
const wrapAsync = require("../util/wrapAsync.js");
const Listing = require("../models/listing.js");
const router = express.Router({ mergeParams: true });
const Review = require("../models/review.js");
const { isLoggedIn } = require("../middleware.js");

const reviewController = require("../controllers/reviewController.js");

//Post Review Route
router.post(
  "/",
  isLoggedIn,
  wrapAsync(reviewController.createReview)
);

router.delete(
  "/:reviewId",
  isLoggedIn,
  wrapAsync(reviewController.deleteReview)
);

module.exports = router;
