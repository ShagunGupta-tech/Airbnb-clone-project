require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./util/ExpressErrors.js");
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


const listingRouter = require("./routes/listingrRouter.js");
const reviewRouter = require("./routes/reviewRouter.js");
const userRouter = require('./routes/userRoute.js');

const DB_URL = process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("Connected to MONOGODB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
   try {
    await mongoose.connect(DB_URL);
    
    console.log("Connected to MONOGODB");
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
  }
}

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
// method-override for PUT/DELETE via ?_method=
app.use(methodOverride("_method"));

// Capture raw body for debugging while still letting express parse it
app.use(
  express.urlencoded({
    extended: true,
    verify: (req, res, buf) => {
      try {
        req.rawBody = buf.toString();
      } catch (e) {
        req.rawBody = undefined;
      }
    },
  })
);

app.use(
  express.json({
    verify: (req, res, buf) => {
      try {
        req.rawBody = buf.toString();
      } catch (e) {
        req.rawBody = undefined;
      }
    },
  })
);


const store = MongoStore.create({
mongoUrl: DB_URL,
crypto:{
  secret:process.env.SECRET,
},
touchAfter: 24* 3600,
});

store.on("error", ()=>{
  console.log("Session store error");
})

const sessionOptions ={
  // store: store,
  secret: process.env.SECRET,
  resave:false,
  saveUninitialized:true,
  cookie:{
    expires: Date.now() +1000 * 60 * 60 *24 *7,
    maxAge: 1000 * 60 * 60 *24 * 7,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next)=>{
  res.locals.success = req.flash("success") || [];
  res.locals.error = req.flash("error") || [];
  res.locals.currUser = req.user || null;
  next();
})
//Routers
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use('/', userRouter);

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use((req, res, next) => {
  next(new ExpressError(404, "Page not Found!"));
});

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).render("error.ejs", { message, err });
  // res.status(statusCode).send(message);
});

app.listen(8080, () => {
  console.log("Server is listening on port 8080");
});
