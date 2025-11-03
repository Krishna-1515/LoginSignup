const express = require('express')
const router = express.Router()
const verifyToken = require('../middleware/authmiddleware')
const ImgUpload = require('../middleware/upload')
const { getUser, createUser, updatedata, deletedata, loginUser, SearchUsers, VerifyEmail } = require('../controller/usercontroller')

router.get('/', getUser)
router.get('/verifyemail/:token', VerifyEmail)
router.get('/search', SearchUsers)
router.post('/add', ImgUpload.single('ProfilePic'), createUser)
router.put('/update/:EmpId', verifyToken, ImgUpload.single('ProfilePic'), updatedata)
router.delete('/delete/:EmpId', verifyToken, deletedata)
router.post('/login', loginUser)

module.exports = router