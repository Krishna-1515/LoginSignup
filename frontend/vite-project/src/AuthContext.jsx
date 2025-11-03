import { createContext, useState } from "react";
import axios from 'axios'
export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [isAuth, setIsAuth] = useState(false)

    const login = (userdata, token) => {
        setUser(userdata)
        setIsAuth(true)
        axios.defaults.headers.common['authorization'] = `Bearer ${token}`;
        localStorage.setItem('token', token)
    }
    const logout = () => {
        setUser(null)
        setIsAuth(false)
    }

    return (
        <AuthContext.Provider value={{ user, isAuth, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}