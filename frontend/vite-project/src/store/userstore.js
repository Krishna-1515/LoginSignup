import { configureStore } from '@reduxjs/toolkit'
import userReducer from '../slice/userslice'
import projectReducer from '../slice/projectslice'

const Store = configureStore({
    reducer: {
        UserData: userReducer,
        Projects: projectReducer
    }
})

export default Store;