import { useState, useEffect } from 'react'
import { MdSearch } from 'react-icons/md'
import { supabase } from '../lib/supabase'
import './grave-management.css'
import './feedback-management.css'

export default function FeedbackManagement() {
  const [feedback, setFeedback] = useState([])
  const [stats, setStats] = useState({ total: null, average: null })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)


  useEffect(() => {
    fetchFeedback()
  }, [])

  const fetchFeedback = async () => {
    const { data, error } = await supabase
    .from('feedback_management')
    .select('*')
    .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching feedback:', error.message)
      return
    }
    setFeedback(data)

    const total = data.length
    const rated = data.filter((f) => f.rating != null)
    const average = 
      rated.length > 0
        ? rated.reduce((sum, f) => sum + f.rating, 0) / rated.length : null
    setStats({ total, average})
    setLoading(false)
  }

  const filteredFeedback = feedback.filter((f) => {
    const q = search.toLowerCase()
    return (
      f.name?.toLowerCase().includes(q) ||
      f.email?.toLowerCase().includes(q)
    )
  })

  const formatDate = (value) => value
    ? new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
    : '—'

  const handleOpen = (id) => {
    const item = feedback.find((f) => f.id === id)
    setSelected(item || null)
  }

  const handleClose = () => setSelected(null)

  const showTotal = (value) => (value === null ? '—' : value.toLocaleString())
  const showAverage = (value) =>
    value === null ? '—' : Number(value).toFixed(1)

  return (
    <>
      <h1 className="page-title">Feedback Management</h1>

      <div className="stats-row">
        <div className="stat-card">
          <span>Total Feedback</span>
          <strong className="stat-total">{showTotal(stats.total)}</strong>
        </div>
        <div className="stat-card">
          <span>Average Rating</span>
          <strong className="stat-available">{showAverage(stats.average)}</strong>
        </div>
      </div>

      <section className="grave-panel">
        <div className="grave-toolbar">
          <div className="search-box feedback-search">
            <MdSearch />
            <input
              type="text"
              placeholder="Search by name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table className="grave-table">
            <thead>
              <tr>
                <th className="fb-left">From</th>
                <th className="fb-left">Message</th>
                <th>Rating</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredFeedback.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-row">
                    {loading ? 'Loading...' : 'No feedback to show yet.'}
                  </td>
                </tr>
              ) : (
                filteredFeedback.map((f) => (
                  <tr key={f.id}>
                    <td className="fb-left">
                      <span className="fb-name">{f.name}</span>
                      <span className="fb-email">{f.email}</span>
                    </td>
                    <td className="fb-left">
                      <div className="fb-message-text">{f.message}</div>
                    </td>
                    <td className="fb-rating">{f.rating}</td>
                    <td className="fb-date">{formatDate(f.created_at)}</td>
                    <td>
                      <button
                        className="manage-link"
                        onClick={() => handleOpen(f.id)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="fb-modal-overlay" onClick={handleClose}>
          <div className="fb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fb-modal-header">
              <h2>Feedback Details</h2>
              <button className="fb-modal-close" onClick={handleClose}>
                ×
              </button>
            </div>

            <div className="fb-modal-body">
              <p><strong>From:</strong> {selected.name}</p>
              <p><strong>Email:</strong> {selected.email}</p>
              <p><strong>Rating:</strong> {selected.rating} / 5</p>
              <p><strong>Date:</strong> {formatDate(selected.created_at)}</p>

              <div className="fb-modal-message">
                <strong>Message</strong>
                <p>{selected.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  )
}