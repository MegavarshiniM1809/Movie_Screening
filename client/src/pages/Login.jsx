import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', role: 'user', adminInvite: '', teamInvite: '', teamName: '', contactInfo: '' })
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login'
      const payload = isRegister
        ? { 
            email: form.email, 
            password: form.password,
            role: form.role,
            adminInvite: form.role === 'admin' ? form.adminInvite : undefined,
            teamName: form.role === 'movie_team' ? form.teamName : undefined,
            contactInfo: form.role === 'movie_team' ? form.contactInfo : undefined
          }
        : { email: form.email, password: form.password }
      console.log('Sending request to:', endpoint, 'with payload:', payload)
      const res = await api.post(endpoint, payload)
      console.log('Response:', res.data)
      login(res.data.token, res.data.user)
      if (res.data.user.role === 'admin') {
        navigate('/admin')
      } else if (res.data.user.role === 'movie_team') {
        navigate('/dashboard')
      } else {
        navigate('/')
      }
    } catch (err) {
      console.error('Auth error:', err)
      console.error('Error response:', err.response)
      let message = 'Authentication failed'
      if (err.response?.data?.message) {
        message = err.response.data.message
      } else if (err.response?.data?.errors?.[0]?.msg) {
        message = err.response.data.errors[0].msg
      } else if (err.message === 'Network Error') {
        message = 'Cannot connect to server. Make sure the backend is running on http://localhost:5000'
      } else if (!err.response) {
        message = 'Network error - check if server is running'
      }
      setError(message)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <h2>{isRegister ? 'Register' : 'Login'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
            />
            {isRegister && <small className="form-text text-muted">Minimum 6 characters</small>}
          </div>
          {isRegister && (
            <>
              <div className="mb-3">
                <label className="form-label">Role</label>
                <select 
                  className="form-select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  required
                >
                  <option value="user">Regular User</option>
                  <option value="movie_team">Movie Team</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              
              {form.role === 'admin' && (
                <div className="mb-3">
                  <label className="form-label">Admin invite code</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.adminInvite}
                    onChange={(e) => setForm({ ...form, adminInvite: e.target.value })}
                    placeholder="Enter admin code"
                    required
                  />
                </div>
              )}
              
              {form.role === 'movie_team' && (
                <>
                  <div className="mb-3">
                    <label className="form-label">Team Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.teamName}
                      onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                      placeholder="Your movie team name"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Contact Info (optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.contactInfo}
                      onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
                      placeholder="Phone, social media, etc."
                    />
                  </div>
                </>
              )}
            </>
          )}
          {error && <div className="alert alert-danger">{error}</div>}
          <button type="submit" className="btn btn-primary w-100 mb-2">
            {isRegister ? 'Register' : 'Login'}
          </button>
          <button
            type="button"
            className="btn btn-link w-100"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
            }}
          >
            {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
          </button>
        </form>
      </div>
    </div>
  )
}
