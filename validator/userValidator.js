const { check } = require("express-validator");
const Users = require("./../models/userModel");
const validatorMiddleware = require("../middlewares/validatormiddleware");

exports.signupValidator = [
    check("name").isString(),
    check("email").matches(/^[a-zA-Z0-9]+@[a-zA-Z]+\.[a-zA-Z]{2,}$/).withMessage("not valid email"),
    check("password").isString(),
    check("image").optional(),
    validatorMiddleware
];

exports.signinValidator = [
    check("email").matches(/^[a-zA-Z0-9]+@[a-zA-Z]+\.[a-zA-Z]{2,}$/).withMessage("not valid email"),
    check("password").isString(),
    validatorMiddleware
]