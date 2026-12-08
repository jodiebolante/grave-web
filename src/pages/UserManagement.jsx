import { useState, useEffect } from 'react'
import { MdSearch } from 'react-icons/md'
import { supabase } from '../lib/supabase'
import './grave-management.css'
import './user-management.css'

const PAGE_SIZE = 8
const STATUSES = ['Active', 'Pending', 'Suspended']

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    suspended: 0,
  })
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  // Manage modal state
  const [selectedUser, setSelectedUser] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [search, status, page])

  const fetchUsers = async () => {
    setLoading(true)

    try {
      // Fetch user statistics
      const { data: allUsers, error: statsError } = await supabase
        .from('user_management')
        .select('status')
        .eq('role', 'user')

      if (statsError) throw statsError

      setStats({
        total: allUsers.length,
        active: allUsers.filter((u) => u.status === 'active').length,
        pending: allUsers.filter((u) => u.status === 'pending').length,
        suspended: allUsers.filter((u) => u.status === 'suspended').length,
      })

      // Pagination
      const from = (page - 1) * PAGE_SIZE
      const to = from + PAGE_SIZE - 1

      // Fetch users and admin applicants
      let query = supabase
        .from('user_management')
        .select(
          'id, full_name, email, status, last_active, email_verified, is_admin_applicant',
          { count: 'exact' }
        )
        .eq('role', 'user')

      // Search by name or email
      if (search.trim()) {
        query = query.or(
          `full_name.ilike.%${search}%,email.ilike.%${search}%`
        )
      }

      // Filter by status
      if (status !== 'all') {
        query = query.eq('status', status.toLowerCase())
      }

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error

      setUsers(data || [])
      setTotalCount(count || 0)

    } catch (error) {
      console.error('Error fetching users:', error.message)
    } finally {
      setLoading(false)
    }
  }

  // Approve a verified admin applicant
  const handleApprove = async (user) => {
    if (
      !user.is_admin_applicant ||
      !user.email_verified ||
      user.status !== 'pending'
    ) {
      return
    }

    const confirmed = window.confirm(
      `Approve ${user.full_name || user.email} as an administrator?`
    )

    if (!confirmed) return

    try {
      const { data, error } = await supabase
        .from('user_management')
        .update({
          role: 'admin',
          status: 'active',
        })
        .eq('id', user.id)
        .eq('role', 'user')
        .eq('is_admin_applicant', true)
        .eq('email_verified', true)
        .eq('status', 'pending')
        .select('id')

      if (error) throw error

      if (!data || data.length === 0) {
        throw new Error(
          'No account was updated. Check the account status and permissions.'
        )
      }

      alert('Admin applicant approved successfully!')

      fetchUsers()

    } catch (error) {
      console.error('Error approving admin applicant:', error.message)
      alert('Failed to approve admin applicant. ' + error.message)
    }
  }

  // Open the manage modal for a user
  const handleManage = (user) => {
    setSelectedUser(user)
  }

  // Change a user's status (activate / suspend / reactivate)
  const updateStatus = async (newStatus) => {
    if (!selectedUser) return

    setSaving(true)

    try {
      const { data, error } = await supabase
        .from('user_management')
        .update({ status: newStatus })
        .eq('id', selectedUser.id)
        .select('id')

      if (error) throw error

      if (!data || data.length === 0) {
        throw new Error(
          'No account was updated. Check the RLS policies.'
        )
      }

      setSelectedUser(null)
      fetchUsers()

    } catch (error) {
      console.error('Error updating user:', error.message)
      alert('Failed to update user. ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  // Delete a user row from user_management
  const handleDelete = async () => {
    if (!selectedUser) return

    const confirmed = window.confirm(
      `Delete ${selectedUser.full_name || selectedUser.email}? This cannot be undone.`
    )

    if (!confirmed) return

    setSaving(true)

    try {
      const { data, error } = await supabase
        .from('user_management')
        .delete()
        .eq('id', selectedUser.id)
        .select('id')

      if (error) throw error

      if (!data || data.length === 0) {
        throw new Error(
          'No account was deleted. Check the RLS policies.'
        )
      }

      setSelectedUser(null)
      fetchUsers()

    } catch (error) {
      console.error('Error deleting user:', error.message)
      alert('Failed to delete user. ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const first = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const last = Math.min(page * PAGE_SIZE, totalCount)

  // Show up to 3 page numbers around the current page
  const windowStart = Math.max(1, Math.min(page - 1, totalPages - 2))
  const pageNumbers = []

  for (
    let i = windowStart;
    i <= Math.min(totalPages, windowStart + 2);
    i++
  ) {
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

  const show = (value) =>
    value === null ? '—' : value.toLocaleString()

  return (
    <>
      <h1 className="page-title">User Management</h1>

      <div className="stats-row user-stats">
        <div className="stat-card">
          <span>Total users</span>
          <strong className="stat-user-total">
            {show(stats.total)}
          </strong>
          <small>All portal accounts</small>
        </div>

        <div className="stat-card">
          <span>Active</span>
          <strong className="stat-user-active">
            {show(stats.active)}
          </strong>
          <small>Ready to access the portal</small>
        </div>

        <div className="stat-card">
          <span>Pending</span>
          <strong className="stat-user-pending">
            {show(stats.pending)}
          </strong>
          <small>Awaiting account activation</small>
        </div>

        <div className="stat-card">
          <span>Suspended</span>
          <strong className="stat-user-suspended">
            {show(stats.suspended)}
          </strong>
          <small>Access temporarily restricted</small>
        </div>
      </div>

      <section className="grave-panel">
        <div className="user-intro-row">
          <p className="user-intro">
            Manage accounts and access to the cemetery portal.
          </p>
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
                <th>Account Type</th>
                <th>Status</th>
                <th>Email Verification</th>
                <th>Last active</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="empty-row">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <span className="user-name">
                        {u.full_name || 'No name provided'}
                      </span>

                      <span className="user-email">
                        {u.email}
                      </span>
                    </td>

                    <td>
                      {u.is_admin_applicant
                        ? 'Admin applicant'
                        : 'Visitor'}
                    </td>

                    <td>
                      <span className={`badge ${u.status.toLowerCase()}`}>
                        {u.status}
                      </span>
                    </td>

                    <td>
                      {u.email_verified
                        ? 'Verified'
                        : 'Not verified'}
                    </td>

                    <td>
                      {u.last_active || 'Not yet signed in'}
                    </td>

                    <td>
                      {u.is_admin_applicant &&
                      u.status === 'pending' &&
                      u.email_verified ? (
                        <button
                          className="manage-link"
                          onClick={() => handleApprove(u)}
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          className="manage-link"
                          onClick={() => handleManage(u)}
                        >
                          Manage
                        </button>
                      )}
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

      {selectedUser && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Manage account</h2>

            <p className="modal-name">
              {selectedUser.full_name || 'No name provided'}
            </p>
            <p className="modal-email">{selectedUser.email}</p>

            <p>
              Current status:{' '}
              <span className={`badge ${selectedUser.status.toLowerCase()}`}>
                {selectedUser.status}
              </span>
            </p>

            <div className="modal-actions">
              {selectedUser.status === 'pending' && (
                <button
                  disabled={saving}
                  onClick={() => updateStatus('active')}
                >
                  Activate account
                </button>
              )}

              {selectedUser.status === 'active' && (
                <button
                  disabled={saving}
                  onClick={() => updateStatus('suspended')}
                >
                  Suspend account
                </button>
              )}

              {selectedUser.status === 'suspended' && (
                <button
                  disabled={saving}
                  onClick={() => updateStatus('active')}
                >
                  Reactivate account
                </button>
              )}

              <button
                className="danger"
                disabled={saving}
                onClick={handleDelete}
              >
                Delete account
              </button>

              <button
                className="cancel"
                onClick={() => setSelectedUser(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
