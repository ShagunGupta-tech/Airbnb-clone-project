const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.createReview = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  // Expect review to be an object: { rating, comment }
  if (!req.body || !req.body.review) {
    throw new ExpressError(400, "Review data is required");
  }

  const { rating, comment } = req.body.review;
  // Validate comment
  if (!comment || typeof comment !== "string" || comment.trim().length === 0) {
    throw new ExpressError(400, "Review comment is required");
  }
  // Validate rating
  const r = Number(rating);
  if (Number.isNaN(r) || r < 1 || r > 5) {
    throw new ExpressError(400, "Rating must be a number between 1 and 5");
  }
  // Create a new review and link to the current user
  const review = new Review({
    rating: Number(req.body.review.rating),
    comment: req.body.review.comment.trim(),
    author: req.user._id,
  });

  // Save review and associate it with the listing
  listing.reviews.push(review);

  await review.save();
  await listing.save();

  req.flash("success", "Review added!");
  res.redirect(`/listings/${listing._id}`);
};

module.exports.deleteReview = async (req, res) => {
  let { id, reviewId } = req.params;
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);
  req.flash("success", "Review Deleted!");
  res.redirect(`/listings/${id}`);
};
