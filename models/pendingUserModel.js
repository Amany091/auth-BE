const mongoose = require("mongoose")
const bcrypt = require("bcrypt")

const PendingUserSchema = new mongoose.Schema({
    name: { required: true, type: String },
    email: { require: true, type: String, RegExp: /^[a-zA-Z0-9]+@[a-zA-Z]+\.[a-zA-Z]{2,}$/, lowercase: true, trim: true, unique: true },
    password: { required: true, type: String },
    image: { required: false, type: String },
    OTP: String,
    OTPExpires: Date,
    role: { default: "user", type: String }
});

PendingUserSchema.virtual("confirmPassword").get(function () {
    return this._confirmPassword
}).set(function (value) {
    return this._confirmPassword = value
});

PendingUserSchema.pre('validate', async function (next) {
    await bcrypt.compare(this._confirmPassword, this.password);
    next()
})

PendingUserSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
})


PendingUserSchema.post("save", function (doc) {
    if (doc.image && !doc.image.startsWith("http")) {
        const imgUrl = `${process.env.BASE_URL}/user/${doc.image}`;
        doc.image = imgUrl;
    }
});

PendingUserSchema.post("init", function (doc) {
    if (doc.image && !doc.image.startsWith("http")) {
        const imgUrl = `${process.env.BASE_URL}/user/${doc.image}`;
        doc.image = imgUrl;
    }
})

module.exports = mongoose.model("PendingUser", PendingUserSchema);