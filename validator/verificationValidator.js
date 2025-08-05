const { check } = require("express-validator");
const validatorMiddleware = require("../middlewares/validatormiddleware");

exports.validateVerification = [
    check("email").matches(/^[a-zA-Z0-9]+@[a-zA-Z]+\.[a-zA-Z]{2,}$/).withMessage("not valid email"),
    validatorMiddleware
];