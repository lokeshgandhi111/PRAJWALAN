import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API_URL = '/api'

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(sessionStorage.getItem('token'))
    const [loading, setLoading] = useState(true)

    // Configure axios defaults
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
            delete axios.defaults.headers.common['Authorization']
        }
    }, [token])

    // Check if user is logged in on mount
    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setLoading(false)
                return
            }

            try {
                const response = await axios.get(`${API_URL}/auth/me`)
                setUser(response.data.user)
            } catch (error) {
                console.error('Token verification failed:', error)
                sessionStorage.removeItem('token')
                setToken(null)
                setUser(null)
            } finally {
                setLoading(false)
            }
        }

        verifyToken()
    }, [token])

    const login = async (email, password) => {
        try {
            const response = await axios.post(`${API_URL}/auth/login`, {
                email,
                password
            })

            const { token: newToken, user: userData } = response.data

            sessionStorage.setItem('token', newToken)
            setToken(newToken)
            setUser(userData)

            return { success: true }
        } catch (error) {
            console.error('Login error:', error)
            return {
                success: false,
                error: error.response?.data?.error || 'Login failed'
            }
        }
    }

    const logout = () => {
        sessionStorage.removeItem('token')
        setToken(null)
        setUser(null)
    }

    const value = {
        user,
        token,
        loading,
        login,
        logout,
        isAdmin: user?.role === 'admin',
        isTeamLead: user?.role === 'team_lead'
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
