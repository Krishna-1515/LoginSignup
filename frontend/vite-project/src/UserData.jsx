import { Button, Form, Input, Modal, Table, Typography, Upload } from 'antd'
import axios from 'axios'
import { UploadOutlined } from '@ant-design/icons'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
// import { useDispatch, useSelector } from 'react-redux'
// import { clearEditing, DeleteUsers, fetchUsers, setEditing, UpdateUser } from './slice/userslice'
import { AgGridReact } from 'ag-grid-react'
import { io } from 'socket.io-client'
import { debounce } from 'lodash'

const socket = io('http://localhost:5000')

const UserData = () => {
    // const [users, setUsers] = useState([])
    // const users = useSelector(state => state.UserData.users)
    const [form] = Form.useForm()
    const [modalOpen, setModalOpen] = useState(false)
    const [edituser, setEdituser] = useState(null)
    // const edituser = useSelector(state => state.UserData.edituser)
    const navigate = useNavigate()
    // const [page, setPage] = useState({
    //     current: 1,
    //     pagesize: 3,
    //     total: 0
    // })
    // const dispatch = useDispatch()
    const token = localStorage.getItem("token");
    const gridRef = useRef()
    const canceltokenRef = useRef()
    const [searchval, setSearchval] = useState('')
    const [fileList, setFileList] = useState([])

    const datasource = useMemo(() => ({
        getRows: async (params) => {
            const { startRow, endRow } = params?.request
            const limit = endRow - startRow
            const page = startRow / limit + 1

            try {
                const res = await axios.get(`http://localhost:5000/User`, {
                    params: { page, limit }
                })

                const data = res?.data?.data
                const total = res?.data?.total
                params.success({ rowData: data, rowCount: total })
            } catch (error) {
                console.error(error)
                params.fail()
            }
        }
    }), [])

    const onGridReady = useCallback((params) => {
        gridRef.current = params.api
        params.api.setGridOption("serverSideDatasource", datasource)
    }, [datasource])

    const handleSearch = useMemo(() =>
        debounce(async (val) => {
            if (canceltokenRef?.current) {
                canceltokenRef.current.cancel('Request cancelled due to new search')
            }
            canceltokenRef.current = axios.CancelToken.source()

            if (!val) {
                gridRef.current.setGridOption('serverSideDatasource', datasource)
                return
            }
            const searchDatasource = {
                getRows: async (params) => {
                    try {
                        const { startRow, endRow } = params.request
                        const limit = endRow - startRow
                        const page = startRow / limit + 1

                        const res = await axios.get(`http://localhost:5000/User/search`, {
                            params: { query: val, page, limit },
                            cancelToken: canceltokenRef.current.token
                        })

                        const data = res?.data?.data
                        const total = res?.data?.total
                        params.success({ rowData: data, rowCount: total })
                    } catch (err) {
                        if (axios.isCancel(err)) console.log('Previous request cancelled')
                        else console.error(err)
                        params.fail()
                    }
                }
            }

            gridRef.current.setGridOption('serverSideDatasource', searchDatasource)
        }, 500),
        [datasource]
    )

    const OnSearch = (e) => {
        const val = e?.target?.value
        setSearchval(val)
        handleSearch(val)
    }


    // const getUsers = async () => {
    //     try {
    //         const res = await axios.get(`http://localhost:5000/User?page=${page}&limit=${pagesize}`, {
    //             headers: {
    //                 Authorization: `Bearer ${token}`
    //             }
    //         })
    //         setUsers(res?.data?.data)
    //         setPage((prev) => ({
    //             ...prev, total: res?.data?.total
    //         }))
    //         // dispatch(fetchUsers())
    //     } catch (error) {
    //         console.log(error)
    //     }
    // }

    const handleUpdate = async (val) => {
        try {
            const formData = new FormData()
            formData.append("ProfilePic", fileList[0].originFileObj)
            formData.append("EmpId", val.EmpId)
            formData.append("Name", val.Name)
            formData.append("Email", val.Email)
            formData.append("Role", val.Role)
            formData.append("Password", val.Password)
            await axios.put(`http://localhost:5000/User/update/${edituser.EmpId}`, formData, {
                headers: {
                    "Content-type": "multipart/form-data",
                    Authorization: `Bearer ${token}`
                }
            })
            // dispatch(UpdateUser(edituser.EmpId, val))
            setModalOpen(false)
            // dispatch(clearEditing())
            setEdituser(null)
            // getUsers(page.current, page.pagesize)
            if (gridRef?.current?.refreshServerSideStore) {
                gridRef.current.refreshServerSideStore({ purge: false });
            }
        } catch (error) {
            console.log(error)
        }
    }

    const handleEdit = (user) => {
        setEdituser(user)
        // dispatch(setEditing(user))
        form.setFieldsValue({
            EmpId: user.EmpId,
            Name: user.Name,
            Email: user.Email,
            Role: user.Role,
            Password: user.Password
        })
        setModalOpen(true)
    }

    const handleDelete = async (EmpId) => {
        try {
            await axios.delete(`http://localhost:5000/User/delete/${EmpId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            if (gridRef?.current?.refreshServerSideStore) {
                gridRef.current.refreshServerSideStore({ purge: false });
            }
            // getUsers(page.current, page.pagesize)
            // dispatch(DeleteUsers(EmpId))
        } catch (error) {
            console.log(error)
        }
    }

    // const columns = [
    //     {
    //         title: 'EmpId',
    //         dataIndex: 'EmpId'
    //     },
    //     {
    //         title: 'Name',
    //         dataIndex: 'Name'
    //     },
    //     {
    //         title: 'Role',
    //         dataIndex: 'Role'
    //     },
    //     {
    //         title: 'Actions',
    //         render: (user) => (
    //             <div className='flex flex-wrap gap-3'>
    //                 <Button type='primary' onClick={() => handleEdit(user)}>Edit</Button>
    //                 <Button type='primary' danger onClick={() => handleDelete(user.EmpId)}>Delete</Button>
    //             </div>
    //         )
    //     }
    // ]

    const columnDefs = useMemo(() => [
        {
            headerName: 'EmpId',
            field: 'EmpId',
            width: 150
        },
        {
            headerName: 'ProfilePic',
            field: 'ProfilePic',
            cellRenderer: (params) => {
                return params.value ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <img
                            src={`http://localhost:5000/${params.value}`}
                            alt='ProfilePic'
                            style={{
                                width: 50,
                                height: 50,
                                borderRadius: '50%',
                                objectFit: 'cover',
                            }}
                        />
                    </div>
                ) : (
                    'No Image'
                )
            },
            width: 120,
        },
        {
            headerName: 'Name',
            field: 'Name',
            width: 200
        },
        {
            headerName: 'Email',
            field: 'Email',
            width: 200
        },
        {
            headerName: 'Role',
            field: 'Role',
            width: 200
        },
        {
            headerName: 'Actions',
            width: 200,
            cellRenderer: (params) => {
                const user = params.data
                return (
                    <div className='flex gap-5 mt-2'>
                        <Button type='primary' onClick={() => handleEdit(user)}>Edit</Button>
                        <Button type='primary' danger onClick={() => handleDelete(user.EmpId)}>Delete</Button>
                    </div>
                )
            }
        }
    ])

    const handleCloseModal = () => {
        form.resetFields()
        setModalOpen(false)
    }

    // const handlePagination = (pagination) => {
    //     setPage({
    //         current: pagination.current,
    //         pagesize: pagination.pageSize,
    //         total: page.total
    //     })
    //     getUsers(pagination.current, pagination.pageSize)
    // }

    // useEffect(() => {
    //     getUsers()
    // }, [])

    useEffect(() => {

        socket.on("dataAdded", (newData) => {
            if (gridRef?.current?.applyServerSideTransaction) {
                gridRef.current.applyServerSideTransaction({
                    add: [newData]
                });
            }
        });

        socket.on("dataUpdated", (updatedData) => {
            if (gridRef?.current?.applyServerSideTransaction) {
                gridRef.current.applyServerSideTransaction({
                    update: [updatedData]
                });
            }
        });

        socket.on("dataDeleted", (EmpId) => {
            if (gridRef?.current?.applyServerSideTransaction) {
                gridRef.current.applyServerSideTransaction({
                    remove: [{ EmpId }]
                });
            }
        });

        return () => {
            socket.off("dataAdded");
            socket.off("dataUpdated");
            socket.off("dataDeleted");
        };
    }, []);

    return (
        <div>
            <div className='flex justify-between mt-2 p-5'>
                <Typography.Title level={2}>UserData Details</Typography.Title>
                <div className='flex justify-between gap-5'>
                    <Input placeholder='Enter a Text' value={searchval} onChange={OnSearch} style={{ width: 300 }} />
                    <Button type='primary' onClick={() => navigate('/project')}>Add Projects</Button>
                    <Button
                        type="primary"
                        onClick={() => {
                            if (gridRef?.current) {
                                setSearchval('');
                                gridRef.current.setGridOption('serverSideDatasource', datasource);
                            }
                        }}
                    >
                        Refresh
                    </Button>

                </div>
            </div>
            {/* <Table
                dataSource={users}
                columns={columns}
                rowKey='EmpId'
                bordered
                pagination={{
                    current: page.current,
                    total: page.total,
                    pageSize: page.pagesize,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                }}
                onChange={handlePagination}
            /> */}
            <div className='w-full h-96 pl-10 overflow-auto'>
                <AgGridReact
                    rowModelType="serverSide"
                    columnDefs={columnDefs}
                    domLayout="autoHeight"
                    rowHeight={60}
                    getRowId={(params) => String(params?.data?.EmpId)}
                    onGridReady={onGridReady}
                    cacheBlockSize={5}
                    maxBlocksInCache={2}
                />
            </div>
            <div>
                <Modal
                    title='Edit UserData'
                    open={modalOpen}
                    onOk={() => form.submit()}
                    onCancel={handleCloseModal}
                >
                    <Form
                        form={form}
                        name='dependencies'
                        labelCol={{ span: 8 }}
                        wrapperCol={{ span: 16 }}
                        onFinish={handleUpdate}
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
                            <Input type='number' placeholder='Enter Employee Id' />
                        </Form.Item>
                        <Form.Item
                            label='Name'
                            name='Name'
                            rules={[
                                { required: true },
                                { pattern: /^[A-Za-z\s]+$/, message: 'Enter a valid Name' }
                            ]}
                        >
                            <Input placeholder='Enter Name' />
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
                            <Input placeholder='Enter Role' />
                        </Form.Item>
                        <Form.Item
                            label='Password'
                            name='Password'
                            rules={[
                                { required: true },
                                { pattern: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/, message: 'Enter a Strong Password' }
                            ]}
                        >
                            <Input type='password' placeholder='Enter Password' className="w-40" />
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
                            <Input type='password' placeholder='ReEnter the Password' />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </div>
    )
}

export default UserData