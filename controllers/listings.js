const Listing = require("../models/listing");

module.exports.index = async(req,res) => {
  const allListing = await Listing.find({});
  res.render("listings/index", { allListing });
};

module.exports.renderNewForm = (req,res) => {
  res.render("listings/new");
};

module.exports.showListing = async(req, res, next) => {
  let {id} = req.params;
  const listing = await Listing.findById(id)
  .populate({path: "reviews",
       populate: {
        path: "author",
       },
  })
  .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show", { listing });
};

module.exports.createListing = async(req,res, next) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      req.flash('error', 'Please select an image to upload.');
      return res.redirect('/listings/new');
    }

    let url = req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    
    // ACTUALLY SAVE THE LISTING (This was missing!)
    await newListing.save();
    
    req.flash('success', 'New listing created successfully!');
    res.redirect('/listings');
  } catch (error) {
    console.log("Error creating listing:", error);
    req.flash('error', 'Failed to create listing. Please try again.');
    res.redirect('/listings/new');
  }
};

module.exports.renderEditForm = async(req,res) => {
   let {id} = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_256");
  res.render("listings/edit", { listing, originalImageUrl });
};

module.exports.updateListing = async (req,res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});
 
  // ADD GEOCODING FOR UPDATES
  const address = `${req.body.listing.location}, ${req.body.listing.country}`;
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`);
    const data = await response.json();
    if (data && data.length > 0) {
      listing.geometry = {
        type: 'Point',
        coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)]
      };
    }
  } catch (error) {
    console.error('Geocoding error:', error);
  }
 
  if(typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
  }
  await listing.save();
  req.flash("success", "Listing Updated!")
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req,res) => {
  let {id} = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "New Listing deleted!");
  res.redirect("/listings");
};