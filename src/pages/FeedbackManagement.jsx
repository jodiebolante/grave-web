import { useState } from 'react'
import { MdSearch } from 'react-icons/md'
import './grave-management.css'
import './feedback-management.css'

export default function FeedbackManagement() {
  // These stay empty until the backend API is connected.
  // Expected feedback shape:
  // { id, name, email, message, rating, date_submitted }
  const [feedback, setFeedback] = useState([])
  const [stats, setStats] = useState({ total: null, average: null })
  const [search, setSearch] = useState('')

  // TODO: when the API is ready, fetch feedback (and re-fetch when
  // `search` changes), then call setFeedback and setStats with the response.

  const handleOpen = (id) => {
    // TODO: open the full feedback message
    console.log('Open', id)
  }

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
              {feedback.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-row">
                    No feedback to show yet.
                  </td>
                </tr>
              ) : (
                feedback.map((f) => (
                  <tr key={f.id}>
                    <td className="fb-left">
                      <span className="fb-name">{f.name}</span>
                      <span className="fb-email">{f.email}</span>
                    </td>
                    <td className="fb-left">
                      <div className="fb-message-text">{f.message}</div>
                    </td>
                    <td className="fb-rating">{f.rating}</td>
                    <td className="fb-date">{f.date_submitted}</td>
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
    </>
  )
}