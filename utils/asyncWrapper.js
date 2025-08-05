const ApiError = require("./ApiError");

module.exports = (asyncFn) => {
    return (req, res, next) => {
        Promise.resolve(asyncFn(req, res, next)).catch((error) => next(new ApiError(500, error.message)));
    }
}