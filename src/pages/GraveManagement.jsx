import { useState } from 'react'
import { MdSearch } from 'react-icons/md'
import './grave-management.css'

const PAGE_SIZE = 8

export default function GraveManagement() {
  // These stay empty until the backend API is connected.
  // Expected grave shape: { plot_no, section, occupant, status }
  const [graves, setGraves] = useState([])
  const [stats, setStats] = useState({ total: null, available: null, occupied: null })
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [section, setSection] = useState('all')
  const [page, setPage] = useState(1)

  // TODO: when the API is ready, fetch graves whenever
  // search, section or page changes, then call setGraves,
  // setTotalCount and setStats with the response.

  const sections = [...new Set(graves.map((g) => g.section))]
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const first = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const last = Math.min(page * PAGE_SIZE, totalCount)

  // Show up to 3 page numbers around the current page
  const windowStart = Math.max(1, Math.min(page - 1, totalPages - 2))
  const pageNumbers = []
  for (let i = windowStart; i <= Math.min(totalPages, windowStart + 2); i++) {
    pageNumbers.push(i)
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const handleSection = (e) => {
    setSection(e.target.value)
    setPage(1)
  }

  const handleAdd = () => {
    // TODO: open the "Add grave plot" form
  }

  const handleManage = (plotNo) => {
    // TODO: open the manage view for this plot
    console.log('Manage', plotNo)
  }

  const handleStatusChange = (plotNo, newStatus) => {
    // TODO: send the new status to the API
    console.log('Change status', plotNo, newStatus)
  }

  const show = (value) => (value === null ? '—' : value.toLocaleString())

  return (
    <>
      <h1 className="page-title">Grave Management</h1>

      <div className="stats-row">
        <div className="stat-card">
          <span>Total Graves</span>
          <strong className="stat-total">{show(stats.total)}</strong>
        </div>
        <div className="stat-card">
          <span>Available</span>
          <strong className="stat-available">{show(stats.available)}</strong>
        </div>
        <div className="stat-card">
          <span>Occupied</span>
          <strong className="stat-occupied">{show(stats.occupied)}</strong>
        </div>
      </div>

      <section className="grave-panel">
        <div className="grave-toolbar">
          <div className="search-box">
            <MdSearch />
            <input
              type="text"
              placeholder="Search by plot number, section, or name"
              value={search}
              onChange={handleSearch}
            />
          </div>

          <select
            className="section-filter"
            value={section}
            onChange={handleSection}
          >
            <option value="all">All sections</option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button className="add-btn" onClick={handleAdd}>
            Add grave plot
          </button>
        </div>

        <div className="table-wrap">
          <table className="grave-table">
            <thead>
              <tr>
                <th>Plot No.</th>
                <th>Section</th>
                <th>Occupant</th>
                <th>Status</th>
                <th>Change Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {graves.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No grave plots to show yet.
                  </td>
                </tr>
              ) : (
                graves.map((g) => (
                  <tr key={g.plot_no}>
                    <td className="plot-no">{g.plot_no}</td>
                    <td>{g.section}</td>
                    <td>
                      <span className="occupant">{g.occupant || 'None'}</span>
                    </td>
                    <td>
                      <span className={`badge ${g.status.toLowerCase()}`}>
                        {g.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={g.status}
                        onChange={(e) =>
                          handleStatusChange(g.plot_no, e.target.value)
                        }
                      >
                        <option value="Available">Available</option>
                        <option value="Occupied">Occupied</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="manage-link"
                        onClick={() => handleManage(g.plot_no)}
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

        <div className="grave-footer">
          <span>
            Showing {first}–{last} of {totalCount.toLocaleString()} plots
          </span>

          <div className="pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            {pageNumbers.map((n) => (
              <button
                key={n}
                className={n === page ? 'page-num active' : 'page-num'}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  )
}