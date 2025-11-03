const express = require('express')
const router = express.Router()
const { getProject, addProject, updateProject, deleteProject, getUserProject } = require('../controller/projectcontroller')

router.get('/', getProject)
router.post('/Addproject', addProject)
router.put('/update/:ProjectId', updateProject)
router.delete('/delete/:ProjectId', deleteProject)
router.get('/:EmpId', getUserProject)

module.exports = router