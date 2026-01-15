import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'

function RoundManagement() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const [rounds, setRounds] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingRound, setEditingRound] = useState(null)
    const [formData, setFormData] = useState({ name: '', status: 'upcoming' })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchRounds()
    }, [])

    const fetchRounds = async () => {
        try {
            const response = await axios.get('/api/rounds')
            setRounds(response.data.rounds || [])
        } catch (error) {
            console.error('Error fetching rounds:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            if (editingRound) {
                await axios.put(`/api/rounds/${editingRound.id}`, formData)
                setSuccess('Round updated successfully!')
            } else {
                await axios.post('/api/rounds', formData)
                setSuccess('Round created successfully!')
            }

            setShowModal(false)
            setEditingRound(null)
            setFormData({ name: '', status: 'upcoming' })
            fetchRounds()

            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save round')
        }
    }

    const handleEdit = (round) => {
        setEditingRound(round)
        setFormData({ name: round.name, status: round.status })
        setShowModal(true)
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this round? All associated tasks will also be deleted.')) {
            return
        }

        try {
            await axios.delete(`/api/rounds/${id}`)
            setSuccess('Round deleted successfully!')
            fetchRounds()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete round')
            setTimeout(() => setError(''), 3000)
        }
    }

    const openCreateModal = () => {
        setEditingRound(null)
        setFormData({ name: '', status: 'upcoming' })
        setShowModal(true)
    }

    const getStatusDot = (status) => {
        return <span className={`status-dot ${status}`}></span>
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
                        <h1>Round Management</h1>
                        <p>Create and manage hackathon rounds</p>
                    </div>
                    <button className="btn btn-primary" onClick={openCreateModal}>
                        ➕ Add Round
                    </button>
                </div>

                {success && <div className="toast toast-success">{success}</div>}
                {error && <div className="toast toast-error">{error}</div>}

                {loading ? (
                    <div className="empty-state">
                        <div className="loader"></div>
                        <p>Loading rounds...</p>
                    </div>
                ) : rounds.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">🔄</div>
                        <h3>No rounds yet</h3>
                        <p>Create your first round to get started</p>
                        <button className="btn btn-primary" onClick={openCreateModal}>
                            ➕ Create Round
                        </button>
                    </div>
                ) : (
                    <div className="task-list">
                        {rounds.map(round => (
                            <div key={round.id} className="round-card">
                                <div className="round-info">
                                    <span className="round-name">{round.name}</span>
                                    <span className="status">
                                        {getStatusDot(round.status)}
                                        <span style={{ textTransform: 'capitalize' }}>{round.status}</span>
                                    </span>
                                </div>
                                <div className="round-actions">
                                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(round)}>
                                        ✏️ Edit
                                    </button>
                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(round.id)}>
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingRound ? 'Edit Round' : 'Create Round'}</h2>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label htmlFor="name">Round Name</label>
                                        <input
                                            type="text"
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g., Round 1, Semi-Final, Final"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="status">Status</label>
                                        <select
                                            id="status"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        >
                                            <option value="upcoming">Upcoming</option>
                                            <option value="active">Active</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingRound ? 'Update Round' : 'Create Round'}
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

export default RoundManagement
