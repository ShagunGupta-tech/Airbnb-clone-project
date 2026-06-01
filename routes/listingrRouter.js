const express = require("express");
const wrapAsync = require("../util/wrapAsync.js");
const Listing = require("../models/listing.js");
const { isLoggedIn } = require("../middleware.js");
const router = express.Router();

const listingController = require("../controllers/listingController.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

//Index Route and create Route
router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    wrapAsync(listingController.createListing)
  );

//New Route
router.get("/new", isLoggedIn, listingController.renderNewForm);

//Search Route
router.get("/search", wrapAsync(listingController.searchListings));

//Edit Route
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.editlisting));

//Show Route
router.get("/:id", wrapAsync(listingController.showListing));

// //Show Route
// router.post(
//   "/:id",
//   wrapAsync(async (req, res) => {
//     let { id } = req.params;
//     if (!req.body || !req.body.listing) {
//       throw new ExpressError(400, "Send valid data for listing");
//     }
//     // Validate description on update as well
//     const listingPayload = req.body.listing;
//     if (
//       !listingPayload.description ||
//       typeof listingPayload.description !== "string" ||
//       listingPayload.description.trim().length === 0
//     ) {
//       throw new ExpressError(400, "Description is required");
//     }
//     await Listing.findByIdAndUpdate(id, { ...listingPayload });

//     res.redirect("/listings");
//   })
// );

//Update Route
router.put("/:id", 
  isLoggedIn,     
  upload.single("listing[image]"), wrapAsync(listingController.updateForm));

//Delete Route
router.delete("/:id", isLoggedIn, wrapAsync(listingController.deleteListing));


module.exports = router;
