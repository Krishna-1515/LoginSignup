const mongoose = require('mongoose')
const UserSchema = new mongoose.Schema(
    {
        ProfilePic: {
            type: String,
            required: true
        },
        EmpId: {
            type: Number,
            required: true
        },
        Name: {
            type: String,
            required: true
        },
        Email: {
            type: String,
            required: true,
            unique: true
        },
        Role: {
            type: String,
            required: true
        },
        Password: {
            type: String,
            required: true
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        VerificationToken: {
            type: String,
        }
    },
    {
        timestamps: true
    }
)

const UsersData = mongoose.model('Users', UserSchema)
module.exports = UsersData