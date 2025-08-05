const jwt = require("jsonwebtoken")
const User = require("../models/userModel")
const ApiError = require("../utils/ApiError")
const bcrypt = require("bcrypt")
const OTPGenerator = require("otp-generator")
const OTP = require("../models/verificationModel")
const PendingUser = require("../models/pendingUserModel")
const { createToken, sendMail } = require("./authControllerHelper")
const asyncWrapper = require("../utils/asyncWrapper")

//#region
// temp registeration
exports.signup = asyncWrapper(async (req, res, next) => {
    const { email } = req.body;

    const isUserExist = await PendingUser.findOne({ email })
    if (isUserExist) return res.json({ message: "OTP already sent, plz verify" });
    const OTPExpiration = Date.now() + 24 * 60 * 60 * 1000;

    const otp = OTPGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, digits: true });
    console.log(req.file);
    const newPendingUser = await PendingUser.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        confirmPassword: req.body.confirmPassword,
        image: req.file?.filename,
        OTP: otp,
        OTPExpires: OTPExpiration,
        role: req.body.role || "user"
    });

    const tempRegUserToken = createToken({ id: newPendingUser._id, role: newPendingUser.role });
    res.cookie("access-token", `Bearer ${tempRegUserToken}`, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 24 * 60 * 60 * 1000,
        withCredentials: true
    });
    const mailOptions = {
        email: email,
        subject: "Email Verification",
        text: `Your OTP for email verification is: ${otp}. \n\nIt is valid for 10 minutes.\n\n`,
        messageRes: "OTP sent to ur email"
    };
    sendMail(mailOptions)

    await newPendingUser.save();
    res.json({ message: "OTP sent to ur email, plz verify ur account!", data: newPendingUser });
})

exports.verifyOTP = asyncWrapper(async (req, res, next) => {
    const otp = req.body.otp;
    const token = req.cookies["access-token"].split(" ")[1]
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const pendingUser = await PendingUser.findById(decode._id);
    if (!pendingUser) return next(new ApiError(400, "session expired or invalid"))
    if (pendingUser.OTP !== otp || pendingUser.OTPExpires < Date.now()) next(new ApiError(400, "OTP expired"));

    await User.create({
        name: pendingUser.name,
        email: pendingUser.email,
        password: pendingUser.password,
        image: pendingUser.image,
        role: pendingUser.role
    });
    await PendingUser.findByIdAndDelete(decode._id);
    res.clearCookie("access-token")
    res.json({ message: "OTP verified and created user successfully" })
});

exports.resendOTP = asyncWrapper(async (req, res, next) => {
    const { email } = req.body;
    const isUser = PendingUser.findOne({ email });
    if (!isUser) next(new ApiError(400, "user not exist"));
    const token = req.cookies["access-token"].split(" ")[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const otp = OTPGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, digits: true });

    const mailOptions = {
        email: email,
        subject: "Email Verification",
        text: `Your OTP for email verification is: ${otp}. \n\nIt is valid for 10 minutes.\n\n`,
        messageRes: "OTP sent to ur email, check it then verify"
    };
    sendMail(mailOptions)
    await PendingUser.findByIdAndUpdate(decode._id, { OTP: otp });
    res.json({ message: "OTP has sent to ur email, check it then verify" });
});
////#endregion

exports.signin = asyncWrapper(async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return next(new ApiError(401, "user is not exist"));
    const isMatch = await bcrypt.compare(req.body.password, user.password)
    console.log(req.body.password, user.password, isMatch);
    if (!isMatch) return next(new ApiError(401, "invalid Credentials"))

    const token = createToken({ id: user._id, role: user.role })
    res.cookie("access-token", `Bearer ${token}`, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 10 * 60 * 60 * 1000,
        withCredentials: true
    });
    res.json({ data: user, token })
});

exports.resetPassword = asyncWrapper(async (req, res, next) => {
    const { email } = req.body;
    const user = await User.findOne({ email })
    if (!user) return next(new ApiError(404, "user not found"))
    const otp = OTPGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, digits: true });

    const mailOptions = {
        email: email,
        subject: "password reset request",
        text: `You requested a password reset. enter the OTP below below to reset your password ${otp}. \nIf you did not request this, please ignore this email.\n`,
        messageRes: "reset otp code sent to ur email"
    };
    sendMail(mailOptions)

    await OTP.create({ email, OTP: otp });
    res.json({ message: "check ur email!" });
});

exports.verifyResetPassword = asyncWrapper(async (req, res, next) => {
    const { otp } = req.body;
    const isCorrect = await OTP.findOne({ OTP: otp });
    if (!isCorrect) next(new ApiError(400, "wrong OTP"));
    await OTP.deleteMany({});
    res.json({ message: "Verified ✅, you are authenticated, feel free to reset ur password!" });
});

exports.updatePassword = asyncWrapper(async (req, res, next) => {
    const { password } = req.body;
    const token = req.cookies["access-token"].split(" ")[1];
    if (!token) return next(new ApiError(401, "unauthorized access"));
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    try {
        const user = await User.findById(decoded._id)
        const hashedPassword = await bcrypt.hash(password, 10);
        await User.findByIdAndUpdate(user._id, { password: hashedPassword }, { new: true, runValidators: true });
        res.clearCookie("access-token");
        res.status(200).json({ message: "password updated successfully" });
    } catch (error) {
        return next(new ApiError(500, "error updating password"));
    }
});

exports.signout = (req, res) => {
    res.clearCookie("access-token");
    res.status(200).json({ message: " signout successfully" })
}
