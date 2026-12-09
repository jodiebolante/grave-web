import { useState, useEffect } from 'react'
import { MdSearch } from 'react-icons/md'
import { supabase } from '../lib/supabase'
import { QRCodeSVG } from 'qrcode.react'
import './grave-management.css'
import './qr-management.css'

export default function QRManagement() {
  // These stay empty until the backend API is connected.
  // Expected QR code shape: { qr_id, linked_plot, link, status }
  const [qrCodes, setQrCodes] = useState([])
  const [stats, setStats] = useState({ total: null, active: null, inactive: null })
  const [search, setSearch] = useState('')
  const [availablePlots, setAvailablePlots] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedQR, setSelectedQR] = useState(null)
  const [newQR, setNewQR] = useState({
    linked_plot:'',
  })

  useEffect(() => {
    fetchQRCodes()
    fetchAvailablePlots()
  }, [])

  const fetchQRCodes = async () => {
    const { data, error } = await supabase
    .from('qr_management')
    .select('*, grave_management(plot_no)')
    .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching QR codes:', error.message)
      return
    }

    setQrCodes(data)

    setStats({
      total: data.length,
      active: data.filter((q) => q.status === 'active').length,
      inactive: data.filter((q) => q.status === 'inactive').length,
    })
  }

  const filteredQRCOdes = qrCodes.filter((q) => {
    const searchValue = search.toLowerCase()

    return (
      q.qr_id?.toString().toLowerCase().includes(searchValue) ||
      q.grave_management?.plot_no?.toLowerCase().includes(searchValue)
    )
  })

  const fetchAvailablePlots = async () => {
    const { data: graves, error } = await supabase
    .from('grave_management')
    .select('id, plot_no, occupant')
    .eq('status', 'occupied')

    if(error){
      console.error('Error fetching grave plots:', error.message)
      return
    }

    const { data: exisitngQRs, error: qrError } = await supabase
    .from('qr_management')
    .select('linked_plot')

    if(qrError) {
      console.error('Error fetching existing QR codes:', qrError.message)
      return
    }

    const linkedPlots = exisitngQRs.map((q) => q.linked_plot)

    setAvailablePlots(
      graves.filter((grave) => !linkedPlots.includes(grave.id))
    )
  }

  const handleAdd = () => {
    fetchAvailablePlots()
    setNewQR({ linked_plot: '' })
    setShowAddForm(true)
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    // Build the QR ID from the plot's id, e.g. plot id 6 -> QR-0006
    const qrId = 'QR-' + String(newQR.linked_plot).padStart(4, '0')

    // This is what's inside the QR code (the mobile app reads it)
    const link = 'grave://qr/' + qrId

    const { error } = await supabase
      .from('qr_management')
      .insert([
        {
          qr_id: qrId,
          linked_plot: newQR.linked_plot,
          link: link,
          status: 'active',
        },
      ])

    if (error) {
      console.error('Error adding QR code:', error.message)
      alert(error.message)
      return
    }

    setShowAddForm(false)
    fetchQRCodes()
    fetchAvailablePlots()
  }

  const handleManage = (qrId) => {
     const found = qrCodes.find((q) => q.qr_id === qrId)
    setSelectedQR(found)
  }

   const handleToggleStatus = async () => {
    const newStatus = selectedQR.status === 'active' ? 'inactive' : 'active'

    const { error } = await supabase
      .from('qr_management')
      .update({ status: newStatus })
      .eq('id', selectedQR.id)

    if (error) {
      console.error('Error updating QR status:', error.message)
      alert(error.message)
      return
    }

    setSelectedQR({ ...selectedQR, status: newStatus })
    fetchQRCodes()
  }

  const show = (value) => (value === null ? '—' : value.toLocaleString())

  return (
    <>
      <h1 className="page-title">QR Management</h1>

        {showAddForm && (
        <div className="grave-form-overlay">
          <form className="grave-form" onSubmit={handleAddSubmit}>
            <h2>Add QR Code</h2>

            <label>Grave Plot</label>
            <select
              value={newQR.linked_plot}
              onChange={(e) =>
                setNewQR({ ...newQR, linked_plot: Number(e.target.value) })
              }
              required
            >
              <option value="">Select a plot</option>
              {availablePlots.map((plot) => (
                <option key={plot.id} value={plot.id}>
                  {plot.plot_no} - {plot.occupant || 'No occupant'}
                </option>
              ))}
            </select>

            <div className="form-actions">
              <button type="button" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>

              <button type="submit">Generate QR Code</button>
            </div>
          </form>
        </div>
      )}

                {selectedQR && (
        <div className="qr-modal-overlay" onClick={() => setSelectedQR(null)}>
          <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
            <h2>QR Code</h2>

            <div className="qr-image-box">
              <QRCodeSVG value={selectedQR.link} size={180} />
            </div>

            <div className="qr-info">
              <div className="qr-info-row">
                <span>QR ID</span>
                <strong>{selectedQR.qr_id}</strong>
              </div>
              <div className="qr-info-row">
                <span>Link</span>
                <strong className="qr-info-link">{selectedQR.link}</strong>
              </div>
              <div className="qr-info-row">
                <span>Status</span>
                <span className={`badge ${selectedQR.status.toLowerCase()}`}>
                  {selectedQR.status.charAt(0).toUpperCase() +
                    selectedQR.status.slice(1)}
                </span>
              </div>
            </div>

            <div className="qr-modal-actions">
              <button
                type="button"
                className={
                  selectedQR.status === 'active' ? 'qr-deactivate' : 'qr-activate'
                }
                onClick={handleToggleStatus}
              >
                {selectedQR.status === 'active' ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                className="qr-close"
                onClick={() => setSelectedQR(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
              {filteredQRCOdes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-row">
                    No QR codes to show yet.
                  </td>
                </tr>
              ) : (
                filteredQRCOdes.map((q) => (
                  <tr key={q.qr_id}>
                    <td className="qr-id">{q.qr_id}</td>
                    <td>{q.grave_management?.plot_no || q.linked_plot}</td>
                    <td className="qr-link">{q.link}</td>
                    <td>
                      <span className={`badge ${q.status.toLowerCase()}`}>
                        {q.status.charAt(0).toUpperCase() + q.status.slice(1)}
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