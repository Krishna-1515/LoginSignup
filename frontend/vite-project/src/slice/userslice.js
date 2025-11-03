import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

const link = 'http://localhost:5000'
const token = localStorage.getItem('token')

const initialState = {
    users: [],
    page: {
        current: 1,
        pagesize: 3,
        total: 0
    },
    edituser: null
}

export const UserSlice = createSlice({
    name: 'UserData',
    initialState,
    reducers: {
        setUsers: (state, action) => {
            state.users = action.payload.data
            state.page.total = action.payload.total
        },
        setEditing: (state, action) => {
            state.edituser = action.payload
        },
        clearEditing: (state, action) => {
            state.edituser = null
        },
        setPage: (state, action) => {
            state.page = { ...state.page, ...action.payload }
        }
    }
})

export const { setEditing, setUsers, clearEditing, setPage } = UserSlice.actions
export default UserSlice.reducer

export const fetchUsers = () => async (dispatch, getState) => {
    try {
        // const { current, pagesize } = getState().UserData.page
        // const res = await axios.get(`${link}/User?page=${current}&limit=${pagesize}`)
        const res = await axios.get(`${link}/User`)
        dispatch(setUsers({ data: res.data.data, total: res.data.total }))
    } catch (error) {
        console.log(error)
    }
}

export const AddUsers = (Userdata) => async (dispatch) => {
    try {
        await axios.post(`${link}/User/add`, Userdata, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        dispatch(fetchUsers())
    } catch (error) {
        console.log(error)
    }
}

export const UpdateUser = (EmpId, userdata) => async (dispatch) => {
    try {
        await axios.put(`${link}/User/update/${EmpId}`, userdata, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        dispatch(fetchUsers())
        dispatch(clearEditing())
    } catch (error) {
        console.log(error)
    }
}

export const DeleteUsers = (EmpId) => async (dispatch) => {
    try {
        await axios.delete(`${link}/User/delete/${EmpId}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        dispatch(fetchUsers())
    } catch (error) {
        console.log(error)
    }
}