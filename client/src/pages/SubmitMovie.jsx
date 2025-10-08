import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function SubmitMovie() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title:'', director:'', genre:'', duration:'', description:'', requestedDate:'' })
  const [status, setStatus] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(false)

  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({...f, [name]: value}))
  }

  const loadSubmissions = async () => {
    if (!user || user.role !== 'movie_team') return
    setLoading(true)
    try {
      const res = await api.get('/api/submissions', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSubmissions(res.data)
    } catch (err) {
      console.error('Failed to load submissions:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSubmissions()
  }, [user, token])

  const submit = async (e) => {
    e.preventDefault()
    setStatus('Submitting...')
    try {
      const payload = { ...form, duration: Number(form.duration) || 0 }
      const res = await api.post('/api/submissions', payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setStatus('Submitted!')
      setForm({ title:'', director:'', genre:'', duration:'', description:'', requestedDate:'' })
      await loadSubmissions()
    } catch (err) {
      setStatus(err.response?.data?.message || 'Error submitting')
    }
  }

  if (!user) {
    return (
      <div className="empty-state">
        <h3>🔐 Authentication Required</h3>
        <p>Please log in to submit movies.</p>
        <button className="btn btn-primary" onClick={() => navigate('/login')}>
          Go to Login
        </button>
      </div>
    )
  }

  if (user.role !== 'movie_team') {
    return (
      <div className="empty-state">
        <h3>🎬 Movie Team Access Required</h3>
        <p>Only movie teams can submit movies. Contact an admin to get movie team access.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          View Schedule
        </button>
      </div>
    )
  }

  return (
    <div>
      <h2>Submit Movie</h2>
      <p className="text-muted">Team: <strong>{user.teamName}</strong></p>
      
      <form className="row g-3" onSubmit={submit}>
        <div className="col-md-6">
          <label className="form-label">Title</label>
          <input className="form-control" name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Director</label>
          <input className="form-control" name="director" value={form.director} onChange={handleChange} required />
        </div>
        <div className="col-md-4">
          <label className="form-label">Genre</label>
          <input className="form-control" name="genre" value={form.genre} onChange={handleChange} required />
        </div>
        <div className="col-md-4">
          <label className="form-label">Duration (min)</label>
          <input type="number" className="form-control" name="duration" value={form.duration} onChange={handleChange} required />
        </div>
        <div className="col-md-4">
          <label className="form-label">Requested Date</label>
          <input type="date" className="form-control" name="requestedDate" value={form.requestedDate} onChange={handleChange} />
        </div>
        <div className="col-12">
          <label className="form-label">Description</label>
          <textarea className="form-control" name="description" value={form.description} onChange={handleChange} rows={3} />
        </div>
        <div className="col-12">
          <button className="btn btn-primary" type="submit">Submit</button>
        </div>
      </form>
      {status && <div className="mt-3 alert alert-info">{status}</div>}

      <hr className="my-4" />
      
      <h4>Your Submissions</h4>
      {loading ? (
        <div>Loading your submissions...</div>
      ) : (
        <div className="list-group">
          {submissions.map(s => (
            <div key={s._id} className="list-group-item">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="mb-1">{s.title}</h6>
                  <p className="mb-1">{s.director} • {s.genre} • {s.duration}min</p>
                  <small className="text-muted">
                    Submitted: {new Date(s.createdAt).toLocaleDateString()}
                    {s.requestedDate && ` • Requested: ${new Date(s.requestedDate).toLocaleDateString()}`}
                  </small>
                  {s.description && (
                    <div className="mt-1">
                      <small>{s.description}</small>
                    </div>
                  )}
                </div>
                <div>
                  <span className={`badge ${
                    s.status === 'approved' ? 'bg-success' :
                    s.status === 'rejected' ? 'bg-danger' :
                    'bg-warning'
                  }`}>
                    {s.status}
                  </span>
                  {s.rejectionReason && (
                    <div className="mt-1">
                      <small className="text-danger">
                        <strong>Rejection reason:</strong> {s.rejectionReason}
                      </small>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {submissions.length === 0 && (
            <div className="text-muted">No submissions yet. Submit your first movie above!</div>
          )}
        </div>
      )}
    </div>
  )
}
