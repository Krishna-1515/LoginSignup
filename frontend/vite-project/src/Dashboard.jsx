import 'antd/dist/reset.css'
import { Avatar, Button, notification, Space, Typography, Dropdown, Menu } from 'antd'
import React, { useContext, useEffect } from 'react'
import { AuthContext } from './AuthContext'
import { useNavigate } from 'react-router'
import { io } from 'socket.io-client'
import axios from 'axios'
import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import { UserOutlined } from '@ant-design/icons'

const socket = io('http://localhost:5000')

const Dashboard = () => {
    const [api, contextHolder] = notification.useNotification()
    const { logout, user, isAuth } = useContext(AuthContext)
    const navigate = useNavigate()
    const [projects, setprojects] = useState([])

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const fetchUserProjects = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/project/${user.Name}`)
            setprojects(res?.data?.data)
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        if (!isAuth)
            navigate('/')
    }, [isAuth])

    useEffect(() => {
        if (user && user.Name)
            fetchUserProjects()
    }, [user])

    useEffect(() => {
        socket.on('newuser', (data) => {
            console.log(data)
            api.open({
                message: 'New User SignedUp',
                description: data.message,
                placement: 'topRight',
                duration: 5
            })
        })
        return () => {
            socket.off('newuser')
        }
    }, [])

    return (
        <div className='flex flex-col'>
            {contextHolder}
            <div className='flex justify-between p-8 items-center'>
                <Typography.Title level={2}>{user?.Name} Dashboard</Typography.Title>
                <div>
                    <Space>
                        <Dropdown
                            placement="bottomRight"
                            arrow
                            menu={{
                                items: [
                                    {
                                        key: 'username',
                                        label: <strong>{user?.Name}</strong>,
                                        disabled: true
                                    },
                                    {
                                        type: 'divider'
                                    },
                                    {
                                        key: 'logout',
                                        label: 'Logout',
                                        onClick: handleLogout
                                    }
                                ]
                            }}
                        >
                            <Avatar
                                size={50}
                                src={`http://localhost:5000/${user?.ProfilePic}`}
                                icon={!user?.ProfilePic && <UserOutlined />}
                                style={{ cursor: 'pointer' }}
                            />
                        </Dropdown>
                    </Space>
                </div>
            </div>

            <div>
                <Table sx={{ width: 600, margin: 'auto', border: 1 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>ProjectId</TableCell>
                            <TableCell>ProjectName</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {projects.length > 0 ? (
                            projects.map((proj) => (
                                <TableRow key={proj.ProjectId}>
                                    <TableCell>{proj.ProjectId}</TableCell>
                                    <TableCell>{proj.ProjectName}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} align='center'>No Projects Assigned</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

export default Dashboard