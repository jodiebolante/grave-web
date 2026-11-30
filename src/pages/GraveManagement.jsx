import { useState, useEffect } from 'react'
import { MdSearch } from 'react-icons/md'
import { supabase } from '../lib/supabase'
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

  const [showAddForm, setShowAddForm] = useState(false)
  const [editGrave, setEditGrave] = useState(null)

  const[newGrave, setNewGrave] = useState({
    plot_no: '',
    section: '',
    occupant: '',
    status: 'available',
    latitude: '',
    longitude: '',
  })

  useEffect(() =>{
    fetchGraves()
  }, [])

  const fetchGraves = async () => {
    const { data, error } = await supabase
    .from('grave_management')
    .select('*')
    .order('plot_no', { ascending: true })

    if (error) {
      console.error('Error fetching graves:', error.message)
      return
    }

  setGraves(data)
  setTotalCount(data.length)

  setStats({
    total: data.length,
    available: data.filter((g) => g.status === 'available').length,
    occupied: data.filter((g) => g.status === 'occupied').length,
  })
}

  const filteredGraves = graves.filter((g) => {
    const searchValue = search.toLowerCase()

    const matchesSearch =
      g.plot_no?.toLowerCase().includes(searchValue) ||
      g.section?.toLowerCase().includes(searchValue) ||
      g.occupant?.toLowerCase().includes(searchValue)

    const matchesSection = section === 'all' || g.section === section

    return matchesSearch && matchesSection
  })

  const paginatedGraves = filteredGraves.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  )

  const sections = [...new Set(graves.map((g) => g.section))]
  const totalPages = Math.max(1, Math.ceil(filteredGraves.length / PAGE_SIZE))
  const first = filteredGraves.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const last = Math.min(page * PAGE_SIZE, filteredGraves.length)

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
    setNewGrave({
        plot_no: '',
        section: '',
        occupant: '',
        status: 'available',
        latitude: '',
        longitude: '',
    })
    setShowAddForm(true)
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()

    const { error } = await supabase
      .from('grave_management')
      .insert([
        {
          plot_no: newGrave.plot_no.trim(),
          section: newGrave.section.trim(),
          occupant: newGrave.occupant.trim() || null,
          status: newGrave.status,
          latitude: newGrave.latitude === '' ? null : Number(newGrave.latitude),
          longitude: newGrave.longitude === '' ? null : Number(newGrave.longitude),
        },
      ])

      if (error){
        console.error('Error adding grave plot:', error.message)
        alert(error.message)
        return
      }

      setShowAddForm(false)
      fetchGraves()
  }

  const handleManage = (plotNo) => {
    const found = graves.find((g) => g.plot_no === plotNo)

    setEditGrave({
      id: found.id,
      plot_no: found.plot_no,
      section: found.section || '',
      occupant: found.occupant || '',
      status: found.status,
      latitude: found.latitude ?? '',
      longitude: found.longitude ?? '',
    })
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()

    const { error } = await supabase
      .from('grave_management')
      .update({
        plot_no: editGrave.plot_no.trim(),
        section: editGrave.section.trim(),
        occupant: editGrave.occupant.trim() || null,
        status: editGrave.status,
        latitude: editGrave.latitude === '' ? null : Number(editGrave.latitude),
        longitude: editGrave.longitude === '' ? null : Number(editGrave.longitude),
      })
      .eq('id', editGrave.id)

    if (error) {
      console.error('Error updating grave plot:', error.message)
      alert(error.message)
      return
    }

    setEditGrave(null)
    fetchGraves()
  }

  const handleDelete = async () => {
    const sure = window.confirm(
      'Delete plot ' + editGrave.plot_no + '? Its QR code (if it has one) will be deleted too. This cannot be undone.'
    )

    if (!sure) return

    const { error } = await supabase
      .from('grave_management')
      .delete()
      .eq('id', editGrave.id)

    if (error) {
      console.error('Error deleting grave plot:', error.message)
      alert(error.message)
      return
    }

    setEditGrave(null)
    fetchGraves()
  }

  const handleStatusChange = async (plotNo, newStatus) => {
    const { error } = await supabase
      .from('grave_management')
      .update({ status: newStatus })
      .eq('plot_no', plotNo)

      if(error){
        console.error('Error updating grave status:', error.message)
        return
      }

      fetchGraves()
  }

  const show = (value) => (value === null ? '—' : value.toLocaleString())

  return (
    <>
      <h1 className="page-title">Grave Management</h1>

      {showAddForm  &&(
        <div className="grave-form-overlay">
          <form className="grave-form" onSubmit={handleAddSubmit}>
            <h2>Add Grave Plot</h2>

            <label>Plot Number</label>
            <input 
              type="text"
              value={newGrave.plot_no}
              onChange={(e) =>
               setNewGrave({ ...newGrave, plot_no: e.target.value}) 
              }
              required />

            <label>Occupant</label>
            <input
              type="text"
              value={newGrave.occupant}
              onChange={(e) =>
                setNewGrave({ ...newGrave, occupant: e.target.value })
              } />

            <label>Section</label>
            <input
              type="text"
              value={newGrave.section}
              onChange={(e) =>
                setNewGrave({ ...newGrave, section: e.target.value })
                }
                required />

             <label>Status</label>

            <select
              className={`status-input ${newGrave.status.toLowerCase()}`}
              value={newGrave.status}
              onChange={(e) =>
                setNewGrave({ ...newGrave, status: e.target.value })
              }
            >
              <option value="available">Available</option>
              <option value="occupied">Osccupied</option>
            </select>

              <label>Latitude</label>
              <input
                  type="number"
                  step="any"
                  value={newGrave.latitude}
                  onChange={(e) =>
                    setNewGrave({ ...newGrave, latitude: e.target.value })
                  }/>

              <label>Longitude</label>
              <input
                type="number"
                step="any"
                value={newGrave.longitude}
                onChange={(e) =>
                  setNewGrave({ ...newGrave, longitude: e.target.value })
                }/>

                <div className="form-actions">
                <button type="button" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>

                <button type="submit">
                  Save Grave Plot
                </button>
              </div>
          </form>
        </div>
      )}

            {editGrave && (
            <div className="grave-form-overlay">
            <form className="grave-form" onSubmit={handleEditSubmit}>
            <h2>Manage Grave Plot</h2>

            <label>Plot Number</label>
            <input
              type="text"
              value={editGrave.plot_no}
              onChange={(e) =>
                setEditGrave({ ...editGrave, plot_no: e.target.value })
              }
              required />

            <label>Section</label>
            <input
              type="text"
              value={editGrave.section}
              onChange={(e) =>
                setEditGrave({ ...editGrave, section: e.target.value })
              }
              required />

            <label>Occupant</label>
            <input
              type="text"
              value={editGrave.occupant}
              onChange={(e) =>
                setEditGrave({ ...editGrave, occupant: e.target.value })
              } />

            <label>Latitude</label>
            <input
              type="number"
              step="any"
              value={editGrave.latitude}
              onChange={(e) =>
                setEditGrave({ ...editGrave, latitude: e.target.value })
              } />

            <label>Longitude</label>
            <input
              type="number"
              step="any"
              value={editGrave.longitude}
              onChange={(e) =>
                setEditGrave({ ...editGrave, longitude: e.target.value })
              } />

            <div className="form-actions">
              <button type="button" onClick={handleDelete}>
                Delete
              </button>

              <button type="button" onClick={() => setEditGrave(null)}>
                Cancel
              </button>

              <button type="submit">Save Changes</button>
            </div>
          </form>
        </div>
      )}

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
              {filteredGraves.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No grave plots to show yet.
                  </td>
                </tr>
              ) : (
                paginatedGraves.map((g) => (
                  <tr key={g.plot_no}>
                    <td className="plot-no">{g.plot_no}</td>
                    <td>{g.section}</td>
                    <td>
                      <span className="occupant">{g.occupant || 'None'}</span>
                    </td>
                    <td>
                      <span className={`badge ${g.status.toLowerCase()}`}>
                        {g.status.charAt(0).toUpperCase() + g.status.slice(1)}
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
                        <option value="available">Available</option>
                        <option value="occupied">Occupied</option>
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
            Showing {first}–{last} of {filteredGraves.length.toLocaleString()} plots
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
