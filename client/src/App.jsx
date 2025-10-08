import React from 'react'
import { Link, Route, Routes, NavLink } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import SubmitMovie from './pages/SubmitMovie.jsx'
import Schedule from './pages/Schedule.jsx'
import AdminPanel from './pages/AdminPanel.jsx'
import Login from './pages/Login.jsx'
import MovieTeamDashboard from './pages/MovieTeamDashboard.jsx'

function AppContent() {
  const { user, logout } = useAuth()
  return (
    <div className="container py-4">
      <nav className="mb-4">
        <ul className="nav nav-pills gap-2">
          <li className="nav-item"><NavLink className={({isActive})=>`nav-link ${isActive?'active':''}`} to="/">📅 Schedule</NavLink></li>
          {user && user.role === 'movie_team' && (
            <>
              <li className="nav-item"><NavLink className={({isActive})=>`nav-link ${isActive?'active':''}`} to="/dashboard">🎬 Dashboard</NavLink></li>
              <li className="nav-item"><NavLink className={({isActive})=>`nav-link ${isActive?'active':''}`} to="/submit">📝 Submit Movie</NavLink></li>
            </>
          )}
          {user && user.role === 'admin' && (
            <li className="nav-item"><NavLink className={({isActive})=>`nav-link ${isActive?'active':''}`} to="/admin">⚙️ Admin</NavLink></li>
          )}
          {!user && <li className="nav-item"><NavLink className={({isActive})=>`nav-link ${isActive?'active':''}`} to="/login">🔐 Login</NavLink></li>}
          {user && (
            <li className="nav-item ms-auto">
              <span className="nav-link">
                👤 {user.email} 
                {user.role === 'movie_team' && user.teamName && ` (${user.teamName})`}
                <small className="text-muted"> ({user.role})</small>
              </span>
            </li>
          )}
          {user && <li className="nav-item"><button className="nav-link btn btn-link" onClick={logout}>🚪 Logout</button></li>}
        </ul>
      </nav>
      <Routes>
        <Route path="/" element={<Schedule />} />
        <Route path="/dashboard" element={<MovieTeamDashboard />} />
        <Route path="/submit" element={<SubmitMovie />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
