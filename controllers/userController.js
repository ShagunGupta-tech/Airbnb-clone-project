const User = require("../models/user");

module.exports.renderSignupForm = (req, res) => {
  res.render("users/signUp.ejs");
};

module.exports.signup =async (req, res) => {
    try {
      let { username, email, password } = req.body;

      //password Validation Regex
      const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;

      //✅ Check password before registration
      if(!passwordRegex.test(password)){
        req.flash(
          "error",
          "Password must be at least 8 characters long and include at least one number and one special character."
        );
        return res.redirect('/signup');
      }

    // ✅ Register user with Passport
      let newUser = new User({ email, username });
      const registeredUser = await User.register(newUser, password);
      console.log(registeredUser);
      
    // ✅ Automatically log the user in after signup
      req.login(registeredUser, (err)=>{
        if(err) return next(err);
        req.flash("Success", "User was regisetered");
        res.redirect("/listings");
      });
    } catch (e) {
      req.flash("error", e.message);
      res.redirect("/signup");
    }
  };

module.exports.renderLoginForm =(req, res) => {
  res.render("users/login.ejs");
};

module.exports.login =async (req, res) => {
    req.flash("success", "Welcome Back!");
    const redirectUrl = res.locals.redirectUrl || '/listings';
    res.redirect(redirectUrl);
  };

module.exports.logout = (req,res, next)=>{
  req.logout((err)=>{
    if(err){
      return err;
    }
    req.flash('error', "You are logout now");
    res.redirect('/listings');
  })
};  