'use client'
import { useState, useEffect, useRef } from 'react'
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
  share: ['M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8', 'M16 6l-4-4-4 4', 'M12 2v13'],
  trend: ['M22 7l-9.5 9.5-5-5L1 18', 'M16 7h6v6'],
  users: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
}

const AVATAR_COLORS = ['#FFF7ED','#FEF9C3','#DCFCE7','#EFF6FF','#FAE8FF']
const AVATAR_TEXT   = ['#C2410C','#854D0E','#166534','#1D4ED8','#7E22CE']

// Animated counter
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const end = value
    if (start === end) { setDisplay(end); return }
    const duration = 600
    const step = Math.ceil(duration / Math.max(end, 1))
    const timer = setInterval(() => {
      start += 1
      setDisplay(start)
      if (start >= end) clearInterval(timer)
    }, step)
    return () => clearInterval(timer)
  }, [value])
  return <>{display}</>
}

// Fade-in on mount
function FadeSlide({ children, delay = 0 }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t) }, [delay])
  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(16px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
      {children}
    </div>
  )
}

export default function Dashboard() {
  const router = useRouter()
  const [profile, setProfile]         = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [copied, setCopied]           = useState(false)
  const [activeTab, setActiveTab]     = useState('upcoming')
  const [daysLeft, setDaysLeft]       = useState(null)
  const [activePage, setActivePage]   = useState('dashboard')
  const [barsReady, setBarsReady]     = useState(false)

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
    setTimeout(() => setBarsReady(true), 300)
  }

  const handleLogout   = async () => { await supabase.auth.signOut(); router.push('/') }
  const handleCheckout = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const res = await fetch('/api/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: user.id }) })
    const { url } = await res.json()
    window.location.href = url
  }
  const copyLink = () => {
    navigator.clipboard.writeText(`https://rdvpro.space/${profile.username}`)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }
  const cancelAppointment = async (id) => {
    await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id)
    setAppointments(a => a.map(ap => ap.id === id ? { ...ap, status: 'cancelled' } : ap))
  }

  const now        = new Date()
  const today      = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const upcoming   = appointments.filter(a => a.status === 'confirmed' && new Date(a.starts_at) >= now)
  const todayAppts = appointments.filter(a => { const d = new Date(a.starts_at); return a.status === 'confirmed' && d >= today && d < new Date(today.getTime() + 86400000) })
  const past       = appointments.filter(a => a.status === 'confirmed' && new Date(a.starts_at) < now)
  const cancelled  = appointments.filter(a => a.status === 'cancelled')
  const displayed  = activeTab === 'upcoming' ? upcoming : activeTab === 'past' ? past : cancelled
  const nextAppt   = upcoming[0] || null

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() - (6 - i))
    const label = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')
    const count = appointments.filter(a => { const ad = new Date(a.starts_at); return a.status === 'confirmed' && ad.toDateString() === d.toDateString() }).length
    return { label, count, isToday: d.toDateString() === today.toDateString() }
  })
  const maxCount = Math.max(...last7.map(d => d.count), 1)

  const formatDate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  const formatTime = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const todayStr   = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const initials   = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFBF7' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 36, border: '3px solid #FED7AA', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <p style={{ fontSize: 13, color: '#A8A29E', fontFamily: 'system-ui' }}>Chargement…</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const sidebarNav = [
    { key: 'dashboard', label: 'Tableau de bord', icon: ICONS.dashboard },
    { key: 'booking',   label: 'Ma page booking', icon: ICONS.link },
    { key: 'settings',  label: 'Paramètres',       icon: ICONS.settings },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background: '#FFFBF7', fontSize: 14 }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes growBar { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.85)} }

        .nav-item { transition: background 0.15s, color 0.15s; }
        .nav-item:hover { background: rgba(249,115,22,0.1) !important; color: #FB923C !important; }

        .stat-card { transition: box-shadow 0.2s, transform 0.2s; }
        .stat-card:hover { box-shadow: 0 8px 28px rgba(249,115,22,0.12) !important; transform: translateY(-2px) !important; }

        .copy-btn { transition: background 0.15s, border-color 0.15s, color 0.15s; }
        .copy-btn:hover { background: #FFF7ED !important; border-color: #FED7AA !important; }

        .cta-btn { transition: background 0.15s, opacity 0.15s; }
        .cta-btn:hover { opacity: 0.88; }

        .cancel-btn { transition: background 0.15s; }
        .cancel-btn:hover { background: #FEE2E2 !important; }

        .row-item { transition: background 0.12s; }
        .row-item:hover { background: #FFF7ED !important; }

        .tab-btn { transition: color 0.15s; }

        .bar-wrap { transform-origin: bottom; animation: growBar 0.5s cubic-bezier(0.16,1,0.3,1) both; }

        .logout-btn { transition: background 0.12s, color 0.12s; }
        .logout-btn:hover { background: rgba(249,115,22,0.06) !important; color: #FB923C !important; }

        .share-card:hover .share-arrow { transform: translateX(3px); }
        .share-arrow { transition: transform 0.2s; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside style={{ width: 230, background: '#1C1917', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, borderRight: '1px solid rgba(255,255,255,0.04)' }}>

        {/* Logo */}
        <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: '#F97316', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon d={['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18']} size={15} stroke="white" strokeWidth={2.2} />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: 'white', letterSpacing: '-0.4px' }}>RDVPro</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px' }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: '#44403C', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '10px 12px 8px', margin: 0 }}>Navigation</p>
          {sidebarNav.map(item => {
            const isActive = activePage === item.key
            return (
              <button key={item.key} className="nav-item" onClick={() => {
                if (item.key === 'booking') window.open(`/${profile?.username}`, '_blank')
                else if (item.key === 'settings') router.push('/settings')
                else setActivePage(item.key)
              }} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 9, border: 'none', cursor: 'pointer',
                background: isActive ? 'rgba(249,115,22,0.14)' : 'transparent',
                color: isActive ? '#FB923C' : '#57534E',
                fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                marginBottom: 2, textAlign: 'left'
              }}>
                {isActive && <div style={{ position: 'absolute', left: 8, width: 3, height: 18, background: '#F97316', borderRadius: 2 }} />}
                <Icon d={item.icon} size={15} stroke={isActive ? '#FB923C' : '#57534E'} strokeWidth={isActive ? 2.2 : 1.75} />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Trial */}
        {daysLeft !== null && daysLeft <= 30 && (
          <div style={{ margin: '0 10px 10px', background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(249,115,22,0.06))', border: '1px solid rgba(249,115,22,0.25)', borderRadius: 12, padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#F97316', animation: 'pulse-dot 2s ease-in-out infinite' }} />
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#FB923C' }}>
                {daysLeft > 0 ? `${daysLeft} jours restants` : 'Essai expiré'}
              </p>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 11, color: '#78716C', lineHeight: 1.5 }}>Passez au plan Solo pour continuer.</p>
            <button onClick={handleCheckout} className="cta-btn" style={{
              width: '100%', padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 700,
              background: '#F97316', color: 'white', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
            }}>
              Passer au Solo · 29€/mois
            </button>
          </div>
        )}

        {/* User */}
        <div style={{ padding: '10px 10px 12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 4, borderRadius: 9, background: 'rgba(255,255,255,0.03)' }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: 'white', flexShrink: 0 }}>
              {initials(profile?.full_name)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#F5F5F4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.full_name}</p>
              <p style={{ margin: 0, fontSize: 11, color: '#44403C' }}>@{profile?.username}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} style={{
            width: '100%', padding: '7px 10px', borderRadius: 8, fontSize: 12.5,
            border: 'none', background: 'transparent', color: '#57534E',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500
          }}>
            <Icon d={ICONS.logout} size={14} stroke="currentColor" /> Se déconnecter
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ marginLeft: 230, flex: 1, padding: '40px 44px 60px', minHeight: '100vh' }}>

        {/* ── Header ── */}
        <FadeSlide delay={0}>
          <div style={{ marginBottom: 36, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#1C1917', letterSpacing: '-0.8px' }}>
                Bonjour, {profile?.full_name?.split(' ')[0]} 👋
              </h1>
              <p style={{ margin: 0, fontSize: 13, color: '#A8A29E', textTransform: 'capitalize' }}>{todayStr}</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="copy-btn" onClick={copyLink} style={{
                padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                background: copied ? '#F0FDF4' : 'white',
                border: copied ? '1.5px solid #BBF7D0' : '1.5px solid #F5EBE0',
                color: copied ? '#166534' : '#44403C',
                display: 'flex', alignItems: 'center', gap: 7
              }}>
                <Icon d={copied ? ICONS.check : ICONS.copy} size={14} stroke={copied ? '#16A34A' : '#78716C'} />
                {copied ? 'Lien copié !' : 'Copier mon lien'}
              </button>
              <a href={`/${profile?.username}`} target="_blank" rel="noopener noreferrer" className="cta-btn" style={{
                padding: '10px 20px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                background: '#F97316', color: 'white', textDecoration: 'none',
                display: 'flex', alignItems: 'center', gap: 8
              }}>
                Voir ma page <Icon d={ICONS.arrow} size={14} stroke="white" />
              </a>
            </div>
          </div>
        </FadeSlide>

        {/* ── Stats ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Rendez-vous à venir', value: upcoming.length, icon: ICONS.calendar, iconBg: '#FFF7ED', iconColor: '#F97316', delay: 80 },
            { label: "Aujourd'hui",          value: todayAppts.length, icon: ICONS.clock, iconBg: '#F0FDF4', iconColor: '#16A34A', delay: 160 },
            { label: 'Total confirmés',      value: appointments.filter(a => a.status === 'confirmed').length, icon: ICONS.users, iconBg: '#EFF6FF', iconColor: '#2563EB', delay: 240 },
          ].map(s => (
            <FadeSlide key={s.label} delay={s.delay}>
              <div className="stat-card" style={{ background: 'white', borderRadius: 18, padding: '24px 26px', border: '1.5px solid #F5EBE0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', cursor: 'default' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <p style={{ margin: 0, fontSize: 13, color: '#78716C', fontWeight: 500 }}>{s.label}</p>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: s.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon d={s.icon} size={17} stroke={s.iconColor} strokeWidth={2} />
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 44, fontWeight: 800, color: '#1C1917', letterSpacing: '-2.5px', lineHeight: 1 }}>
                  <AnimatedNumber value={s.value} />
                </p>
              </div>
            </FadeSlide>
          ))}
        </div>

        {/* ── Middle row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>

          {/* Prochain RDV */}
          <FadeSlide delay={300}>
            <div style={{ background: 'white', borderRadius: 18, padding: '24px 26px', border: '1.5px solid #F5EBE0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1C1917' }}>Prochain rendez-vous</p>
                {nextAppt && <span style={{ fontSize: 11, fontWeight: 600, color: '#16A34A', background: '#F0FDF4', padding: '3px 9px', borderRadius: 100, border: '1px solid #BBF7D0' }}>● À venir</span>}
              </div>
              {nextAppt ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                    <div style={{ width: 52, height: 52, borderRadius: 14, background: AVATAR_COLORS[0], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: AVATAR_TEXT[0], flexShrink: 0 }}>
                      {initials(nextAppt.client_name)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: '0 0 3px', fontWeight: 700, fontSize: 15, color: '#1C1917' }}>{nextAppt.client_name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: '#A8A29E' }}>{nextAppt.client_email}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: '#FFF7ED', borderRadius: 12, border: '1px solid #FED7AA' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Icon d={ICONS.clock} size={14} stroke="#F97316" />
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#F97316' }}>{formatTime(nextAppt.starts_at)}</span>
                      <span style={{ fontSize: 12, color: '#78716C', textTransform: 'capitalize' }}>· {formatDate(nextAppt.starts_at)}</span>
                    </div>
                    <button className="cancel-btn" onClick={() => cancelAppointment(nextAppt.id)} style={{
                      padding: '5px 11px', borderRadius: 7, fontSize: 12, fontWeight: 600,
                      border: '1px solid #FECACA', background: 'white', color: '#DC2626', cursor: 'pointer'
                    }}>Annuler</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '28px 0', gap: 12 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: '#FFF7ED', border: '1.5px solid #FED7AA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon d={ICONS.calendar} size={22} stroke="#F97316" />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#1C1917', margin: '0 0 4px' }}>Aucun RDV à venir</p>
                    <p style={{ fontSize: 13, color: '#A8A29E', margin: 0 }}>Partagez votre lien pour en recevoir.</p>
                  </div>
                  <button onClick={copyLink} className="cta-btn" style={{
                    padding: '8px 18px', borderRadius: 9, fontSize: 13, fontWeight: 700,
                    background: '#F97316', color: 'white', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 7
                  }}>
                    <Icon d={ICONS.copy} size={13} stroke="white" /> Copier mon lien
                  </button>
                </div>
              )}
            </div>
          </FadeSlide>

          {/* Graphique */}
          <FadeSlide delay={380}>
            <div style={{ background: 'white', borderRadius: 18, padding: '24px 26px', border: '1.5px solid #F5EBE0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <p style={{ margin: '0 0 2px', fontSize: 14, fontWeight: 700, color: '#1C1917' }}>Activité récente</p>
                  <p style={{ margin: 0, fontSize: 12, color: '#A8A29E' }}>7 derniers jours</p>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#F97316', background: '#FFF7ED', padding: '4px 10px', borderRadius: 100, border: '1px solid #FED7AA' }}>
                  {last7.reduce((a, b) => a + b.count, 0)} RDV
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 90 }}>
                {last7.map((d, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' }}>
                    <div
                      className="bar-wrap"
                      style={{
                        width: '100%', borderRadius: '5px 5px 0 0',
                        height: barsReady ? (d.count === 0 ? 4 : `${Math.max(10, (d.count / maxCount) * 68)}px`) : 4,
                        background: d.isToday ? '#F97316' : d.count === 0 ? '#F5EBE0' : '#FED7AA',
                        transition: 'height 0.6s cubic-bezier(0.16,1,0.3,1)',
                        animationDelay: `${i * 60}ms`
                      }}
                    />
                    <span style={{ fontSize: 10, fontWeight: d.isToday ? 700 : 400, color: d.isToday ? '#F97316' : '#C4B9B0', textTransform: 'capitalize' }}>{d.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeSlide>
        </div>

        {/* ── Liste RDV ── */}
        <FadeSlide delay={460}>
          <div style={{ background: 'white', borderRadius: 18, border: '1.5px solid #F5EBE0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderBottom: '1px solid #F5EBE0' }}>
              <div style={{ display: 'flex' }}>
                {[
                  { key: 'upcoming',  label: 'À venir',  count: upcoming.length },
                  { key: 'past',      label: 'Passés',   count: past.length },
                  { key: 'cancelled', label: 'Annulés',  count: cancelled.length },
                ].map(tab => (
                  <button key={tab.key} className="tab-btn" onClick={() => setActiveTab(tab.key)} style={{
                    padding: '15px 14px', fontSize: 13, fontWeight: activeTab === tab.key ? 700 : 400,
                    color: activeTab === tab.key ? '#1C1917' : '#A8A29E',
                    background: 'none', border: 'none', cursor: 'pointer',
                    borderBottom: activeTab === tab.key ? '2px solid #F97316' : '2px solid transparent',
                    marginBottom: -1, display: 'flex', alignItems: 'center', gap: 7
                  }}>
                    {tab.label}
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 100,
                      background: activeTab === tab.key ? '#FFF7ED' : 'transparent',
                      color: activeTab === tab.key ? '#F97316' : '#D6D3D1'
                    }}>{tab.count}</span>
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 12, color: '#A8A29E' }}>{displayed.length} résultat{displayed.length !== 1 ? 's' : ''}</span>
            </div>

            {displayed.length === 0 ? (
              <div style={{ padding: '56px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 52, height: 52, borderRadius: 16, background: '#FFF7ED', border: '1.5px solid #FED7AA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={ICONS.calendar} size={24} stroke="#F97316" />
                </div>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#1C1917', margin: '0 0 4px' }}>
                    {activeTab === 'upcoming' ? 'Aucun rendez-vous à venir' : activeTab === 'past' ? 'Aucun rendez-vous passé' : 'Aucun rendez-vous annulé'}
                  </p>
                  <p style={{ fontSize: 13, color: '#A8A29E', margin: 0 }}>
                    {activeTab === 'upcoming' ? 'Partagez votre lien pour en recevoir.' : 'Ils apparaîtront ici automatiquement.'}
                  </p>
                </div>
                {activeTab === 'upcoming' && (
                  <button onClick={copyLink} className="cta-btn" style={{
                    marginTop: 4, padding: '9px 20px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                    background: '#F97316', color: 'white', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 7
                  }}>
                    Copier mon lien <Icon d={ICONS.arrow} size={14} stroke="white" />
                  </button>
                )}
              </div>
            ) : (
              displayed.map((appt, i) => (
                <div className="row-item" key={appt.id} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '15px 24px',
                  borderBottom: i < displayed.length - 1 ? '1px solid #FFF7ED' : 'none'
                }}>
                  <div style={{ width: 40, height: 40, borderRadius: 11, background: AVATAR_COLORS[i % 5], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: AVATAR_TEXT[i % 5], flexShrink: 0 }}>
                    {initials(appt.client_name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#1C1917' }}>{appt.client_name}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#A8A29E' }}>{appt.client_email}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#F97316' }}>{formatTime(appt.starts_at)}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#A8A29E', textTransform: 'capitalize' }}>{formatDate(appt.starts_at)}</p>
                  </div>
                  {activeTab === 'upcoming' && (
                    <button className="cancel-btn" onClick={() => cancelAppointment(appt.id)} style={{
                      padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                      border: '1px solid #FECACA', background: '#FFF1F2', color: '#DC2626', cursor: 'pointer', flexShrink: 0
                    }}>Annuler</button>
                  )}
                </div>
              ))
            )}
          </div>
        </FadeSlide>

        {/* ── Bloc partage ── */}
        <FadeSlide delay={540}>
          <div className="share-card" style={{ background: '#1C1917', borderRadius: 18, padding: '28px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, cursor: 'default' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS.share} size={20} stroke="#F97316" strokeWidth={2} />
              </div>
              <div>
                <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: 'white' }}>Partagez votre page de réservation</p>
                <p style={{ margin: 0, fontSize: 13, color: '#57534E', lineHeight: 1.5 }}>Partagez sur Instagram, WhatsApp ou votre site pour recevoir des RDV.</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 9, padding: '9px 16px', fontSize: 13, color: '#78716C', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                rdvpro.space/{profile?.username}
              </div>
              <button onClick={copyLink} className="cta-btn" style={{
                padding: '10px 18px', borderRadius: 9, fontSize: 13, fontWeight: 700,
                background: '#F97316', color: 'white', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap'
              }}>
                {copied ? '✓ Copié !' : 'Copier le lien'}
                {!copied && <span className="share-arrow"><Icon d={ICONS.arrow} size={13} stroke="white" /></span>}
              </button>
            </div>
          </div>
        </FadeSlide>

      </main>
    </div>
  )
}