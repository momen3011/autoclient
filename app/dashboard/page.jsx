'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

const Icon = ({ d, size = 16, stroke = 'currentColor', strokeWidth = 1.75 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((path, i) => <path key={i} d={path} />) : <path d={d} />}
  </svg>
)

const ICONS = {
  dashboard: ['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
  link: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  calendar: ['M3 4h18v18H3z', 'M16 2v4M8 2v4M3 10h18'],
  clock: ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z', 'M12 6v6l4 2'],
  check: 'M20 6L9 17l-5-5',
  cancel: ['M18 6L6 18', 'M6 6l12 12'],
  copy: ['M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2', 'M16 4h2a2 2 0 0 1 2 2v4', 'M21 14H11', 'M15 10l-4 4 4 4'],
  arrow: 'M5 12h14M12 5l7 7-7 7',
  upgrade: ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
}

export default function Dashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [daysLeft, setDaysLeft] = useState(null)
  const [activePage, setActivePage] = useState('dashboard')
  const [hovered, setHovered] = useState(null)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/auth')
    const { data: prof } = await supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle()
    if (!prof) return router.push('/onboarding')
    setProfile(prof)
    if (prof.trial_ends_at) {
      const days = Math.ceil((new Date(prof.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24))
      setDaysLeft(days)
    }
    const { data: appts } = await supabase.from('appointments').select('*').eq('profile_id', prof.id).order('starts_at', { ascending: true })
    setAppointments(appts || [])
    setLoading(false)
  }

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/') }

  const handleCheckout = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const res = await fetch('/api/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: user.id }) })
    const { url } = await res.json()
    window.location.href = url
  }

  const copyLink = () => {
    navigator.clipboard.writeText(`https://rdvpro.space/${profile.username}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const cancelAppointment = async (id) => {
    await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id)
    setAppointments(a => a.map(ap => ap.id === id ? { ...ap, status: 'cancelled' } : ap))
  }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const upcoming = appointments.filter(a => a.status === 'confirmed' && new Date(a.starts_at) >= now)
  const todayAppts = appointments.filter(a => { const d = new Date(a.starts_at); return a.status === 'confirmed' && d >= today && d < new Date(today.getTime() + 86400000) })
  const past = appointments.filter(a => a.status === 'confirmed' && new Date(a.starts_at) < now)
  const cancelled = appointments.filter(a => a.status === 'cancelled')
  const displayed = activeTab === 'upcoming' ? upcoming : activeTab === 'past' ? past : cancelled
  const nextAppt = upcoming[0] || null

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() - (6 - i))
    const label = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')
    const count = appointments.filter(a => { const ad = new Date(a.starts_at); return a.status === 'confirmed' && ad.toDateString() === d.toDateString() }).length
    return { label, count, isToday: d.toDateString() === today.toDateString() }
  })
  const maxCount = Math.max(...last7.map(d => d.count), 1)

  const formatDate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  const formatTime = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const todayStr = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  const AVATAR_COLORS = ['#e0e7ff', '#dcfce7', '#fef9c3', '#fae8ff', '#ffe4e6']
  const AVATAR_TEXT = ['#4338ca', '#166534', '#854d0e', '#7e22ce', '#9f1239']

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 32, height: 32, border: '2px solid #e5e7eb', borderTopColor: '#111827', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <p style={{ fontSize: 13, color: '#9ca3af', fontFamily: 'system-ui, sans-serif' }}>Chargement</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const sidebarNav = [
    { key: 'dashboard', label: 'Tableau de bord', icon: ICONS.dashboard },
    { key: 'booking', label: 'Ma page booking', icon: ICONS.link },
    { key: 'settings', label: 'Paramètres', icon: ICONS.settings },
  ]

    return (
      <div style={{ display: 'flex', minHeight: '100vh', fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background: '#f1f5f9', fontSize: 14 }}>
      <style>{`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; }
  .nav-item:hover { background: rgba(255,255,255,0.06) !important; color: #e5e7eb !important; }
  .stat-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08) !important; transform: translateY(-1px); }
  .action-btn:hover { background: #f3f4f6 !important; }
  .cancel-btn:hover { background: #fee2e2 !important; }
  .row-item:hover { background: #fafafa !important; }
  .bar:hover { opacity: 0.75; }
  .stat-card, .action-btn, .cancel-btn, .row-item, .bar, .nav-item {
    transition: box-shadow 0.15s, transform 0.15s, background 0.12s, color 0.12s;
  }
`}</style>
      {/* SIDEBAR */}
      <aside style={{ width: 220, background: '#111827', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, borderRight: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Logo */}
        <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{ width: 28, height: 28, background: '#2563eb', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon d={['M3 4h18v18H3z', 'M16 2v4M8 2v4M3 10h18']} size={14} stroke="white" strokeWidth={2} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, color: 'white', letterSpacing: '-0.3px' }}>RDVPro</span>
          </div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: '8px 8px' }}>
          <p style={{ fontSize: 10, fontWeight: 600, color: '#4b5563', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '8px 10px 6px', margin: 0 }}>Navigation</p>
          {sidebarNav.map(item => {
            const isActive = activePage === item.key
            return (
              <button key={item.key} className="nav-item" onClick={() => {
                if (item.key === 'booking') window.open(`/${profile?.username}`, '_blank')
                else setActivePage(item.key)
              }} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 9,
                padding: '8px 10px', borderRadius: 7, border: 'none', cursor: 'pointer',
                background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: isActive ? 'white' : '#9ca3af',
                fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                marginBottom: 1, textAlign: 'left'
              }}>
                <Icon d={item.icon} size={15} strokeWidth={isActive ? 2 : 1.75} />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Trial */}
        {daysLeft !== null && daysLeft <= 30 && (
          <div style={{ margin: '0 8px 8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Icon d={ICONS.upgrade} size={13} stroke={daysLeft <= 7 ? '#fbbf24' : '#60a5fa'} />
              <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: daysLeft <= 7 ? '#fbbf24' : '#e5e7eb' }}>
                {daysLeft > 0 ? `${daysLeft} jours restants` : 'Essai expiré'}
              </p>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 11, color: '#6b7280', lineHeight: 1.4 }}>Plan Solo · 29€/mois</p>
            <button onClick={handleCheckout} style={{
              width: '100%', padding: '7px', borderRadius: 6, fontSize: 12, fontWeight: 600,
              background: '#2563eb', color: 'white', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
            }}>
              Passer au Solo
              <Icon d={ICONS.arrow} size={12} stroke="white" />
            </button>
          </div>
        )}

        {/* User */}
        <div style={{ padding: '10px 8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', borderRadius: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0 }}>
              {initials(profile?.full_name)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#f9fafb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.full_name}</p>
              <p style={{ margin: 0, fontSize: 11, color: '#6b7280' }}>@{profile?.username}</p>
            </div>
          </div>
          <button className="action-btn" onClick={handleLogout} style={{
            width: '100%', padding: '7px 10px', borderRadius: 7, fontSize: 12.5, fontWeight: 500,
            border: '1px solid rgba(255,255,255,0.07)', background: 'transparent', color: '#6b7280',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, marginTop: 2
          }}>
            <Icon d={ICONS.logout} size={14} />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ marginLeft: 220, flex: 1, padding: '36px 40px', minHeight: '100vh', maxWidth: 'calc(100vw - 220px)' }}>

        {/* Page header */}
        <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ margin: '0 0 3px', fontSize: 20, fontWeight: 700, color: '#111827', letterSpacing: '-0.4px' }}>
              Bonjour, {profile?.full_name?.split(' ')[0]}
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: '#9ca3af', textTransform: 'capitalize' }}>{todayStr}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="action-btn" onClick={copyLink} style={{
              padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer',
              background: copied ? '#f0fdf4' : 'white',
              border: copied ? '1px solid #bbf7d0' : '1px solid #e5e7eb',
              color: copied ? '#166534' : '#374151',
              display: 'flex', alignItems: 'center', gap: 6
            }}>
              <Icon d={copied ? ICONS.check : ICONS.copy} size={14} stroke={copied ? '#166534' : '#374151'} />
              {copied ? 'Lien copié' : 'Copier le lien'}
            </button>
            <a href={`/${profile?.username}`} target="_blank" rel="noopener noreferrer" style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              background: '#111827', color: 'white', textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 6
            }}>
              Voir ma page
              <Icon d={ICONS.arrow} size={14} stroke="white" />
            </a>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
          {[
            { label: 'Rendez-vous à venir', value: upcoming.length, icon: ICONS.calendar, iconColor: '#2563eb' },
            { label: "Rendez-vous aujourd'hui", value: todayAppts.length, icon: ICONS.clock, iconColor: '#059669' },
            { label: 'Total confirmés', value: appointments.filter(a => a.status === 'confirmed').length, icon: ICONS.check, iconColor: '#7c3aed' },
          ].map(s => (
            <div className="stat-card" key={s.label} style={{ background: 'white', borderRadius: 12, padding: '18px 20px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <p style={{ margin: 0, fontSize: 12.5, color: '#6b7280', fontWeight: 500 }}>{s.label}</p>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: '#f9fafb', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={s.icon} size={14} stroke={s.iconColor} />
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 32, fontWeight: 700, color: '#111827', letterSpacing: '-1.5px', lineHeight: 1 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Middle row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 14, marginBottom: 20 }}>

          {/* Prochain RDV */}
          <div style={{ background: 'white', borderRadius: 12, padding: '18px 20px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <p style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 600, color: '#111827' }}>Prochain rendez-vous</p>
            {nextAppt ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: AVATAR_COLORS[0], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: AVATAR_TEXT[0], flexShrink: 0, letterSpacing: '-0.5px' }}>
                  {initials(nextAppt.client_name)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: '0 0 2px', fontWeight: 600, fontSize: 14, color: '#111827' }}>{nextAppt.client_name}</p>
                  <p style={{ margin: '0 0 4px', fontSize: 12, color: '#9ca3af' }}>{nextAppt.client_email}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: '#374151', background: '#f9fafb', padding: '3px 8px', borderRadius: 5, border: '1px solid #e5e7eb' }}>
                      <Icon d={ICONS.clock} size={11} stroke="#6b7280" />
                      {formatTime(nextAppt.starts_at)}
                    </span>
                    <span style={{ fontSize: 12, color: '#6b7280', textTransform: 'capitalize' }}>{formatDate(nextAppt.starts_at)}</span>
                  </div>
                </div>
                <button className="cancel-btn" onClick={() => cancelAppointment(nextAppt.id)} style={{
                  padding: '6px 10px', borderRadius: 7, fontSize: 12, fontWeight: 500,
                  border: '1px solid #fecaca', background: '#fff1f2', color: '#dc2626',
                  cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5
                }}>
                  <Icon d={ICONS.cancel} size={12} stroke="#dc2626" />
                  Annuler
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 0', gap: 8 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f9fafb', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={ICONS.calendar} size={16} stroke="#d1d5db" />
                </div>
                <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>Aucun rendez-vous à venir</p>
                <a href={`/${profile?.username}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#2563eb', textDecoration: 'none', fontWeight: 500 }}>
                  Partager mon lien →
                </a>
              </div>
            )}
          </div>

          {/* Graphique */}
          <div style={{ background: 'white', borderRadius: 12, padding: '18px 20px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#111827' }}>7 derniers jours</p>
              <span style={{ fontSize: 11, color: '#9ca3af', background: '#f9fafb', padding: '3px 8px', borderRadius: 5, border: '1px solid #e5e7eb' }}>
                {last7.reduce((a, b) => a + b.count, 0)} RDV
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 72 }}>
              {last7.map((d, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, height: '100%', justifyContent: 'flex-end' }}>
                  <div className="bar" style={{
                    width: '100%', borderRadius: '4px 4px 0 0',
                    height: d.count === 0 ? 3 : `${Math.max(8, (d.count / maxCount) * 52)}px`,
                    background: d.isToday ? '#111827' : d.count === 0 ? '#f3f4f6' : '#dbeafe',
                    cursor: 'default'
                  }} />
                  <span style={{ fontSize: 10, color: d.isToday ? '#111827' : '#9ca3af', fontWeight: d.isToday ? 600 : 400, textTransform: 'capitalize' }}>{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Liste RDV */}
        <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>

          {/* Tabs header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', borderBottom: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex' }}>
              {[
                { key: 'upcoming', label: 'À venir', count: upcoming.length },
                { key: 'past', label: 'Passés', count: past.length },
                { key: 'cancelled', label: 'Annulés', count: cancelled.length },
              ].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                  padding: '13px 14px', fontSize: 13, fontWeight: activeTab === tab.key ? 600 : 400,
                  color: activeTab === tab.key ? '#111827' : '#9ca3af',
                  background: 'none', border: 'none', cursor: 'pointer',
                  borderBottom: activeTab === tab.key ? '2px solid #111827' : '2px solid transparent',
                  marginBottom: -1, display: 'flex', alignItems: 'center', gap: 6
                }}>
                  {tab.label}
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 9999,
                    background: activeTab === tab.key ? '#f3f4f6' : 'transparent',
                    color: activeTab === tab.key ? '#374151' : '#d1d5db'
                  }}>{tab.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Rows */}
          {displayed.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f9fafb', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon d={ICONS.calendar} size={18} stroke="#d1d5db" />
              </div>
              <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>
                {activeTab === 'upcoming' ? 'Aucun rendez-vous à venir.' : activeTab === 'past' ? 'Aucun rendez-vous passé.' : 'Aucun rendez-vous annulé.'}
              </p>
            </div>
          ) : (
            displayed.map((appt, i) => (
              <div className="row-item" key={appt.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
                borderBottom: i < displayed.length - 1 ? '1px solid #f9fafb' : 'none', cursor: 'default'
              }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: AVATAR_COLORS[i % 5], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: AVATAR_TEXT[i % 5], flexShrink: 0 }}>
                  {initials(appt.client_name)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5, color: '#111827' }}>{appt.client_name}</p>
                  <p style={{ margin: '1px 0 0', fontSize: 12, color: '#9ca3af' }}>{appt.client_email}</p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#374151' }}>{formatTime(appt.starts_at)}</p>
                  <p style={{ margin: '1px 0 0', fontSize: 11, color: '#9ca3af', textTransform: 'capitalize' }}>{formatDate(appt.starts_at)}</p>
                </div>
                {activeTab === 'upcoming' && (
                  <button className="cancel-btn" onClick={() => cancelAppointment(appt.id)} style={{
                    padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                    border: '1px solid #fecaca', background: '#fff1f2', color: '#dc2626',
                    cursor: 'pointer', flexShrink: 0
                  }}>Annuler</button>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}