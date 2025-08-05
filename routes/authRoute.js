const express = require("express")
const router = express.Router()
const { signupValidator, signinValidator } = require("../validator/userValidator")
const { signup, signin, resetPassword, verifyOTP, updatePassword, signout, resendOTP, verifyResetPassword } = require("../controllers/authController")
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware")

router
    .post("/signup", uploadSingleImage("image", "user", "user"), signupValidator, signup)
    .post("/signin", signinValidator, signin)
    .post("/requestPasswordReset", resetPassword)
    .post("/resendOTP", resendOTP)
    .post("/verifyOTP", verifyOTP)
    .post("/verifyResetPassword", verifyResetPassword)
    .post("/updatePassword", updatePassword)
    .post("/signout", signout)

module.exports = router