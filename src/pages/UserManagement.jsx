import { useState } from 'react'
import { MdSearch } from 'react-icons/md'
import './grave-management.css'
import './user-management.css'

const PAGE_SIZE = 8
const STATUSES = ['Active', 'Pending', 'Suspended']

export default function UserManagement() {
  // These stay empty until the backend API is connected.
  // Expected user shape: { id, full_name, email, status, last_active }
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    total: null,
    active: null,
    pending: null,
    suspended: null,
  })
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  // TODO: when the API is ready, fetch users whenever search, status
  // or page changes, then call setUsers, setTotalCount and setStats
  // with the response.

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

  const handleStatus = (e) => {
    setStatus(e.target.value)
    setPage(1)
  }

  const handleAdd = () => {
    // TODO: open the "Add user" form
  }

  const handleManage = (id) => {
    // TODO: open the manage view for this user
    console.log('Manage', id)
  }

  const show = (value) => (value === null ? '—' : value.toLocaleString())

  return (
    <>
      <h1 className="page-title">User Management</h1>

      <div className="stats-row user-stats">
        <div className="stat-card">
          <span>Total users</span>
          <strong className="stat-user-total">{show(stats.total)}</strong>
          <small>All portal accounts</small>
        </div>
        <div className="stat-card">
          <span>Active</span>
          <strong className="stat-user-active">{show(stats.active)}</strong>
          <small>Ready to access the portal</small>
        </div>
        <div className="stat-card">
          <span>Pending</span>
          <strong className="stat-user-pending">{show(stats.pending)}</strong>
          <small>Awaiting account activation</small>
        </div>
        <div className="stat-card">
          <span>Suspended</span>
          <strong className="stat-user-suspended">{show(stats.suspended)}</strong>
          <small>Access temporarily restricted</small>
        </div>
      </div>

      <section className="grave-panel">
        <div className="user-intro-row">
          <p className="user-intro">
            Manage accounts and access to the cemetery portal.
          </p>
          <button className="add-user-btn" onClick={handleAdd}>
            + Add user
          </button>
        </div>

        <div className="grave-toolbar">
          <div className="search-box">
            <MdSearch />
            <input
              type="text"
              placeholder="Search by name or email"
              value={search}
              onChange={handleSearch}
            />
          </div>

          <select
            className="section-filter"
            value={status}
            onChange={handleStatus}
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <span className="user-count">
            {totalCount.toLocaleString()} users
          </span>
        </div>

        <div className="table-wrap">
          <table className="grave-table user-table">
            <thead>
              <tr>
                <th>Name / email</th>
                <th>Status</th>
                <th>Last active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-row">
                    No users to show yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <span className="user-name">{u.full_name}</span>
                      <span className="user-email">{u.email}</span>
                    </td>
                    <td>
                      <span className={`badge ${u.status.toLowerCase()}`}>
                        {u.status}
                      </span>
                    </td>
                    <td>{u.last_active || 'Not yet signed in'}</td>
                    <td>
                      <button
                        className="manage-link"
                        onClick={() => handleManage(u.id)}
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
            Showing {first}–{last} of {totalCount.toLocaleString()} users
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