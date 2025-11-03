import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { setEditing } from "./userslice";

const link = 'http://localhost:5000'
const initialState = {
    Projects: [],
    editId: null
}

export const ProjectSlice = createSlice({
    name: 'Projects',
    initialState,
    reducers: {
        setProjects: (state, action) => {
            state.Projects = action.payload
        },
        setProjectEditing: (state, action) => {
            state.editId = action.payload
        },
        clearProjectEditing: (state) => {
            state.editId = null
        }
    }
})

export const { setProjects, setProjectEditing, clearProjectEditing } = ProjectSlice.actions
export default ProjectSlice.reducer

export const fetchProjects = () => async (dispatch) => {
    try {
        const res = await axios.get(`${link}/project`)
        dispatch(setProjects(res.data.data))
    } catch (error) {
        console.log(error)
    }
}

export const AddProject = (proj) => async (dispatch) => {
    try {
        await axios.post(`${link}/project/Addproject`, proj)
        dispatch(fetchProjects())
    } catch (error) {
        console.log(error)
    }
}

export const UpdateProject = (proj, editId) => async (dispatch) => {
    try {
        await axios.put(`${link}/project/update/${editId}`, proj)
        dispatch(fetchProjects())
    } catch (error) {
        console.log(error)
    }
}

export const DeleteProject = (editId) => async (dispatch) => {
    try {
        await axios.delete(`${link}/project/delete/${editId}`)
        dispatch(fetchProjects())
    } catch (error) {
        console.log(error)
    }
}