const { check } = require("express-validator");
const validatorMiddleware = require("../middlewares/validatormiddleware");
const Children = require("../models/childModel")

exports.createChildValidator = [
    // check("_id").isInt().withMessage("id must be number").custom((childId) => {
    //     Children.findOne({ _id: childId }).then((child) => {
    //         if (child) return Promise.reject("child is already in use")
    //     })
    // }),
    check("fullname").notEmpty().withMessage("fullname is required"),
    check("age").isInt().withMessage("age is required"),
    check("level").isIn(["preKG", "KG1", "KG2"]).withMessage("level must be one of preKG, KG1, KG2"),
    check("address.city").notEmpty().withMessage("required"),
    check("address.street").notEmpty().withMessage("required"),
    check("address.building").notEmpty().withMessage("required"),
    validatorMiddleware
];

exports.getChildValidator = [
    validatorMiddleware
];

exports.deleteChildValidator = [
    check("_id").isInt(),
    validatorMiddleware
];

exports.updateChildValidator = [
    check("_id").isInt().withMessage("id must be number").custom((childId) => {
        Children.findOne({ _id: childId }).then((child) => {
            if (child) return Promise.reject("child is already in use")
        })
    }),
    check("fullname").notEmpty().withMessage("fullname is required"),
    check("age").isInt().withMessage("age is required"),
    check("level").isIn(["preKG", "KG1", "KG2"]).withMessage("level must be one of preKG, KG1, KG2"),
    check("address.city").notEmpty().withMessage("required"),
    check("address.street").notEmpty().withMessage("required"),
    check("address.building").notEmpty().withMessage("required"),
    validatorMiddleware
];