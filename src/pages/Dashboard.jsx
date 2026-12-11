import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MdOutlineGridView,
  MdOutlineCheckCircle,
  MdOutlinePeopleAlt,
  MdOutlineLock,
  MdOutlineStarRate,
  MdStar,
  MdStarBorder,
} from 'react-icons/md'
import { supabase } from '../lib/supabase'
// import mapImage from '../assets/map.png'   // add your map image, then uncomment
import './dashboard.css'

export default function Dashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalGraves: null,
    occupied: null,
    available: null,
    users: null,
    average: null,
    reviews: null,
  })

  useEffect(() => {
    loadStats()
  }, [])

  const countRows = (table, filter) => {
    let query = supabase.from(table).select('*', { count: 'exact', head: true })
    if (filter) query = filter(query)
    return query
  }

  const loadStats = async () => {
    // The logged-in account, so it can be left out of Registered Users
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const [total, occupied, available, users, feedback] = await Promise.all([
      countRows('grave_management'),
      countRows('grave_management', (q) => q.ilike('status', 'occupied')),
      countRows('grave_management', (q) => q.ilike('status', 'available')),
      countRows('user_management', (q) => (user ? q.neq('id', user.id) : q)),
      supabase.from('feedback_management').select('rating'),
    ])

    const errors = [total, occupied, available, users, feedback]
      .map((r) => r.error)
      .filter(Boolean)
    if (errors.length) {
      console.error('Error loading dashboard:', errors.map((e) => e.message))
    }

    const ratings = (feedback.data ?? [])
      .map((f) => Number(f.rating))
      .filter((r) => Number.isFinite(r) && r > 0)

    setStats({
      totalGraves: total.count,
      occupied: occupied.count,
      available: available.count,
      users: users.count,
      average:
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : null,
      reviews: feedback.data ? feedback.data.length : null,
    })
    setLoading(false)
  }

  const show = (value) =>
    value === null || value === undefined ? '—' : value.toLocaleString()

  const showAverage = (value) =>
    value === null ? '—' : Number(value).toFixed(1)

  const filledStars = stats.average === null ? 0 : Math.round(stats.average)

  return (
    <>
      <h1 className="page-title">Dashboard</h1>

      <div className="dash-grid">
        <div className="dash-card dash-total">
          <div className="dash-card-title">
            <MdOutlineGridView />
            <span>Total Graves</span>
          </div>
          <strong className="dash-number dash-blue">
            {loading ? '…' : show(stats.totalGraves)}
          </strong>
        </div>

        <div className="dash-card dash-available">
          <div className="dash-card-title">
            <MdOutlineCheckCircle />
            <span>Available</span>
          </div>
          <strong className="dash-number dash-green">
            {loading ? '…' : show(stats.available)}
          </strong>
        </div>

        <div className="dash-card dash-users">
          <div className="dash-card-title">
            <MdOutlinePeopleAlt />
            <span>Registered Users</span>
          </div>
          <strong className="dash-number dash-lightblue">
            {loading ? '…' : show(stats.users)}
          </strong>
        </div>

        <div className="dash-card dash-occupied">
          <div className="dash-card-title">
            <MdOutlineLock />
            <span>Occupied</span>
          </div>
          <strong className="dash-number dash-orange">
            {loading ? '…' : show(stats.occupied)}
          </strong>
        </div>

        <div className="dash-card dash-rating">
          <div className="dash-card-title">
            <MdOutlineStarRate />
            <span>Average Rating</span>
          </div>
          <strong className="dash-number dash-green">
            {loading ? '…' : showAverage(stats.average)}
          </strong>
          <div className="dash-stars">
            {[1, 2, 3, 4, 5].map((n) =>
              n <= filledStars ? (
                <MdStar key={n} />
              ) : (
                <MdStarBorder key={n} />
              )
            )}
          </div>
          <span className="dash-reviews">
            {loading ? '' : `${show(stats.reviews)} reviews`}
          </span>
        </div>

        <button
          className="dash-card dash-map"
          onClick={() => navigate('/graves')}
          // style={{ backgroundImage: `url(${mapImage})` }}
        >
          <span className="dash-map-label">View map →</span>
        </button>
      </div>
    </>
  )
}