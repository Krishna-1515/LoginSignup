import { AutoComplete, Button, Input, Modal, Tag, Typography } from 'antd'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box } from '@mui/material'
import { debounce } from 'lodash'
import { useDispatch, useSelector } from 'react-redux'
import { AddProject, DeleteProject, fetchProjects, setProjectEditing, UpdateProject } from './slice/projectslice'

const initialProject = {
    show: false,
    data: {
        ProjectId: '',
        ProjectName: '',
        AssignedTo: []
    },
    isEdit: false,
    editId: null
}

const Projects = () => {
    const [modal, setModal] = useState(initialProject)
    // const [project, setproject] = useState([])
    const [search, setSearch] = useState([])
    const cancelTokenref = useRef(null)
    const [selectedUsers, setSelectedUsers] = useState([])
    const [inputvalue, setInputvalue] = useState('')
    const dispatch = useDispatch()
    const project = useSelector(state => state.Projects.Projects)

    const fetchProjectDetails = async () => {
        try {
            // const res = await axios.get('http://localhost:5000/project')
            // setproject(res?.data?.data)
            dispatch(fetchProjects())
        } catch (error) {
            console.log(error)
        }
    }

    const handleAddProject = async () => {
        try {
            if (modal.isEdit) {
                // const res = await axios.put(`http://localhost:5000/project/update/${modal.editId}`, modal.data)
                // setproject(res?.data?.data)
                dispatch(UpdateProject(modal.data, modal.editId))
            } else {
                // const res = await axios.post(`http://localhost:5000/project/Addproject`, modal.data)
                // setproject(res?.data?.data)
                dispatch(AddProject(modal.data))
            }
            setModal(initialProject)
            setSelectedUsers([])
            fetchProjectDetails()
        } catch (error) {
            console.log(error)
        }
    }

    const handleDelete = async (ProjectId) => {
        try {
            // await axios.delete(`http://localhost:5000/project/delete/${ProjectId}`)
            // fetchProjectDetails()
            dispatch(DeleteProject(ProjectId))
        } catch (error) {
            console.log(error)
        }
    }

    const handleEdit = (proj) => {
        dispatch(setProjectEditing(proj.ProjectId))
        setModal({
            show: true,
            isEdit: true,
            editId: proj.ProjectId,
            data: {
                ProjectId: proj.ProjectId,
                ProjectName: proj.ProjectName,
                AssignedTo: proj.AssignedTo
            }
        })
        setSelectedUsers(proj.AssignedTo)
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setModal((prev) => ({
            ...prev, data: { ...prev.data, [name]: value }
        }))
    }

    const CloseModal = () => {
        setModal(initialProject)
        setSelectedUsers([])
    }

    const userName = (search || []).map((user) => ({
        label: user.Name,
        value: user.Name
    }))

    const debounceSearch = useCallback(
        debounce(async (val) => {
            if (cancelTokenref?.current) {
                cancelTokenref.current.cancel('Request has been cancelled due to new request')
            }
            cancelTokenref.current = axios.CancelToken.source()
            try {
                const res = await axios.get('http://localhost:5000/User/search', {
                    params: { query: val },
                    cancelToken: cancelTokenref?.current?.token
                })
                setSearch(res?.data?.data)
            } catch (error) {
                if (axios.isCancel(error)) {
                    console.log('Previous request cancelled')
                } else {
                    console.error(error)
                }
            }
        }, 500),
        []
    )

    const handleSelect = (val) => {
        const selectedUser = search.find(u => u.Name === val)
        if (selectedUser && !selectedUsers.includes(val)) {
            const updatedAssignedTo = [...(modal.data.AssignedTo || []), selectedUser.Name]
            setSelectedUsers(updatedAssignedTo)
            setModal((prev) => ({
                ...prev,
                data: { ...prev.data, AssignedTo: updatedAssignedTo }
            }))
        }
    }

    const handleTabClose = (val) => {
        const updatedUsers = selectedUsers.filter((user) => user !== val)
        setSelectedUsers(updatedUsers)
        setModal((prev) => ({
            ...prev,
            data: { ...prev.data, AssignedTo: updatedUsers }
        }))
    }

    useEffect(() => {
        fetchProjectDetails()
    }, [])

    return (
        <div className='flex flex-col justify-between items-center'>
            <div>
                <div className='flex justify-between items-center p-5'>
                    <Typography.Title level={2}>Projects</Typography.Title>
                    <Button type='primary' onClick={() => setModal({ show: true, data: { ProjectId: '', ProjectName: '', AssignedTo: [] } })}>Add project</Button>
                </div>
                <div>
                    <Modal
                        title={modal.isEdit ? 'Edit Project' : 'Add Project'}
                        open={modal.show}
                        onOk={handleAddProject}
                        onCancel={CloseModal}
                    >
                        <div className='flex flex-col gap-5'>
                            <Input
                                placeholder='ProjectId'
                                name='ProjectId'
                                size='large'
                                onChange={handleChange}
                                value={modal.data.ProjectId}
                                required
                            />
                            <Input
                                placeholder='ProjectName'
                                name='ProjectName'
                                size='large'
                                onChange={handleChange}
                                value={modal.data.ProjectName}
                                required
                            />
                            <AutoComplete
                                options={userName}
                                required
                                size='large'
                                onSearch={(val) => {
                                    setInputvalue(val)
                                    debounceSearch(val)
                                }}
                                onSelect={(val) => {
                                    handleSelect(val)
                                    setInputvalue('')
                                }}
                                value={inputvalue}
                                filterOption={false}
                            >
                                <Input
                                    placeholder='AssignedTo'
                                    size='large'
                                />
                            </AutoComplete>
                            <div className='flex flex-wrap gap-2'>
                                {selectedUsers.map((user) => (
                                    <Tag
                                        key={user}
                                        closable
                                        onClose={() => handleTabClose(user)}
                                    >
                                        {user}
                                    </Tag>
                                ))}
                            </div>
                        </div>
                    </Modal>
                </div>
                <div className='border rounded-lg'>
                    <TableContainer>
                        <Table sx={{ width: 600, margin: 'auto' }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell><b>ProjectId</b></TableCell>
                                    <TableCell><b>ProjectName</b></TableCell>
                                    <TableCell><b>AssignedTo</b></TableCell>
                                    <TableCell><b>Actions</b></TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {project && project.length > 0 ? (
                                    project.map((proj) => (
                                        <TableRow key={proj?.ProjectId}>
                                            <TableCell>{proj?.ProjectId}</TableCell>
                                            <TableCell>{proj?.ProjectName}</TableCell>
                                            <TableCell>
                                                <Box display="flex" gap={2}>
                                                    {Array.isArray(proj?.AssignedTo) && proj.AssignedTo.map(user => (
                                                        <Tag key={user}>{user}</Tag>
                                                    ))}
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                <Button
                                                    type='primary'
                                                    onClick={() => handleEdit(proj)}
                                                    style={{ marginRight: 10 }}
                                                >
                                                    Edit
                                                </Button>
                                                <Button
                                                    type='primary'
                                                    danger
                                                    onClick={() => handleDelete(proj.ProjectId)}
                                                >
                                                    Delete
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} align='center'>
                                            {project ? 'No Project Assigned' : 'Loading...'}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </div>
            </div>
        </div>
    )
}

export default Projects