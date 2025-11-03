require('dotenv').config()
const express = require('express')
const cors = require('cors')
const UserRouter = require('./router/userrouter')
const ProjectRouter = require('./router/projectrouter')
const http = require('http')
const { Server } = require('socket.io')
const { initializeSocketio } = require('./controller/usercontroller')
const connectDb = require('./db')

const app = express()

connectDb();

app.use(cors())
app.use(express.json())

const server = http.createServer(app)
const io = new Server(server, {
    cors: {
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
})
initializeSocketio(io)

app.use('/Upload', express.static('Upload'))
app.use('/User', UserRouter)
app.use('/project', ProjectRouter)

io.on('connection', (socket) => {
    console.log('Client Connected:', socket.id)
    socket.on('disconnect', () => {
        console.log('Client Disconnected:', socket.id)
    })
})

server.listen(5000, () => {
    console.log('Server Running at port 5000')
})