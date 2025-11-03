import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import Signup from './signup'
import LoginPage from './LoginPage'
import UserData from './UserData'
import Dashboard from './Dashboard'
import Projects from './Projects'
import VerifyEmail from './verifyEmail'
import { AuthProvider } from './AuthContext'

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<LoginPage />} />
          <Route path='/signup' element={<Signup />} />
          <Route path='/verifyemail/:token' element={<VerifyEmail />} />
          <Route path='/userdata' element={<UserData />} />
          <Route path='/project' element={<Projects />} />
          <Route path='/dashboard' element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App