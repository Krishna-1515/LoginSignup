const multer = require('multer')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './Upload')
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname)
    }
})

const ImgUpload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 }
})

module.exports = ImgUpload