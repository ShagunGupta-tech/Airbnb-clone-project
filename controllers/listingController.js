const ExpressError = require('../util/ExpressErrors'); // make sure you import this if not already
const Listing = require("../models/listing");


  module.exports.index = async (req, res, next) => {
    const filter = req.query.filter; // get selected filter from query
    let query = {};
    
    if (filter) {
      // Filter listings whose amenities/categories include the filter
      query = { category: filter }; // adapt fieldname; if categories is an array, you can use $in or $all depending on logic
    }

    const allListings = await Listing.find(query).lean(); // lean if using mongoose

    // Pass filter and listings to the EJS template
    res.render("listing/index.ejs", { allListings , filter });
  };

  module.exports.renderNewForm = (req, res) => {
    res.render("listing/new.ejs");
  };

const mongoose = require("mongoose");

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid listing ID.");
    return res.redirect("/listings");
  }
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for Does not exists!");
    return res.redirect("/listings");
  }
  res.render("listing/show.ejs", { listing });
};


module.exports.createListing = async (req, res, next) => {
  if (!req.body || !req.body.listing) {
    throw new ExpressError(400, "Send valid data for listing");
  }

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;

  // ✅ Only set image if uploaded
  if (req.file) {
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  if (!req.file) {
  newListing.image = { url: '/images/default.jpg', filename: 'default.jpg' };
}

  await newListing.save();
  req.flash("success", "New listing created successfully!");
  res.redirect(`/listings/${newListing._id}`);
};


module.exports.editlisting = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for Does not exists!");
    res.redirect("/listings");
  } else {
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250");
    res.render("listing/edit.ejs", { listing, originalImageUrl });
  }
};

module.exports.updateForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

if(typeof req.file !== "undefined"){
      let url = req.file.path;
  let filename = req.file.filename;
  listing.image = {url , filename};
 await listing.save();
}

  req.flash("success", "Listing updated!");
  res.redirect(`/listings`);
};

module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  const deletedListing = await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};


module.exports.searchListings = async (req, res)=>{
   const {location} = req.query;

   const listings = await Listing.find({
    $or: [
      { location: { $regex: location, $options: "i" } },
      { country: { $regex: location, $options: "i" } },
    ],
});
 res.render("listing/index.ejs", {allListings: listings});
};