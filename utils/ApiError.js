class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
        this.isOperational = true;
        this.status = `${statusCode}`.startsWith(4) ? "Fail" : "Error"
    }
};

module.exports = ApiError