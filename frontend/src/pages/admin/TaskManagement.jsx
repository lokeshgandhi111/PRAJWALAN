import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'

function TaskManagement() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const [tasks, setTasks] = useState([])
    const [teams, setTeams] = useState([])
    const [rounds, setRounds] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [showStatusModal, setShowStatusModal] = useState(false)
    const [editingTask, setEditingTask] = useState(null)
    const [formData, setFormData] = useState({
        team_id: '',
        round_id: '',
        given: '',
        to_do: '',
        priority: 'normal'
    })
    const [statusFormData, setStatusFormData] = useState({
        admin_status: '',
        admin_remark: ''
    })
    const [filters, setFilters] = useState({
        team_id: '',
        round_id: ''
    })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchData()
    }, [])

    useEffect(() => {
        fetchTasks()
    }, [filters])

    const fetchData = async () => {
        try {
            const [teamsRes, roundsRes] = await Promise.all([
                axios.get('/api/teams'),
                axios.get('/api/rounds')
            ])
            setTeams(teamsRes.data.teams || [])
            setRounds(roundsRes.data.rounds || [])
        } catch (error) {
            console.error('Error fetching data:', error)
        }
    }

    const fetchTasks = async () => {
        try {
            setLoading(true)
            let url = '/api/tasks'
            const params = new URLSearchParams()
            if (filters.team_id) params.append('team_id', filters.team_id)
            if (filters.round_id) params.append('round_id', filters.round_id)
            if (params.toString()) url += `?${params.toString()}`

            const response = await axios.get(url)
            setTasks(response.data.tasks || [])
        } catch (error) {
            console.error('Error fetching tasks:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            if (editingTask) {
                await axios.put(`/api/tasks/${editingTask.id}`, formData)
                setSuccess('Task updated successfully!')
            } else {
                await axios.post('/api/tasks', formData)
                setSuccess('Task created successfully!')
            }

            setShowModal(false)
            setEditingTask(null)
            setFormData({
                team_id: '',
                round_id: '',
                given: '',
                to_do: '',
                priority: 'normal'
            })
            fetchTasks()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save task')
        }
    }

    const handleStatusSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            await axios.put(`/api/tasks/${editingTask.id}/status`, statusFormData)
            setSuccess('Task status updated successfully!')
            setShowStatusModal(false)
            setEditingTask(null)
            setStatusFormData({ admin_status: '', admin_remark: '' })
            fetchTasks()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to update status')
        }
    }

    const handleEdit = (task) => {
        setEditingTask(task)
        setFormData({
            team_id: task.team_id,
            round_id: task.round_id,
            given: task.given,
            to_do: task.to_do,
            priority: task.priority
        })
        setShowModal(true)
    }

    const handleUpdateStatus = (task) => {
        setEditingTask(task)
        setStatusFormData({
            admin_status: task.admin_status,
            admin_remark: task.admin_remark || ''
        })
        setShowStatusModal(true)
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this task?')) {
            return
        }

        try {
            await axios.delete(`/api/tasks/${id}`)
            setSuccess('Task deleted successfully!')
            fetchTasks()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete task')
            setTimeout(() => setError(''), 3000)
        }
    }

    const openCreateModal = () => {
        setEditingTask(null)
        setFormData({
            team_id: filters.team_id || '',
            round_id: filters.round_id || '',
            given: '',
            to_do: '',
            priority: 'normal'
        })
        setShowModal(true)
    }

    const getStatusBadge = (status) => {
        const statusMap = {
            done: { class: 'badge-success', label: '✅ Done' },
            in_progress: { class: 'badge-warning', label: '🔄 In Progress' },
            not_completed: { class: 'badge-error', label: '❌ Not Completed' }
        }
        const { class: className, label } = statusMap[status] || statusMap.not_completed
        return <span className={`badge ${className}`}>{label}</span>
    }

    return (
        <div className="layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo">
                        <span className="logo-icon">🚀</span>
                        <h1>Prajwalan</h1>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <ul className="nav-list">
                        <li>
                            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
                                <span className="nav-icon">📊</span>
                                Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link to="/admin/rounds" className={`nav-link ${location.pathname === '/admin/rounds' ? 'active' : ''}`}>
                                <span className="nav-icon">🔄</span>
                                Rounds
                            </Link>
                        </li>
                        <li>
                            <Link to="/admin/teams" className={`nav-link ${location.pathname === '/admin/teams' ? 'active' : ''}`}>
                                <span className="nav-icon">👥</span>
                                Teams
                            </Link>
                        </li>
                        <li>
                            <Link to="/admin/tasks" className={`nav-link ${location.pathname === '/admin/tasks' ? 'active' : ''}`}>
                                <span className="nav-icon">📝</span>
                                Tasks
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">{user?.email?.charAt(0).toUpperCase()}</div>
                        <div className="user-details">
                            <div className="user-name">{user?.email}</div>
                            <div className="user-role">Administrator</div>
                        </div>
                    </div>
                    <button className="btn btn-ghost btn-full" onClick={logout}>
                        🚪 Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <div className="page-header page-header-actions">
                    <div>
                        <h1>Task Management</h1>
                        <p>Create and verify tasks for teams</p>
                    </div>
                    <button className="btn btn-primary" onClick={openCreateModal}>
                        ➕ Add Task
                    </button>
                </div>

                {success && <div className="toast toast-success">{success}</div>}
                {error && <div className="toast toast-error">{error}</div>}

                {/* Filters */}
                <div className="filters">
                    <div className="filter-group">
                        <label>Filter by Team</label>
                        <select
                            value={filters.team_id}
                            onChange={(e) => setFilters({ ...filters, team_id: e.target.value })}
                        >
                            <option value="">All Teams</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>Filter by Round</label>
                        <select
                            value={filters.round_id}
                            onChange={(e) => setFilters({ ...filters, round_id: e.target.value })}
                        >
                            <option value="">All Rounds</option>
                            {rounds.map(round => (
                                <option key={round.id} value={round.id}>{round.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Tasks List */}
                {loading ? (
                    <div className="empty-state">
                        <div className="loader"></div>
                        <p>Loading tasks...</p>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📝</div>
                        <h3>No tasks found</h3>
                        <p>Create your first task or adjust filters</p>
                        <button className="btn btn-primary" onClick={openCreateModal}>
                            ➕ Create Task
                        </button>
                    </div>
                ) : (
                    <div className="task-list">
                        {tasks.map(task => (
                            <div key={task.id} className={`task-card ${task.priority}`}>
                                <div className="task-header">
                                    <div className="task-meta">
                                        <span className={`badge ${task.priority === 'mandatory' ? 'badge-mandatory' : 'badge-normal'}`}>
                                            {task.priority === 'mandatory' ? '🔴 Mandatory' : '🔵 Normal'}
                                        </span>
                                        {getStatusBadge(task.admin_status)}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {task.teams?.name} • {task.rounds?.name}
                                    </div>
                                </div>

                                <div className="task-content">
                                    <div className="task-section">
                                        <h4>📋 What was Given (Observation)</h4>
                                        <p>{task.given}</p>
                                    </div>
                                    <div className="task-section">
                                        <h4>🎯 What has to be Done</h4>
                                        <p>{task.to_do}</p>
                                    </div>
                                </div>

                                {task.admin_remark && (
                                    <div className="task-remark">
                                        <h4>💬 Admin Remark</h4>
                                        <p>{task.admin_remark}</p>
                                    </div>
                                )}

                                <div className="task-actions">
                                    <button className="btn btn-success btn-sm" onClick={() => handleUpdateStatus(task)}>
                                        ✓ Update Status
                                    </button>
                                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(task)}>
                                        ✏️ Edit
                                    </button>
                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task.id)}>
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Create/Edit Task Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingTask ? 'Edit Task' : 'Create Task'}</h2>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label htmlFor="team">Team</label>
                                        <select
                                            id="team"
                                            value={formData.team_id}
                                            onChange={(e) => setFormData({ ...formData, team_id: e.target.value })}
                                            required
                                        >
                                            <option value="">Select a team...</option>
                                            {teams.map(team => (
                                                <option key={team.id} value={team.id}>{team.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="round">Round</label>
                                        <select
                                            id="round"
                                            value={formData.round_id}
                                            onChange={(e) => setFormData({ ...formData, round_id: e.target.value })}
                                            required
                                        >
                                            <option value="">Select a round...</option>
                                            {rounds.map(round => (
                                                <option key={round.id} value={round.id}>{round.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="given">What was Given (Observation from paper)</label>
                                        <textarea
                                            id="given"
                                            value={formData.given}
                                            onChange={(e) => setFormData({ ...formData, given: e.target.value })}
                                            placeholder="Describe what was observed during paper evaluation..."
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="todo">What has to be Done (Actionable task)</label>
                                        <textarea
                                            id="todo"
                                            value={formData.to_do}
                                            onChange={(e) => setFormData({ ...formData, to_do: e.target.value })}
                                            placeholder="Describe the specific task the team needs to complete..."
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="priority">Priority</label>
                                        <select
                                            id="priority"
                                            value={formData.priority}
                                            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        >
                                            <option value="normal">Normal</option>
                                            <option value="mandatory">Mandatory</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingTask ? 'Update Task' : 'Create Task'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Update Status Modal */}
                {showStatusModal && (
                    <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Update Task Status</h2>
                                <button className="modal-close" onClick={() => setShowStatusModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleStatusSubmit}>
                                <div className="modal-body">
                                    <div style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--bg-dark)', borderRadius: 'var(--radius-md)' }}>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            <strong>Task:</strong> {editingTask?.to_do}
                                        </p>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="status">Verification Status</label>
                                        <select
                                            id="status"
                                            value={statusFormData.admin_status}
                                            onChange={(e) => setStatusFormData({ ...statusFormData, admin_status: e.target.value })}
                                            required
                                        >
                                            <option value="">Select status...</option>
                                            <option value="done">✅ Done</option>
                                            <option value="in_progress">🔄 In Progress</option>
                                            <option value="not_completed">❌ Not Completed</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="remark">Admin Remark (Optional)</label>
                                        <textarea
                                            id="remark"
                                            value={statusFormData.admin_remark}
                                            onChange={(e) => setStatusFormData({ ...statusFormData, admin_remark: e.target.value })}
                                            placeholder="Add any notes or feedback for the team..."
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowStatusModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-success">
                                        Update Status
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}

export default TaskManagement
