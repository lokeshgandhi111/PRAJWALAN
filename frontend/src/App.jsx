import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/Dashboard'
import RoundManagement from './pages/admin/RoundManagement'
import TeamManagement from './pages/admin/TeamManagement'
import TaskManagement from './pages/admin/TaskManagement'
import TeamLeadDashboard from './pages/teamlead/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loader"></div>
                <p>Loading...</p>
            </div>
        )
    }

    return (
        <Routes>
            <Route path="/login" element={
                user ? <Navigate to={user.role === 'admin' ? '/admin' : '/team'} /> : <Login />
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                </ProtectedRoute>
            } />
            <Route path="/admin/rounds" element={
                <ProtectedRoute allowedRoles={['admin']}>
                    <RoundManagement />
                </ProtectedRoute>
            } />
            <Route path="/admin/teams" element={
                <ProtectedRoute allowedRoles={['admin']}>
                    <TeamManagement />
                </ProtectedRoute>
            } />
            <Route path="/admin/tasks" element={
                <ProtectedRoute allowedRoles={['admin']}>
                    <TaskManagement />
                </ProtectedRoute>
            } />

            {/* Team Lead Routes */}
            <Route path="/team" element={
                <ProtectedRoute allowedRoles={['team_lead']}>
                    <TeamLeadDashboard />
                </ProtectedRoute>
            } />

            {/* Default Route */}
            <Route path="/" element={
                user ? <Navigate to={user.role === 'admin' ? '/admin' : '/team'} /> : <Navigate to="/login" />
            } />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    )
}

export default App
