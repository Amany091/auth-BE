const jwt = require("jsonwebtoken")

exports.authentication = (req, res, next) => {
    let token;
    if (req.cookies && req.cookies["access-token"]) token = req.cookies["access-token"].split(" ")[1];
    if (!token) return res.status(401).json({ message: "You are not authenticated. Please login." });

    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const isUser = decode.role ? true : false;
    if (!isUser) return res.status(401).json({ message: "The user that is belong to this token does no longer exist" });
    next();

}

exports.authorization = (role) => {
    return (req, res, next) => {
        const decode = jwt.verify(req.cookies["access-token"].split(" ")[1], process.env.SECRET_KEY);
        const isAuthorized = role.includes(decode.role);
        if (!isAuthorized) {
            return res.status(403).json({ message: "You are not authorized to access this resource." });
        }
        next();
    }
};