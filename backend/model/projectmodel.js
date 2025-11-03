const mongoose = require('mongoose')
const ProjectSchema = new mongoose.Schema(
    {
        ProjectId: {
            type: Number,
            required: true
        },
        ProjectName: {
            type: String,
            required: true
        },
        AssignedTo: {
            type: [String],
            required: true,
            default: []
        }
    },
    {
        timestamps: true
    }
)

const ProjectData = mongoose.model('Projects', ProjectSchema)
module.exports = ProjectData