import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'

function AdminDashboard() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const [stats, setStats] = useState({
        teams: 0,
        rounds: 0,
        tasks: 0,
        completedTasks: 0
    })
    const [loading, setLoading] = useState(true)
    const [recentTasks, setRecentTasks] = useState([])

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        try {
            const [teamsRes, roundsRes, tasksRes] = await Promise.all([
                axios.get('/api/teams'),
                axios.get('/api/rounds'),
                axios.get('/api/tasks')
            ])

            const tasks = tasksRes.data.tasks || []
            const completedTasks = tasks.filter(t => t.admin_status === 'done').length

            setStats({
                teams: teamsRes.data.teams?.length || 0,
                rounds: roundsRes.data.rounds?.length || 0,
                tasks: tasks.length,
                completedTasks
            })

            // Get recent tasks (last 5)
            setRecentTasks(tasks.slice(0, 5))
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status) => {
        const statusMap = {
            done: { class: 'badge-success', label: 'Done' },
            in_progress: { class: 'badge-warning', label: 'In Progress' },
            not_completed: { class: 'badge-error', label: 'Not Completed' }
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
                            <Link
                                to="/admin"
                                className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
                            >
                                <span className="nav-icon">📊</span>
                                Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/admin/rounds"
                                className={`nav-link ${location.pathname === '/admin/rounds' ? 'active' : ''}`}
                            >
                                <span className="nav-icon">🔄</span>
                                Rounds
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/admin/teams"
                                className={`nav-link ${location.pathname === '/admin/teams' ? 'active' : ''}`}
                            >
                                <span className="nav-icon">👥</span>
                                Teams
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/admin/tasks"
                                className={`nav-link ${location.pathname === '/admin/tasks' ? 'active' : ''}`}
                            >
                                <span className="nav-icon">📝</span>
                                Tasks
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>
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
                <div className="page-header">
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's an overview of the hackathon.</p>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">👥</div>
                        <div className="stat-value">{stats.teams}</div>
                        <div className="stat-label">Total Teams</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">🔄</div>
                        <div className="stat-value">{stats.rounds}</div>
                        <div className="stat-label">Rounds</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📝</div>
                        <div className="stat-value">{stats.tasks}</div>
                        <div className="stat-label">Total Tasks</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-value">{stats.completedTasks}</div>
                        <div className="stat-label">Completed Tasks</div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <h2>Quick Actions</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <Link to="/admin/rounds" className="btn btn-primary">
                                ➕ Add Round
                            </Link>
                            <Link to="/admin/teams" className="btn btn-secondary">
                                ➕ Add Team
                            </Link>
                            <Link to="/admin/tasks" className="btn btn-secondary">
                                ➕ Add Task
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Recent Tasks */}
                <div className="card">
                    <div className="card-header">
                        <h2>Recent Tasks</h2>
                        <Link to="/admin/tasks" className="btn btn-ghost btn-sm">
                            View All →
                        </Link>
                    </div>
                    <div className="card-body">
                        {loading ? (
                            <div className="empty-state">
                                <div className="loader"></div>
                                <p>Loading...</p>
                            </div>
                        ) : recentTasks.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">📝</div>
                                <h3>No tasks yet</h3>
                                <p>Start by creating rounds and teams, then add tasks.</p>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Team</th>
                                            <th>Round</th>
                                            <th>Task</th>
                                            <th>Priority</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentTasks.map(task => (
                                            <tr key={task.id}>
                                                <td>{task.teams?.name || 'N/A'}</td>
                                                <td>{task.rounds?.name || 'N/A'}</td>
                                                <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {task.to_do}
                                                </td>
                                                <td>
                                                    <span className={`badge ${task.priority === 'mandatory' ? 'badge-mandatory' : 'badge-normal'}`}>
                                                        {task.priority === 'mandatory' ? '🔴 Mandatory' : '🔵 Normal'}
                                                    </span>
                                                </td>
                                                <td>{getStatusBadge(task.admin_status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}

export default AdminDashboard
