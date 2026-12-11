import { useState, useEffect } from 'react'
import { MdSearch } from 'react-icons/md'
import { supabase } from '../lib/supabase'
import './grave-management.css'

const PAGE_SIZE = 8

const EMPTY_GRAVE = {
  plot_no: '',
  section: '',
  occupant: '',
  birth_date: '',
  death_date: '',
  burial_date: '',
  epitaph: '',
  status: 'available',
  latitude: '',
  longitude: '',
}

// Shows a date like "Jan 5, 2020" (or a dash if empty)
const formatDate = (value) => {
  if (!value) return '—'
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function GraveManagement() {
  const [graves, setGraves] = useState([])
  const [stats, setStats] = useState({ total: null, available: null, occupied: null })

  const [search, setSearch] = useState('')
  const [section, setSection] = useState('all')
  const [page, setPage] = useState(1)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newGrave, setNewGrave] = useState(EMPTY_GRAVE)
  const [managedGrave, setManagedGrave] = useState(null)

  useEffect(() => {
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
    setStats({
      total: data.length,
      available: data.filter((g) => g.status === 'available').length,
      occupied: data.filter((g) => g.status === 'occupied').length,
    })
  }

  // Creates a QR code for a plot, unless it already has one
  const createQRForPlot = async (plotId) => {
    const { data: existing, error: findError } = await supabase
      .from('qr_management')
      .select('id')
      .eq('linked_plot', plotId)
      .limit(1)

    if (findError) {
      console.error('Error checking QR code:', findError.message)
      alert(findError.message)
      return
    }

    if (existing.length > 0) return

    const qrId = 'QR-' + String(plotId).padStart(4, '0')

    const { error } = await supabase.from('qr_management').insert([
      {
        qr_id: qrId,
        linked_plot: plotId,
        link: 'grave://qr/' + qrId,
        status: 'active',
      },
    ])

    if (error) {
      console.error('Error creating QR code:', error.message)
      alert(error.message)
    }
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

  const sections = [...new Set(graves.map((g) => g.section).filter(Boolean))]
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
    setNewGrave(EMPTY_GRAVE)
    setShowAddForm(true)
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()

    const { data, error } = await supabase
      .from('grave_management')
      .insert([
        {
          plot_no: newGrave.plot_no.trim(),
          section: newGrave.section.trim(),
          occupant: newGrave.occupant.trim() || null,
          birth_date: newGrave.birth_date || null,
          death_date: newGrave.death_date || null,
          burial_date: newGrave.burial_date || null,
          epitaph: newGrave.epitaph.trim() || null,
          status: newGrave.status,
          latitude: newGrave.latitude === '' ? null : Number(newGrave.latitude),
          longitude: newGrave.longitude === '' ? null : Number(newGrave.longitude),
        },
      ])
      .select('id, status')
      .single()

    if (error) {
      console.error('Error adding grave plot:', error.message)
      alert(error.message)
      return
    }

    if (data.status === 'occupied') await createQRForPlot(data.id)

    setShowAddForm(false)
    fetchGraves()
  }

  const handleManage = (plotNo) => {
    const grave = graves.find((g) => g.plot_no === plotNo)
    if (!grave) return
    setManagedGrave({
      ...grave,
      occupant: grave.occupant ?? '',
      birth_date: grave.birth_date ?? '',
      death_date: grave.death_date ?? '',
      burial_date: grave.burial_date ?? '',
      epitaph: grave.epitaph ?? '',
      latitude: grave.latitude ?? '',
      longitude: grave.longitude ?? '',
    })
  }

  const setManagedField = (field) => (e) =>
    setManagedGrave({ ...managedGrave, [field]: e.target.value })

  const handleManageSubmit = async (e) => {
    e.preventDefault()

    const { error } = await supabase
      .from('grave_management')
      .update({
        section: managedGrave.section.trim(),
        occupant: managedGrave.occupant.trim() || null,
        birth_date: managedGrave.birth_date || null,
        death_date: managedGrave.death_date || null,
        burial_date: managedGrave.burial_date || null,
        epitaph: managedGrave.epitaph.trim() || null,
        status: managedGrave.status,
        latitude: managedGrave.latitude === '' ? null : Number(managedGrave.latitude),
        longitude: managedGrave.longitude === '' ? null : Number(managedGrave.longitude),
      })
      .eq('plot_no', managedGrave.plot_no)

    if (error) {
      console.error('Error updating grave plot:', error.message)
      alert(error.message)
      return
    }

    if (managedGrave.status === 'occupied') await createQRForPlot(managedGrave.id)

    setManagedGrave(null)
    fetchGraves()
  }

  const handleStatusChange = async (plotNo, newStatus) => {
    const { error } = await supabase
      .from('grave_management')
      .update({ status: newStatus })
      .eq('plot_no', plotNo)

    if (error) {
      console.error('Error updating grave status:', error.message)
      alert(error.message)
      return
    }

    if (newStatus === 'occupied') {
      const grave = graves.find((g) => g.plot_no === plotNo)
      if (grave) await createQRForPlot(grave.id)
    }

    fetchGraves()
  }

  const setField = (field) => (e) =>
    setNewGrave({ ...newGrave, [field]: e.target.value })

  const show = (value) => (value === null ? '—' : value.toLocaleString())

  return (
    <>
      <h1 className="page-title">Grave Management</h1>

      {showAddForm && (
        <div className="grave-form-overlay" onClick={() => setShowAddForm(false)}>
          <form
            className="grave-form"
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Add Grave Plot</h2>

            <label>Plot Number</label>
            <input
              type="text"
              value={newGrave.plot_no}
              onChange={setField('plot_no')}
              required
            />

            <label>Occupant</label>
            <input
              type="text"
              value={newGrave.occupant}
              onChange={setField('occupant')}
            />

            <label>Section</label>
            <input
              type="text"
              value={newGrave.section}
              onChange={setField('section')}
              required
            />

            <label>Birth Date</label>
            <input
              type="date"
              value={newGrave.birth_date}
              onChange={setField('birth_date')}
            />

            <label>Death Date</label>
            <input
              type="date"
              value={newGrave.death_date}
              onChange={setField('death_date')}
            />

            <label>Burial Date</label>
            <input
              type="date"
              value={newGrave.burial_date}
              onChange={setField('burial_date')}
            />

            <label>Epitaph</label>
            <textarea
              rows={3}
              value={newGrave.epitaph}
              onChange={setField('epitaph')}
            />

            <label>Status</label>
            <select
              className={`status-input ${newGrave.status.toLowerCase()}`}
              value={newGrave.status}
              onChange={setField('status')}
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
            </select>

            <label>Latitude</label>
            <input
              type="number"
              step="any"
              value={newGrave.latitude}
              onChange={setField('latitude')}
            />

            <label>Longitude</label>
            <input
              type="number"
              step="any"
              value={newGrave.longitude}
              onChange={setField('longitude')}
            />

            <div className="form-actions">
              <button type="button" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
              <button type="submit">Save Grave Plot</button>
            </div>
          </form>
        </div>
      )}

      {managedGrave && (
        <div className="grave-form-overlay" onClick={() => setManagedGrave(null)}>
          <form
            className="grave-form"
            onSubmit={handleManageSubmit}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Manage Plot {managedGrave.plot_no}</h2>

            <label>Occupant</label>
            <input type="text" value={managedGrave.occupant} onChange={setManagedField('occupant')} />

            <label>Section</label>
            <input type="text" value={managedGrave.section} onChange={setManagedField('section')} required />

            <label>Birth Date</label>
            <input type="date" value={managedGrave.birth_date} onChange={setManagedField('birth_date')} />

            <label>Death Date</label>
            <input type="date" value={managedGrave.death_date} onChange={setManagedField('death_date')} />

            <label>Burial Date</label>
            <input type="date" value={managedGrave.burial_date} onChange={setManagedField('burial_date')} />

            <label>Epitaph</label>
            <textarea rows={3} value={managedGrave.epitaph} onChange={setManagedField('epitaph')} />

            <label>Status</label>
            <select
              className={`status-input ${managedGrave.status.toLowerCase()}`}
              value={managedGrave.status}
              onChange={setManagedField('status')}
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
            </select>

            <label>Latitude</label>
            <input type="number" step="any" value={managedGrave.latitude} onChange={setManagedField('latitude')} />

            <label>Longitude</label>
            <input type="number" step="any" value={managedGrave.longitude} onChange={setManagedField('longitude')} />

            <div className="form-actions">
              <button type="button" onClick={() => setManagedGrave(null)}>Cancel</button>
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
                <th>Birth Date</th>
                <th>Death Date</th>
                <th>Burial Date</th>
                <th>Epitaph</th>
                <th>Status</th>
                <th>Change Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGraves.length === 0 ? (
                <tr>
                  <td colSpan={10} className="empty-row">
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
                    <td className="date-cell">{formatDate(g.birth_date)}</td>
                    <td className="date-cell">{formatDate(g.death_date)}</td>
                    <td className="date-cell">{formatDate(g.burial_date)}</td>
                    <td className="epitaph-cell" title={g.epitaph || ''}>
                      {g.epitaph || '—'}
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
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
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