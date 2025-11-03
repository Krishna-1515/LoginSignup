const logger = require('../logger')
const jwt = require('jsonwebtoken')
// const NodeCache = require('node-cache')
// const userCache = new NodeCache()
// let Users = []
const UsersData = require('../model/usermodel')
let io;
const initializeSocketio = (Socket) => {
    io = Socket;
}
const EmailVerificationinfo = require('../utils/Emailverification')

const getUser = async (req, res) => {
    try {
        const page = parseInt(req.query.page);
        const limit = parseInt(req.query.limit);
        const skip = (page - 1) * limit
        // const start = (page - 1) * limit
        // const end = page * limit
        // const fetchedUsers = Users.slice(start, end)
        // const keys = userCache.keys()
        // const allUsers = keys.map(key => userCache.get(key))
        // const allUsers = await UsersData.find()
        // const fetchedUsers = allUsers.slice(start, end)
        const total = await UsersData.countDocuments()
        const fetchedUsers = await UsersData.find().skip(skip).limit(limit)
        logger.info('Fetched the Users Data')
        // return res.status(200).json({ data: fetchedUsers, total: allUsers.length });
        return res.status(200).json({ data: fetchedUsers, total })
    } catch (error) {
        logger.error(`Error while fetching the data: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const createUser = async (req, res) => {
    try {
        const { EmpId, Name, Email, Role, Password } = req.body;
        const ProfilePic = req.file ? `Upload/${req.file.filename}` : null
        if (!ProfilePic || !EmpId || !Name || !Email || !Role || !Password) {
            logger.error('Fill all the fields')
            return res.status(400).json({ message: 'Fill all the fields' })
        }
        // const exist = Users.find(user => user?.EmpId == EmpId)
        // const exist = userCache.get(EmpId)
        const exist = await UsersData.findOne({ EmpId })
        if (exist) {
            logger.error(`User Already exists with EmpId: ${EmpId}`)
            return res.status(400).json({ message: 'User Already exists' })
        }
        // const newData = { EmpId, Name, Role, Password };
        // Users.push(newData);
        // userCache.set(EmpId, newData)
        const VerificationToken = Math.random().toString(36).slice(-8)
        const newData = await UsersData.create({ ProfilePic, EmpId, Name, Email, Role, Password, isVerified: false, VerificationToken })
        // io.emit('newuser', { message: `UserName: ${Name}` })
        const verficationLink = `${process.env.FRONTEND_URL}/verifyemail/${VerificationToken}`
        await EmailVerificationinfo(Email, Name, verficationLink)
        io.emit("dataAdded", newData);
        logger.info(`New Data Added: ${JSON.stringify(newData)}`)
        return res.status(200).json({ message: 'Data Added', data: newData });
    } catch (error) {
        logger.error(`Error while Adding the data: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const updatedata = async (req, res) => {
    try {
        const { EmpId } = req.params;
        logger.info(`Fetched the EmpId: ${EmpId}`)
        const { Name, Email, Role, Password } = req.body;
        const ProfilePic = req.file ? `Upload/${req.file.filename}` : req.body.ProfilePic
        if (!ProfilePic || !EmpId || !Name || !Email || !Role || !Password) {
            logger.error('Fill all the fields')
            return res.status(400).json({ message: 'Fill all the fields' })
        }
        // const index = Users.findIndex(user => user?.EmpId == EmpId)
        // if (index === -1) {
        //     logger.warn(`Data not Found: ${EmpId}`)
        //     return res.status(404).json({ message: 'Data not found' })
        // }
        // Users[index] = { EmpId, Name, Role, Password }
        // const exist = userCache.get(EmpId)
        const exist = await UsersData.findOne({ EmpId })
        if (!exist) {
            logger.warn(`Data not Found: ${EmpId}`)
            return res.status(404).json({ message: 'Data not found' })
        }
        // const UpdateUser = { EmpId, Name, Role, Password }
        // userCache.set(EmpId, UpdateUser)
        const UpdateUser = await UsersData.findOneAndUpdate({ EmpId }, { ProfilePic, Name, Email, Role, Password }, { new: true })
        io.emit("dataUpdated", UpdateUser);
        logger.info(`Data updated successfully: ${JSON.stringify(UpdateUser)}`)
        return res.status(200).json({ message: 'Data Updated', data: UpdateUser });
    } catch (error) {
        logger.error(`Error while Updating the data: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const deletedata = async (req, res) => {
    try {
        const { EmpId } = req.params;
        logger.info(`Fetched EmpId: ${EmpId}`)
        // const deletedData = Users.find(user => user?.EmpId == EmpId);
        // const deletedData = userCache.get(EmpId)
        const deletedData = await UsersData.findOne({ EmpId })
        if (!deletedData) {
            logger.warn(`EmpId not found: ${EmpId}`)
            return res.status(404).json({ message: 'Data not found' });
        }
        // Users = Users.filter(emp => emp?.EmpId != EmpId)
        // userCache.del(EmpId)
        const deleted = await UsersData.findOneAndDelete({ EmpId })
        io.emit("dataDeleted", EmpId);
        logger.info(`Data Deleted successfully: ${JSON.stringify(deleted)}`)
        return res.status(200).json({ message: 'Data deleted' })
    } catch (error) {
        logger.error(`Error while Deleting the data: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const loginUser = async (req, res) => {
    try {
        const { Name, Password } = req.body;
        if (!Name || !Password) {
            logger.error('Fill all the fields')
            return res.status(400).json({ message: 'Fill all the fields' })
        }
        // const user = Users.find((u) => u.Name === Name && u.Password === Password)
        // const keys = userCache.keys()
        // const users = keys.map(key => userCache.get(key))
        // const user = users.find((u) => u.Name === Name && u.Password === Password)
        const user = await UsersData.findOne({ Name, Password })
        if (!user) {
            logger.error('Invalid Login credentials')
            return res.status(401).json({ message: 'Invalid Login credentials' })
        }
        if (!user.isVerified) {
            logger.warn('Please Verify Your Email To Login');
            return res.status(400).json({ message: 'Please verify your email before login' });
        }
        const token = jwt.sign(
            { EmpId: user.EmpId, Name: user.Name, Role: user.Role },
            process.env.SECRET_KEY,
            { expiresIn: '1h' }
        )
        logger.info(`User Successfully loggedIn, ${Name}`)
        return res.status(200).json({ message: 'Successfully loggedIn', token, data: user })
    } catch (error) {
        logger.error(`Error while Login: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const SearchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        // const filtered = Users.filter((user) =>
        //     user.Name.toLowerCase().includes(query.toLowerCase()))
        // const keys = userCache.keys()
        // const users = keys.map(key => userCache.get(key))
        // const filtered = users.filter((user) =>
        //     user.Name.toLowerCase().includes(query.toLowerCase()))
        const filtered = await UsersData.find({
            Name: { $regex: query, $options: 'i' }
        })
        return res.status(200).json({ data: filtered })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Server Error' })
    }
}

const VerifyEmail = async (req, res) => {
    try {
        const { token } = req.params
        const user = await UsersData.findOne({ VerificationToken: token })
        if (!user) {
            logger.warn('Invalid verification token');
            return res.status(400).json({ message: 'Invalid Token' })
        }
        user.isVerified = true
        await user.save()
        logger.info(`Email verified for user: ${user.Email}`);
        return res.status(200).json({ message: 'Email verified successfully' });
    } catch (error) {
        logger.error(`Error while Login: ${error.message}`)
        return res.status(500).json({ message: 'Server Error' })
    }
}

module.exports = { getUser, createUser, updatedata, deletedata, loginUser, initializeSocketio, SearchUsers, VerifyEmail }