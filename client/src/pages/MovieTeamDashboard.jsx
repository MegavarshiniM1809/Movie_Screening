import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function MovieTeamDashboard() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 })

  useEffect(() => {
    if (!user || user.role !== 'movie_team') {
      navigate('/login')
      return
    }
    loadSubmissions()
  }, [user, navigate])

  const loadSubmissions = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/submissions', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSubmissions(res.data)
      
      // Calculate stats
      const stats = res.data.reduce((acc, sub) => {
        acc.total++
        acc[sub.status]++
        return acc
      }, { total: 0, pending: 0, approved: 0, rejected: 0 })
      setStats(stats)
    } catch (err) {
      console.error('Failed to load submissions:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'movie_team') {
    return null
  }

  return (
    <div className="movie-team-dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">🎬 Movie Team Dashboard</h1>
        <div className="team-info">
          <h3 className="team-name">{user.teamName}</h3>
          <p className="team-email">{user.email}</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Submissions</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-number">{stats.pending}</div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="stat-card approved">
          <div className="stat-number">{stats.approved}</div>
          <div className="stat-label">Approved</div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-number">{stats.rejected}</div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      <div className="dashboard-actions">
        <button 
          className="btn btn-primary btn-lg"
          onClick={() => navigate('/submit')}
        >
          📝 Submit New Movie
        </button>
        <button 
          className="btn btn-outline-secondary"
          onClick={() => navigate('/')}
        >
          📅 View Schedule
        </button>
      </div>

      <div className="submissions-section">
        <h2 className="section-title">Your Movie Submissions</h2>
        {loading ? (
          <div className="loading-spinner">Loading your submissions...</div>
        ) : (
          <div className="submissions-grid">
            {submissions.map(submission => (
              <div key={submission._id} className={`submission-card ${submission.status}`}>
                <div className="submission-header">
                  <h4 className="movie-title">{submission.title}</h4>
                  <span className={`status-badge ${submission.status}`}>
                    {submission.status}
                  </span>
                </div>
                <div className="submission-details">
                  <p className="director">🎭 {submission.director}</p>
                  <p className="genre">🎪 {submission.genre}</p>
                  <p className="duration">⏱️ {submission.duration} minutes</p>
                  <p className="submitted-date">
                    📅 Submitted: {new Date(submission.createdAt).toLocaleDateString()}
                  </p>
                  {submission.requestedDate && (
                    <p className="requested-date">
                      📆 Requested: {new Date(submission.requestedDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                {submission.description && (
                  <div className="submission-description">
                    <p>{submission.description}</p>
                  </div>
                )}
                {submission.rejectionReason && (
                  <div className="rejection-feedback">
                    <h6>❌ Rejection Feedback:</h6>
                    <p>{submission.rejectionReason}</p>
                  </div>
                )}
              </div>
            ))}
            {submissions.length === 0 && (
              <div className="empty-state">
                <h3>🎬 No submissions yet</h3>
                <p>Start your journey by submitting your first movie!</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/submit')}
                >
                  Submit Your First Movie
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
