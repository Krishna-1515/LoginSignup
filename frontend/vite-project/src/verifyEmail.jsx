import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { message, Spin } from 'antd'
import axios from 'axios'

const VerifyEmail = () => {
    const { token } = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        const verifyEmail = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/User/verifyemail/${token}`)
                message.success(res.data.message)
                navigate('/')
            } catch (error) {
                message.error('Invalid or expired token')
            }
        }
        verifyEmail()
    }, [token])

    return (
        <div className='flex items-center justify-center h-screen'>
            <Spin size="large" tip="Verifying Email..." />
        </div>
    )
}

export default VerifyEmail
