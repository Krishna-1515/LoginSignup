const logger = require('../logger')
// let ProjectsList = []
// const NodeCache = require('node-cache')
// const ProjectCache = new NodeCache()
const ProjectData = require('../model/projectmodel')

const getProject = async (req, res) => {
    try {
        // const keys = ProjectCache.keys()
        // const allProjects = keys.map(key => ProjectCache.get(key))
        const allProjects = await ProjectData.find()
        logger.info('Fetched all projects data')
        return res.status(200).json({ data: allProjects });
    } catch (error) {
        logger.error(`Error while fetching the Project details: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const addProject = async (req, res) => {
    try {
        const { ProjectId, ProjectName, AssignedTo } = req.body;
        if (!ProjectId || !ProjectName || !AssignedTo) {
            logger.error('Fill all the fields')
            return res.status(400).json({ message: 'Fill all the fields' })
        }
        // const newProject = { ProjectId, ProjectName, AssignedTo }
        // ProjectsList.push(newProject)
        // ProjectCache.set(ProjectId, newProject)
        const exist = await ProjectData.findOne({ ProjectId })
        if (exist) {
            logger.warn(`Project with ID ${ProjectId} already exists`)
            return res.status(400).json({ message: 'Project ID already exists' })
        }
        const newProject = await ProjectData.create({ ProjectId, ProjectName, AssignedTo })
        logger.info(`New Project Added: ${JSON.stringify(newProject)}`)
        return res.status(200).json({ message: 'Project Added', data: newProject });
    } catch (error) {
        logger.error(`Error while Adding the Project: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const updateProject = async (req, res) => {
    try {
        const { ProjectId, ProjectName, AssignedTo } = req.body;
        if (!ProjectId || !ProjectName || !AssignedTo) {
            logger.error('Fill all the fields')
            return res.status(400).json({ message: 'Fill all the fields' })
        }
        // const index = ProjectsList.findIndex(user => user?.ProjectId == ProjectId)
        // if (index === -1) {
        //     logger.warn(`Project Data not Found: ${ProjectId}`)
        //     return res.status(404).json({ message: 'Project Data not found' })
        // }
        // ProjectsList[index] = { ProjectId, ProjectName, AssignedTo }
        // const exist = ProjectCache.get(ProjectId)
        const exist = await ProjectData.find({ ProjectId })
        if (!exist) {
            logger.warn(`Project Data not Found: ${ProjectId}`)
            return res.status(404).json({ message: 'Project Data not found' })
        }
        // const UpdateProject = { ProjectId, ProjectName, AssignedTo }
        // ProjectCache.set(ProjectId, UpdateProject)
        const UpdateProject = await ProjectData.findOneAndUpdate({ ProjectId }, { ProjectName, AssignedTo }, { new: true })
        logger.info(`Project Data updated successfully: ${JSON.stringify(UpdateProject)}`)
        return res.status(200).json({ message: 'Project Data Updated', data: UpdateProject });
    } catch (error) {
        logger.error(`Error while Updating the Project: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const deleteProject = async (req, res) => {
    try {
        const { ProjectId } = req.params;
        logger.info(`Fetched ProjectId: ${ProjectId}`)
        // const deletedData = ProjectsList.find(proj => proj?.ProjectId == ProjectId);
        // const deletedProject = ProjectCache.get(ProjectId)
        const deletedProject = await ProjectData.find({ ProjectId })
        if (!deletedProject) {
            logger.warn(`ProjectId not found: ${ProjectId}`)
            return res.status(404).json({ message: 'Project Data not found' });
        }
        // ProjectsList = ProjectsList.filter(proj => proj?.ProjectId != ProjectId)
        // ProjectCache.del(ProjectId)
        await ProjectData.findOneAndDelete({ ProjectId })
        logger.info(`Project Data Deleted successfully: ${ProjectId}`)
        return res.status(200).json({ message: 'Project Data deleted' })
    } catch (error) {
        logger.error(`Error while Deleting the data: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const getUserProject = async (req, res) => {
    try {
        const { EmpId } = req.params;
        if (!EmpId) {
            logger.error('EmpId not found')
            return res.status(400).json({ message: 'EmpId not found' })
        }
        // const userProjects = ProjectsList.filter(proj => proj.AssignedTo.includes(EmpId))
        // const keys = ProjectCache.keys()
        // const allProjects = keys.map(key => ProjectCache.get(key))
        // const userProjects = allProjects.filter(proj => proj.AssignedTo.includes(EmpId))
        const userProjects = await ProjectData.find({ AssignedTo: EmpId })
        logger.info(`Fetched projects for user: ${EmpId}`)
        return res.status(200).json({ data: userProjects })
    } catch (error) {
        logger.error(`Error while Deleting the data: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}
module.exports = { getProject, addProject, updateProject, deleteProject, getUserProject }