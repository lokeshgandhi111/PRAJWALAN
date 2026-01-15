import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import './TeamLeadDashboard.css'

function TeamLeadDashboard() {
    const { user, logout } = useAuth()
    const [tasks, setTasks] = useState([])
    const [rounds, setRounds] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedRound, setSelectedRound] = useState('')

    useEffect(() => {
        fetchRounds()
    }, [])

    useEffect(() => {
        if (user?.team?.id) {
            fetchTasks()
        }
    }, [user, selectedRound])

    const fetchRounds = async () => {
        try {
            const response = await axios.get('/api/rounds')
            setRounds(response.data.rounds || [])
        } catch (error) {
            console.error('Error fetching rounds:', error)
        }
    }

    const fetchTasks = async () => {
        try {
            setLoading(true)
            let url = `/api/tasks/team/${user.team.id}`
            if (selectedRound) {
                url += `?round_id=${selectedRound}`
            }
            const response = await axios.get(url)
            setTasks(response.data.tasks || [])
        } catch (error) {
            console.error('Error fetching tasks:', error)
        } finally {
            setLoading(false)
        }
    }

    if (!user?.team) {
        return (
            <div className="tl-container">
                <div className="tl-error">
                    <h2>⚠️ No Team Assigned</h2>
                    <p>Please contact the administrator.</p>
                    <button onClick={logout}>Sign Out</button>
                </div>
            </div>
        )
    }

    const getStatusStyle = (status) => {
        switch (status) {
            case 'done': return { background: '#22c55e', color: 'white' }
            case 'in_progress': return { background: '#f59e0b', color: 'white' }
            default: return { background: '#ef4444', color: 'white' }
        }
    }

    const getStatusLabel = (status) => {
        switch (status) {
            case 'done': return '✓ Done'
            case 'in_progress': return '◐ In Progress'
            default: return '✗ Not Completed'
        }
    }

    return (
        <div className="tl-container">
            {/* Header */}
            <header className="tl-header">
                <div className="tl-header-left">
                    <h1>🚀 Prajwalan 2k26</h1>
                    <span className="tl-team-badge">{user.team.name}</span>
                </div>
                <button className="tl-logout" onClick={logout}>Sign Out</button>
            </header>

            {/* Main Content */}
            <main className="tl-main">
                <div className="tl-title-row">
                    <h2>Your Tasks</h2>
                    <select
                        value={selectedRound}
                        onChange={(e) => setSelectedRound(e.target.value)}
                        className="tl-select"
                    >
                        <option value="">All Rounds</option>
                        {rounds.map(r => (
                            <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <div className="tl-loading">Loading...</div>
                ) : tasks.length === 0 ? (
                    <div className="tl-empty">
                        <p>📋 No tasks assigned yet</p>
                        <small>Tasks will appear here after admin evaluation</small>
                    </div>
                ) : (
                    <div className="tl-tasks">
                        {tasks.map(task => (
                            <div
                                key={task.id}
                                className={`tl-task ${task.priority === 'mandatory' ? 'tl-task-mandatory' : ''}`}
                            >
                                <div className="tl-task-header">
                                    <div className="tl-task-badges">
                                        {task.priority === 'mandatory' && (
                                            <span className="tl-badge tl-badge-mandatory">MANDATORY</span>
                                        )}
                                        <span className="tl-badge" style={getStatusStyle(task.admin_status)}>
                                            {getStatusLabel(task.admin_status)}
                                        </span>
                                    </div>
                                    <span className="tl-task-round">{task.rounds?.name}</span>
                                </div>

                                <div className="tl-task-body">
                                    <div className="tl-task-section">
                                        <label>📋 Observation</label>
                                        <p>{task.given}</p>
                                    </div>
                                    <div className="tl-task-section">
                                        <label>🎯 Task</label>
                                        <p>{task.to_do}</p>
                                    </div>
                                </div>

                                {task.admin_remark && (
                                    <div className="tl-task-remark">
                                        <label>💬 Admin Feedback</label>
                                        <p>{task.admin_remark}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <div className="tl-footer">
                    <p>📖 Complete tasks offline. Admin will verify and update status.</p>
                </div>
            </main>
        </div>
    )
}

export default TeamLeadDashboard
