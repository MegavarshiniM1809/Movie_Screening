import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function AdminPanel() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('pending')
  const [approvedSubs, setApprovedSubs] = useState([])
  const [rejectedSubs, setRejectedSubs] = useState([])
  const [pendingSubs, setPendingSubs] = useState([])
  const [form, setForm] = useState({ submission:'', date:'', time:'', venue:'', seatsTotal:100 })
  const [screenings, setScreenings] = useState([])
  const [edit, setEdit] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [approved, rejected, pending, screeningsData] = await Promise.all([
        api.get('/api/submissions', { 
          params: { status: 'approved' },
          headers: { Authorization: `Bearer ${token}` }
        }),
        api.get('/api/submissions', { 
          params: { status: 'rejected' },
          headers: { Authorization: `Bearer ${token}` }
        }),
        api.get('/api/submissions', { 
          params: { status: 'pending' },
          headers: { Authorization: `Bearer ${token}` }
        }),
        api.get('/api/screenings', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])
      setApprovedSubs(approved.data)
      setRejectedSubs(rejected.data)
      setPendingSubs(pending.data)
      setScreenings(screeningsData.data)
      setError('')
    } catch (err) {
      setError('Failed to load data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { 
    load() 
  }, [])

  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({...f, [name]: value}))
  }

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login')
    }
  }, [user, navigate])

  const create = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/screenings', { ...form, seatsTotal: Number(form.seatsTotal) }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setForm({ submission:'', date:'', time:'', venue:'', seatsTotal:100 })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create screening')
    }
  }

  const approve = async (id) => {
    setError('')
    try {
      await api.patch(`/api/submissions/${id}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } })
      await load()
    } catch (err) { setError(err.response?.data?.message || 'Failed to approve') }
  }

  const reject = async (id, reason = '') => {
    setError('')
    try {
      await api.patch(`/api/submissions/${id}/reject`, { rejectionReason: reason }, { headers: { Authorization: `Bearer ${token}` } })
      await load()
    } catch (err) { setError(err.response?.data?.message || 'Failed to reject') }
  }

  const remove = async (id) => {
    setError('')
    try {
      await api.delete(`/api/screenings/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete screening')
    }
  }

  const startEdit = (s) => {
    setEdit(s._id)
    setForm({ submission: s.submission?._id || s.submission, date: s.date?.substring(0,10), time: s.time, venue: s.venue, seatsTotal: s.seatsTotal })
  }

  const saveEdit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.patch(`/api/screenings/${edit}`, { date: form.date, time: form.time, venue: form.venue, seatsTotal: Number(form.seatsTotal) }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setEdit(null)
      setForm({ submission:'', date:'', time:'', venue:'', seatsTotal:100 })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update screening')
    }
  }

  if (!user || user.role !== 'admin') return null

  return (
    <div className="container py-4">
      <h1>Admin Panel</h1>
      
      <div className="row mt-4">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header bg-white">
              <h5 className="mb-0 text-dark">Submissions Moderation</h5>
            </div>
            <div className="card-body">
              <ul className="nav nav-tabs mb-3">
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'pending' ? 'active' : ''}`}
                    onClick={() => setActiveTab('pending')}
                  >
                    Pending
                    {pendingSubs.length > 0 && (
                      <span className="badge bg-primary ms-2">{pendingSubs.length}</span>
                    )}
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'approved' ? 'active' : ''}`}
                    onClick={() => setActiveTab('approved')}
                  >
                    Approved
                    {approvedSubs.length > 0 && (
                      <span className="badge bg-success ms-2">{approvedSubs.length}</span>
                    )}
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'rejected' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rejected')}
                  >
                    Rejected
                    {rejectedSubs.length > 0 && (
                      <span className="badge bg-danger ms-2">{rejectedSubs.length}</span>
                    )}
                  </button>
                </li>
              </ul>
              
              <div className="tab-content">
                {activeTab === 'pending' && (
                  <div>
                    <h5 className="mb-3 text-dark">Pending Submissions</h5>
                    <PendingSubmissions onApprove={approve} onReject={reject} token={token} />
                  </div>
                )}
                
                {activeTab === 'approved' && (
                  <div>
                    <h5 className="mb-3 text-dark">Approved Submissions</h5>
                    <div className="list-group">
                      {approvedSubs.map(s => (
                        <div key={s._id} className="list-group-item list-group-item-action bg-white">
                          <div className="d-flex w-100 justify-content-between">
                            <h6 className="mb-1 text-dark">{s.title}</h6>
                            <small className="text-dark">{s.genre}</small>
                          </div>
                          <p className="mb-1 text-dark">Director: {s.director}</p>
                          <div className="text-dark">
                            Team: {s.submittedBy?.teamName || s.teamName || 'Unknown'} • 
                            Duration: {s.duration}min • 
                            Approved: {new Date(s.updatedAt).toLocaleDateString()}
                          </div>
                          {s.description && (
                            <div className="mt-2 p-2 bg-light rounded">
                              <p className="text-dark mb-0">{s.description}</p>
                            </div>
                          )}
                        </div>
                      ))}
                      {approvedSubs.length === 0 && <div className="alert alert-info">No approved submissions yet</div>}
                    </div>
                  </div>
                )}
                
                {activeTab === 'rejected' && (
                  <div>
                    <h5 className="mb-3 text-dark">Rejected Submissions</h5>
                    <div className="list-group">
                      {rejectedSubs.map(s => (
                      <div key={s._id} className="list-group-item list-group-item-action bg-white">
                        <div className="d-flex w-100 justify-content-between">
                          <h6 className="mb-1 text-dark">{s.title}</h6>
                          <small className="text-dark">{s.genre}</small>
                        </div>
                        <p className="mb-1 text-dark">Director: {s.director}</p>
                        <small className="text-dark">Team: {s.submittedBy?.teamName || s.teamName || 'Unknown'}</small>
                        {s.rejectionReason && (
                          <div className="mt-2 p-2 bg-light rounded">
                            <small className="text-danger">Rejection reason: {s.rejectionReason}</small>
                          </div>
                        )}
                      </div>
                    ))}
                    {rejectedSubs.length === 0 && <div className="alert alert-info">No rejected submissions yet</div>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header bg-white">
              <h5 className="mb-0 text-dark">Schedule Screening</h5>
            </div>
            <div className="card-body bg-white">
              <form onSubmit={edit ? saveEdit : create}>
                <div className="mb-3">
                  <label className="form-label text-dark">Select Submission</label>
                  <select 
                    className="form-select"
                    name="submission"
                    value={form.submission}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a submission...</option>
                    {approvedSubs.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.title} ({s.director})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label text-dark">Date</label>
                      <input 
                        type="date" 
                        className="form-control"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label text-dark">Time</label>
                      <input 
                        type="time" 
                        className="form-control"
                        name="time"
                        value={form.time}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-dark">Venue</label>
                  <input 
                    type="text" 
                    className="form-control"
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-dark">Total Seats</label>
                  <input 
                    type="number" 
                    className="form-control"
                    name="seatsTotal"
                    value={form.seatsTotal}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>
                
                {error && <div className="alert alert-danger">{error}</div>}
                
                <button type="submit" className="btn btn-primary">
                  {edit ? 'Update Screening' : 'Create Screening'}
                </button>
                {edit && (
                  <button 
                    type="button" 
                    className="btn btn-secondary ms-2"
                    onClick={() => {
                      setEdit(null)
                      setForm({ submission:'', date:'', time:'', venue:'', seatsTotal:100 })
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </div>
          </div>
          
          <div className="card">
            <div className="card-header bg-white">
              <h5 className="mb-0 text-dark">Scheduled Screenings</h5>
            </div>
            <div className="card-body bg-white">
              <div className="list-group">
                {screenings.map(s => (
                  <div key={s._id} className="list-group-item list-group-item-action bg-white">
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1 text-dark">{s.submission?.title || 'Unknown Movie'}</h6>
                      <div>
                        <button 
                          className="btn btn-sm btn-primary me-1"
                          onClick={() => startEdit(s)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => remove(s._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mb-1 text-dark">
                      {new Date(`${s.date}T${s.time}`).toLocaleString()} at {s.venue}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <div>
                        <span className="badge bg-primary me-2">
                          {s.seatsBooked || 0} / {s.seatsTotal} seats booked
                        </span>
                        <span className="badge bg-success">
                          {Math.round(((s.seatsBooked || 0) / s.seatsTotal) * 100)}% full
                        </span>
                      </div>
                      {s.submission?.director && (
                        <small className="text-dark">Director: {s.submission.director}</small>
                      )}
                    </div>
                  </div>
                ))}
                {screenings.length === 0 && <div className="alert alert-info">No screenings scheduled yet</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PendingSubmissions({ onApprove, onReject, token }) {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rejectingId, setRejectingId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  
  const loadPendingSubmissions = async () => {
    setLoading(true)
    try {
      const response = await api.get('/api/submissions', { 
        params: { status: 'pending' },
        headers: { Authorization: `Bearer ${token}` }
      })
      setList(response.data)
    } catch (err) {
      console.error('Failed to load pending submissions:', err)
      setError('Failed to load pending submissions. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  useEffect(() => {
    loadPendingSubmissions()
  }, [token])
  
  const handleReject = (id) => {
    onReject(id, rejectReason)
    setRejectingId(null)
    setRejectReason('')
  }
  
  if (loading) {
    return <div className="d-flex justify-content-center p-3"><div className="spinner-border text-primary" role="status"></div></div>
  }
  
  return (
    <div className="list-group mt-2">
      {error && <div className="alert alert-danger">{error}</div>}
      {list.map(s => (
        <div key={s._id} className="list-group-item list-group-item-action bg-white">
          <div className="d-flex justify-content-between align-items-start">
            <div className="flex-grow-1">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="mb-1 text-dark">{s.title}</h6>
                  <p className="mb-1 text-dark">Director: {s.director} • Genre: {s.genre}</p>
                  <div className="text-dark">
                    Team: {s.submittedBy?.teamName || s.teamName || 'Unknown'} • 
                    Duration: {s.duration}min • 
                    Submitted: {new Date(s.createdAt).toLocaleDateString()}
                  </div>
                  {s.description && (
                    <div className="mt-1">
                      <p className="text-dark">{s.description}</p>
                    </div>
                  )}
                </div>
                <div className="btn-group ms-2">
                  <button className="btn btn-sm btn-success" onClick={()=>onApprove(s._id)}>Approve</button>
                  <button className="btn btn-sm btn-danger" onClick={()=>setRejectingId(s._id)}>Reject</button>
                </div>
              </div>
            </div>
          </div>
          
          {rejectingId === s._id && (
            <div className="mt-2 p-2 border rounded bg-white">
              <label className="form-label text-dark">Rejection reason (optional):</label>
              <textarea 
                className="form-control form-control-sm" 
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Provide feedback to the team..."
                rows={2}
              />
              <div className="mt-2">
                <button className="btn btn-sm btn-danger me-2" onClick={()=>handleReject(s._id)}>Confirm Reject</button>
                <button className="btn btn-sm btn-secondary" onClick={()=>{setRejectingId(null); setRejectReason('')}}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      ))}
      {list.length === 0 && (
        <div className="alert alert-info">
          No pending submissions found. All submissions have been processed.
        </div>
      )}
      <div className="mt-3">
        <button className="btn btn-primary" onClick={loadPendingSubmissions}>
          Refresh Pending Submissions
        </button>
      </div>
    </div>
  )
}
