import { Button, Form, Input, message, Typography, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import axios from 'axios'
import { useNavigate } from 'react-router'
// import { useDispatch } from 'react-redux'
// import { AddUsers } from './slice/userslice'
import { useState, useEffect } from 'react'

const signup = () => {
    const [form] = Form.useForm()
    const navigate = useNavigate()
    // const dispatch = useDispatch()
    const [fileList, setFileList] = useState([])

    const handleSubmit = async (val) => {
        try {
            // const Userdata = {
            //     EmpId: val.EmpId,
            //     Name: val.Name,
            //     Role: val.Role,
            //     Password: val.Password
            // }
            // await axios.post(`http://localhost:5000/User/add`, Userdata)
            // dispatch(AddUsers(Userdata))
            const formData = new FormData()
            formData.append("ProfilePic", fileList[0].originFileObj)
            formData.append("EmpId", val.EmpId)
            formData.append("Name", val.Name)
            formData.append("Email", val.Email)
            formData.append("Role", val.Role)
            formData.append("Password", val.Password)
            await axios.post(`http://localhost:5000/User/add`, formData, {
                headers: { "Content-type": "multipart/form-data" }
            })
            message.success("Signup successful! Please check your email to verify your account.")
            navigate('/')
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <div className='w-full flex items-center justify-center min-h-screen p-10'>
            <div className='bg-white shadow-lg rounded-xl p-10'>
                <Typography.Title level={2} className="text-center">
                    User Signup Form
                </Typography.Title>
                <Form
                    form={form}
                    name='dependencies'
                    labelCol={{ span: 10 }}
                    wrapperCol={{ span: 20 }}
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        label='ProfilePic'
                        name='ProfilePic'
                        rules={[
                            { required: true, message: 'Enter a Picture' }
                        ]}
                    >
                        <Upload
                            beforeUpload={() => false}
                            fileList={fileList}
                            onChange={({ fileList }) => setFileList(fileList)}
                            accept='image/*'
                            maxCount={1}
                        >
                            <Button icon={<UploadOutlined />}>Upload ProfilePic</Button>
                        </Upload>
                    </Form.Item>
                    <Form.Item
                        label='EmpId'
                        name='EmpId'
                        rules={[
                            { required: true, message: 'Enter a valid number' }
                        ]}
                    >
                        <Input type='number' placeholder='Enter Employee Id' size='large' className='w-80' />
                    </Form.Item>
                    <Form.Item
                        label='Name'
                        name='Name'
                        rules={[
                            { required: true },
                            { pattern: /^[A-Za-z\s]+$/, message: 'Enter a valid Name' }
                        ]}
                    >
                        <Input placeholder='Enter Name' size='large' />
                    </Form.Item>
                    <Form.Item
                        label='Email'
                        name='Email'
                        rules={[
                            { required: true },
                            { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid Email' }
                        ]}
                    >
                        <Input placeholder='Enter Email' size='large' />
                    </Form.Item>
                    <Form.Item
                        label='Role'
                        name='Role'
                        rules={[
                            { required: true },
                            { pattern: /^[A-Za-z\s]+$/, message: 'Enter a valid Role' }
                        ]}
                    >
                        <Input placeholder='Enter Role' size='large' />
                    </Form.Item>
                    <Form.Item
                        label='Password'
                        name='Password'
                        rules={[
                            { required: true },
                            { pattern: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/, message: 'Enter a Strong Password' }
                        ]}
                    >
                        <Input type='password' placeholder='Enter Password' size='large' />
                    </Form.Item>
                    <Form.Item
                        label='ConfirmPassword'
                        name='ConfirmPassword'
                        dependencies={['Password']}
                        rules={[
                            { required: true },
                            ({ getFieldValue }) => ({
                                validator(_, val) {
                                    if (getFieldValue('Password') === val)
                                        return Promise.resolve()
                                    else
                                        return Promise.reject(new Error('Password does not match'))
                                }
                            })
                        ]}
                    >
                        <Input type='password' placeholder='ReEnter the Password' size='large' />
                    </Form.Item>
                    <Form.Item wrapperCol={{ span: 24 }}>
                        <div className="flex justify-center gap-5">
                            <Button type="primary" htmlType="submit">
                                Submit
                            </Button>
                            <Button type="primary" danger onClick={() => form.resetFields()}>
                                Reset
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </div>
        </div>
    )
}

export default signup