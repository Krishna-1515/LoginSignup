const jwt = require('jsonwebtoken')

const verifyToken = (req, res, next) => {
    try {
        const auth = req.headers.authorization
        if (!auth)
            return res.status(400).json({ message: 'No token provided' })
        const token = auth.split(' ')[1]
        if (!token)
            return res.status(400).json({ message: 'Access Denied' })
        const Data = jwt.verify(token, process.env.SECRET_KEY)
        req.user = Data
        next()
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Token expired' })
    }
}

module.exports = verifyToken