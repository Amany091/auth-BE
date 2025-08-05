const express = require("express")
const app = express()
const morgan = require("morgan")
const dbConnect = require("./config/db")
require("dotenv").config()
const authRoute = require("./routes/authRoute")
const childRoute = require("./routes/childRoute")
const cookieParser = require("cookie-parser")
const path = require("path")

// connect to db
dbConnect();

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser(process.env.SECRET_KEY))
app.use(morgan("short"))
app.use(express.static(path.join(__dirname, "images")))

app.use("/api/auth", authRoute)
app.use("/api", childRoute)

// NOT-FOUND
app.use((req, res) => {
    try {
        res.status(404).json({ message: "not found route" })
    } catch (error) {
        console.log(error);
    }
})

// ERROR
app.use((error, req, res, next) => {
    try {
        res.status(500).json({ message: error.message })
    } catch (error) {
        console.log(error);
    }
})

app.listen(process.env.PORT || 8080, () => console.log("server is listening"))
