const mongoose = require("mongoose")

const verificationSchema = new mongoose.Schema({
    OTP: String,
    email: String,
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 24 * 60 * 60 * 1000
    },
});

module.exports = mongoose.model("Verification", verificationSchema);