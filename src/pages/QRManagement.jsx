import { useState } from 'react'
import { MdSearch } from 'react-icons/md'
import './grave-management.css'
import './qr-management.css'

export default function QRManagement() {
  // These stay empty until the backend API is connected.
  // Expected QR code shape: { qr_id, linked_plot, link, status }
  const [qrCodes, setQrCodes] = useState([])
  const [stats, setStats] = useState({ total: null, active: null, inactive: null })
  const [search, setSearch] = useState('')

  // TODO: when the API is ready, fetch QR codes (and re-fetch when
  // `search` changes), then call setQrCodes and setStats with the response.

  const handleAdd = () => {
    // TODO: open the "Add QR code" form
  }

  const handleManage = (qrId) => {
    // TODO: open the manage view for this QR code
    console.log('Manage', qrId)
  }

  const show = (value) => (value === null ? '—' : value.toLocaleString())

  return (
    <>
      <h1 className="page-title">QR Management</h1>

      <div className="stats-row">
        <div className="stat-card">
          <span>Total QR codes</span>
          <strong className="stat-total">{show(stats.total)}</strong>
        </div>
        <div className="stat-card">
          <span>Active</span>
          <strong className="stat-active">{show(stats.active)}</strong>
        </div>
        <div className="stat-card">
          <span>Inactive</span>
          <strong className="stat-inactive">{show(stats.inactive)}</strong>
        </div>
      </div>

      <section className="grave-panel">
        <div className="grave-toolbar">
          <div className="search-box">
            <MdSearch />
            <input
              type="text"
              placeholder="Search by QR ID or plot number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button className="add-btn" onClick={handleAdd}>
            Add QR code
          </button>
        </div>

        <div className="table-wrap">
          <table className="grave-table">
            <thead>
              <tr>
                <th>QR ID</th>
                <th>Linked Plot</th>
                <th className="qr-link-head">Link</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {qrCodes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-row">
                    No QR codes to show yet.
                  </td>
                </tr>
              ) : (
                qrCodes.map((q) => (
                  <tr key={q.qr_id}>
                    <td className="qr-id">{q.qr_id}</td>
                    <td>{q.linked_plot}</td>
                    <td className="qr-link">{q.link}</td>
                    <td>
                      <span className={`badge ${q.status.toLowerCase()}`}>
                        {q.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="manage-link"
                        onClick={() => handleManage(q.qr_id)}
                      >
                        Manage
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