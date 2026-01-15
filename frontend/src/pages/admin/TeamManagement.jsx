import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'

function TeamManagement() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const [teams, setTeams] = useState([])
    const [rounds, setRounds] = useState([])
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [showTeamModal, setShowTeamModal] = useState(false)
    const [showUserModal, setShowUserModal] = useState(false)
    const [editingTeam, setEditingTeam] = useState(null)
    const [teamFormData, setTeamFormData] = useState({ name: '' })
    const [userFormData, setUserFormData] = useState({ email: '', password: '', role: 'team_lead', team_id: '' })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [teamsRes, roundsRes, usersRes] = await Promise.all([
                axios.get('/api/teams'),
                axios.get('/api/rounds'),
                axios.get('/api/users')
            ])
            setTeams(teamsRes.data.teams || [])
            setRounds(roundsRes.data.rounds || [])
            setUsers(usersRes.data.users || [])
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleTeamSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            if (editingTeam) {
                await axios.put(`/api/teams/${editingTeam.id}`, teamFormData)
                setSuccess('Team updated successfully!')
            } else {
                await axios.post('/api/teams', teamFormData)
                setSuccess('Team created successfully!')
            }

            setShowTeamModal(false)
            setEditingTeam(null)
            setTeamFormData({ name: '' })
            fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save team')
        }
    }

    const handleUserSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            await axios.post('/api/users', userFormData)
            setSuccess('User created successfully!')
            setShowUserModal(false)
            setUserFormData({ email: '', password: '', role: 'team_lead', team_id: '' })
            fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to create user')
        }
    }

    const handleEditTeam = (team) => {
        setEditingTeam(team)
        setTeamFormData({ name: team.name })
        setShowTeamModal(true)
    }

    const handleDeleteTeam = async (id) => {
        if (!confirm('Are you sure you want to delete this team? All associated tasks will also be deleted.')) {
            return
        }

        try {
            await axios.delete(`/api/teams/${id}`)
            setSuccess('Team deleted successfully!')
            fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete team')
            setTimeout(() => setError(''), 3000)
        }
    }

    const handleAdvanceTeam = async (teamId, nextRoundId) => {
        try {
            await axios.put(`/api/teams/${teamId}/advance`, { next_round_id: nextRoundId })
            setSuccess('Team advanced to next round!')
            fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to advance team')
            setTimeout(() => setError(''), 3000)
        }
    }

    const handleDeleteUser = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) {
            return
        }

        try {
            await axios.delete(`/api/users/${id}`)
            setSuccess('User deleted successfully!')
            fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete user')
            setTimeout(() => setError(''), 3000)
        }
    }

    const openCreateTeamModal = () => {
        setEditingTeam(null)
        setTeamFormData({ name: '' })
        setShowTeamModal(true)
    }

    const openCreateUserModal = () => {
        setUserFormData({ email: '', password: '', role: 'team_lead', team_id: '' })
        setShowUserModal(true)
    }

    const getTeamLead = (team) => {
        if (team.users) {
            return team.users.email
        }
        return 'Not assigned'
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
                        <h1>Team Management</h1>
                        <p>Create and manage teams and team leads</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn btn-secondary" onClick={openCreateUserModal}>
                            👤 Add User
                        </button>
                        <button className="btn btn-primary" onClick={openCreateTeamModal}>
                            ➕ Add Team
                        </button>
                    </div>
                </div>

                {success && <div className="toast toast-success">{success}</div>}
                {error && <div className="toast toast-error">{error}</div>}

                {/* Teams Section */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <h2>Teams ({teams.length})</h2>
                    </div>
                    <div className="card-body">
                        {loading ? (
                            <div className="empty-state">
                                <div className="loader"></div>
                                <p>Loading teams...</p>
                            </div>
                        ) : teams.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">👥</div>
                                <h3>No teams yet</h3>
                                <p>Create your first team to get started</p>
                            </div>
                        ) : (
                            <div className="grid-2">
                                {teams.map(team => (
                                    <div key={team.id} className="team-card">
                                        <div className="team-header">
                                            <span className="team-name">{team.name}</span>
                                            <span className={`badge ${team.is_active ? 'badge-success' : 'badge-error'}`}>
                                                {team.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        <div className="team-details">
                                            <div className="team-detail">
                                                <span>👤</span>
                                                <span>Lead: {getTeamLead(team)}</span>
                                            </div>
                                            <div className="team-detail">
                                                <span>🔄</span>
                                                <span>Round: {team.rounds?.name || 'Not assigned'}</span>
                                            </div>
                                        </div>
                                        <div className="team-actions">
                                            <select
                                                className="btn btn-secondary btn-sm"
                                                style={{ minWidth: '140px' }}
                                                onChange={(e) => {
                                                    if (e.target.value) {
                                                        handleAdvanceTeam(team.id, e.target.value)
                                                        e.target.value = ''
                                                    }
                                                }}
                                                defaultValue=""
                                            >
                                                <option value="">Move to Round...</option>
                                                {rounds.map(round => (
                                                    <option key={round.id} value={round.id}>{round.name}</option>
                                                ))}
                                            </select>
                                            <button className="btn btn-secondary btn-sm" onClick={() => handleEditTeam(team)}>
                                                ✏️
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTeam(team.id)}>
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Users Section */}
                <div className="card">
                    <div className="card-header">
                        <h2>Users ({users.length})</h2>
                    </div>
                    <div className="card-body">
                        {users.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">👤</div>
                                <h3>No users yet</h3>
                                <p>Create admin or team lead accounts</p>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Team</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id}>
                                                <td>{u.email}</td>
                                                <td>
                                                    <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-normal'}`}>
                                                        {u.role === 'admin' ? '👑 Admin' : '👤 Team Lead'}
                                                    </span>
                                                </td>
                                                <td>{u.teams?.name || '-'}</td>
                                                <td>
                                                    {u.id !== user.id && (
                                                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>
                                                            🗑️ Delete
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Team Modal */}
                {showTeamModal && (
                    <div className="modal-overlay" onClick={() => setShowTeamModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingTeam ? 'Edit Team' : 'Create Team'}</h2>
                                <button className="modal-close" onClick={() => setShowTeamModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleTeamSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label htmlFor="teamName">Team Name</label>
                                        <input
                                            type="text"
                                            id="teamName"
                                            value={teamFormData.name}
                                            onChange={(e) => setTeamFormData({ ...teamFormData, name: e.target.value })}
                                            placeholder="e.g., Team Alpha, Code Warriors"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowTeamModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingTeam ? 'Update Team' : 'Create Team'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* User Modal */}
                {showUserModal && (
                    <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Create User</h2>
                                <button className="modal-close" onClick={() => setShowUserModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleUserSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label htmlFor="email">Email</label>
                                        <input
                                            type="email"
                                            id="email"
                                            value={userFormData.email}
                                            onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                                            placeholder="user@example.com"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="password">Password</label>
                                        <input
                                            type="password"
                                            id="password"
                                            value={userFormData.password}
                                            onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                                            placeholder="Enter password"
                                            required
                                            minLength={6}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="role">Role</label>
                                        <select
                                            id="role"
                                            value={userFormData.role}
                                            onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
                                        >
                                            <option value="admin">Admin</option>
                                            <option value="team_lead">Team Lead</option>
                                        </select>
                                    </div>
                                    {userFormData.role === 'team_lead' && (
                                        <div className="form-group">
                                            <label htmlFor="team">Assign to Team</label>
                                            <select
                                                id="team"
                                                value={userFormData.team_id}
                                                onChange={(e) => setUserFormData({ ...userFormData, team_id: e.target.value })}
                                            >
                                                <option value="">Select a team...</option>
                                                {teams.filter(t => !t.team_lead_user_id).map(team => (
                                                    <option key={team.id} value={team.id}>{team.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowUserModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Create User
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

export default TeamManagement
