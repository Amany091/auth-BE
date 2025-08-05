const Children = require("../models/childModel")

exports.addChild = (req, res) => {
    const data = Children.create(req.body)
    res.status(201).json({ data });
}

exports.getChildren = (req, res) => {
    const data = Children.find()
    res.json({ data })
}