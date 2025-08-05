const multer = require("multer");
const uuid = require("uuid");

exports.uploadSingleImage = (field, folder, fileName) => {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, `images/${folder}`);
        },
        filename: (req, file, cb) => {
            const ext = file.mimetype.split("/")[1];
            const id = uuid.v4();
            cb(null, fileName + "-" + file.originalname + id + "." + ext);
        }
    });
    const fileFilter = (req, file, cb) => {
        if (file.mimetype.startsWith("image")) {
            cb(null, true);
        } else {
            cb("type of this image is not allowed \n\ntry use png or jpeg or jpg\n\n", false);
        }
    };
    const fileSize = 1024 * 1024 * 5; // 5 MB 
    return multer({ storage, fileFilter, limits: { fileSize } }).single(field);
};