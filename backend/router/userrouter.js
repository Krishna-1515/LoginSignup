const express = require('express')
const router = express.Router()
const verifyToken = require('../middleware/authmiddleware')
const ImgUpload = require('../middleware/upload')
const { getUser, createUser, updatedata, deletedata, loginUser, SearchUsers } = require('../controller/usercontroller')

router.get('/', getUser)
router.get('/search', SearchUsers)
router.post('/add', ImgUpload.single('ProfilePic'), createUser)
router.put('/update/:EmpId', verifyToken, updatedata)
router.delete('/delete/:EmpId', verifyToken, deletedata)
router.post('/login', loginUser)

module.exports = router