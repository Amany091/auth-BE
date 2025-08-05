const { default: mongoose } = require("mongoose");

const addressSchema = new mongoose.Schema({
    building: String,
    street: String,
    city: String
})

const childSchema = new mongoose.Schema({
    fullname: String,
    age: Number,
    level: { Enumerator: ["preKG", "KG1", "KG2"] },
    address: addressSchema
});

module.exports = mongoose.model("Children", childSchema)