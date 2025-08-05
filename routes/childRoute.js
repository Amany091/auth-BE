const express = require("express")
const router = express.Router()
const { addChild, getChildren } = require("../controllers/childController")
const { createChildValidator, getChildValidator } = require("../validator/childValidator")
const { authentication, authorization } = require("../middlewares/authMiddleware")

router.route("/children")
    .post(authentication, authorization("user"), createChildValidator, addChild)
    .get(getChildValidator, getChildren)

module.exports = router