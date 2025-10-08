import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api'

export default function Schedule() {
  const [items, setItems] = useState([])
  const [q, setQ] = useState({ genre:'', title:'', from:'', to:'' })
  const [loading, setLoading] = useState(false)
  const [bookingForm, setBookingForm] = useState({ screeningId: null, userName: '', userEmail: '', seatsCount: 1 })
  const [bookingStatus, setBookingStatus] = useState('')

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/screenings', { params: q })
      setItems(res.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const resetFilters = () => setQ({ genre:'', title:'', from:'', to:'' })

  return (
    <div>
      <h2>Upcoming Screenings</h2>
      <div className="row g-2 align-items-end mb-3">
        <div className="col-md-3">
          <label className="form-label">Genre</label>
          <input className="form-control" value={q.genre} onChange={e=>setQ({...q, genre:e.target.value})} />
        </div>
        <div className="col-md-3">
          <label className="form-label">Title</label>
          <input className="form-control" value={q.title} onChange={e=>setQ({...q, title:e.target.value})} />
        </div>
        <div className="col-md-2">
          <label className="form-label">From</label>
          <input type="date" className="form-control" value={q.from} onChange={e=>setQ({...q, from:e.target.value})} />
        </div>
        <div className="col-md-2">
          <label className="form-label">To</label>
          <input type="date" className="form-control" value={q.to} onChange={e=>setQ({...q, to:e.target.value})} />
        </div>
        <div className="col-md-2 d-flex gap-2">
          <button className="btn btn-secondary w-100" onClick={fetchData}>Filter</button>
          <button className="btn btn-outline-secondary" onClick={resetFilters} title="Reset">Reset</button>
        </div>
      </div>
      {loading ? <div>Loading...</div> : (
        <div className="screenings-grid">
          {items.map(s => {
            const available = s.seatsTotal - s.seatsBooked
            const isPast = new Date(s.date) < new Date(new Date().toDateString())
            const disabled = isPast || available <= 0
            const availabilityPercentage = (available / s.seatsTotal) * 100
            
            return (
              <div key={s._id} className={`screening-card ${disabled ? 'disabled' : ''}`}>
                <div className="screening-header">
                  <h4 className="movie-title">{s.submission?.title}</h4>
                  <span className="genre-badge">{s.submission?.genre}</span>
                </div>
                
                <div className="screening-details">
                  <div className="date-time">
                    <span className="date">📅 {new Date(s.date).toLocaleDateString()}</span>
                    <span className="time">🕐 {s.time}</span>
                  </div>
                  <div className="venue">📍 {s.venue}</div>
                </div>

                <div className="seat-availability">
                  <div className="availability-header">
                    <span className="availability-label">Seat Availability</span>
                    <span className={`availability-count ${availabilityPercentage > 50 ? 'high' : availabilityPercentage > 20 ? 'medium' : 'low'}`}>
                      {available} / {s.seatsTotal} available
                    </span>
                  </div>
                  <div className="availability-bar">
                    <div 
                      className={`availability-fill ${availabilityPercentage > 50 ? 'high' : availabilityPercentage > 20 ? 'medium' : 'low'}`}
                      style={{ width: `${availabilityPercentage}%` }}
                    ></div>
                  </div>
                  {isPast && <div className="past-indicator">⏰ Past Event</div>}
                  {available <= 0 && !isPast && <div className="full-indicator">🚫 Fully Booked</div>}
                </div>

                <div className="screening-actions">
                  <button 
                    className={`btn ${disabled ? 'btn-secondary' : 'btn-primary'} btn-lg`}
                    disabled={disabled} 
                    onClick={() => setBookingForm({ screeningId: s._id, userName: '', userEmail: '', seatsCount: 1 })}
                  >
                    {isPast ? '⏰ Past Event' : available <= 0 ? '🚫 Fully Booked' : '🎫 Book Seats'}
                  </button>
                </div>
              </div>
            )
          })}
          {items.length === 0 && (
            <div className="empty-state">
              <h3>🎬 No screenings found</h3>
              <p>Try adjusting your filters or check back later for new screenings.</p>
            </div>
          )}
        </div>
      )}

      {bookingForm.screeningId && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setBookingForm({ screeningId: null, userName: '', userEmail: '', seatsCount: 1 })}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Book Seats</h5>
                <button className="btn-close" onClick={() => setBookingForm({ screeningId: null, userName: '', userEmail: '', seatsCount: 1 })} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input className="form-control" value={bookingForm.userName} onChange={e => setBookingForm({ ...bookingForm, userName: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={bookingForm.userEmail} onChange={e => setBookingForm({ ...bookingForm, userEmail: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Seats</label>
                  <input type="number" min="1" className="form-control" value={bookingForm.seatsCount} onChange={e => setBookingForm({ ...bookingForm, seatsCount: Number(e.target.value) })} required />
                </div>
                {bookingStatus && <div className="alert alert-info">{bookingStatus}</div>}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setBookingForm({ screeningId: null, userName: '', userEmail: '', seatsCount: 1 })}>Cancel</button>
                <button className="btn btn-primary" onClick={async () => {
                  setBookingStatus('Booking...')
                  try {
                    await api.post('/api/bookings', { screening: bookingForm.screeningId, userName: bookingForm.userName, userEmail: bookingForm.userEmail, seatsCount: bookingForm.seatsCount })
                    setBookingStatus('Booked!')
                    await fetchData()
                    setTimeout(() => setBookingForm({ screeningId: null, userName: '', userEmail: '', seatsCount: 1 }), 1500)
                  } catch (err) {
                    setBookingStatus(err.response?.data?.message || 'Booking failed')
                  }
                }}>Confirm</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
