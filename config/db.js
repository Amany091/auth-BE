const mongoose = require("mongoose")
const express = require("express")

const dbConnect = async () => {
    try {
        const mongoURI = process.env.DB_URL
        await mongoose.connect(mongoURI)
        console.log("DB connected...");
    } catch (error) {
        console.log(error);
        process.exit(1)
    }
}

module.exports = dbConnect