const nodemailer = require("nodemailer")
const jwt = require("jsonwebtoken")
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware")


exports.createToken = (payload) => {
    return jwt.sign({ _id: payload.id, role: payload.role }, process.env.SECRET_KEY, { algorithm: "HS256", expiresIn: "1d" });
};

exports.sendMail = (payload) => {
    const { email, subject, text, messageRes } = payload;

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL,
            pass: process.env.EMAIL_PASS
        }
    });
    const mailOptions = {
        from: process.env.EMAIL,
        to: email,
        subject: subject,
        text: text
    };
    transporter.sendMail(mailOptions, (error) => {
        if (error) return next(new ApiError(500, error.message))
        res.status(200).json({ message: messageRes })
    });
};