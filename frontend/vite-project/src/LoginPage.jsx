import React, { useContext } from 'react'
import { Form, Input, Button, Typography } from 'antd'
import { useNavigate } from 'react-router'
import axios from 'axios'
import { AuthContext } from './AuthContext'

const LoginPage = () => {
    const [form] = Form.useForm()
    const navigate = useNavigate()
    const { login } = useContext(AuthContext)

    const handleSubmit = async (val) => {
        try {
            const res = await axios.post(`http://localhost:5000/User/login`, val)
            login(res?.data?.data, res?.data?.token)
            navigate('/dashboard')
        } catch (error) {
            if (error.response) {
                const msg = error.response.data.message
                if (msg === 'Please verify your email before login')
                    alert('Please verify your email')
                else if (msg === 'Invalid Login credentials')
                    alert('Invalid Login credentials')
            } else
                console.log(error)
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="bg-white shadow-lg rounded-xl p-12">
                <Typography.Title level={2} className="text-center">
                    User Login Form
                </Typography.Title>
                <Form
                    form={form}
                    name='dependencies'
                    labelCol={{ span: 7 }}
                    wrapperCol={{ span: 16 }}
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        label='UserName'
                        name='Name'
                        rules={[
                            { required: true }
                        ]}
                    >
                        <Input placeholder='Enter Name' size='large' />
                    </Form.Item>
                    <Form.Item
                        label='Password'
                        name='Password'
                        rules={[
                            { required: true }
                        ]}
                    >
                        <Input type='password' placeholder='Enter Password' size='large' />
                    </Form.Item>
                    <Form.Item wrapperCol={{ span: 24 }}>
                        <div className='flex justify-center items-center'>
                            <Button type="primary" htmlType="submit" className='w-80 rounded-md'>
                                Login
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
                <p className='text-center'>Don't Have an Account Please <span
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => navigate('/signup')}
                >
                    Sign up
                </span></p>
            </div>
        </div>
    )
}

export default LoginPage