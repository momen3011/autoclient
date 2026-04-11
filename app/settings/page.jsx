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
  user:     ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  clock:    ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  bell:     ['M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9','M13.73 21a2 2 0 0 1-3.46 0'],
  message:  ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  lock:     ['M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z','M7 11V7a5 5 0 0 1 10 0v4'],
  trash:    ['M3 6h18','M19 6l-1 14H6L5 6','M9 6V4h6v2','M10 11v6','M14 11v6'],
  check:    'M20 6L9 17l-5-5',
  link:     ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71','M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  arrow:    'M5 12h14M12 5l7 7-7 7',
  eye:      ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z','M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  eyeOff:   ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94','M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19','M1 1l22 22'],
  dashboard:['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z','M9 22V12h6v10'],
  booklink: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71','M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
  logout:   ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4','M16 17l5-5-5-5','M21 12H9'],
  upgrade:  ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
}

const DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
const DURATIONS = [15, 30, 45, 60, 90]
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`)

function Toggle({ checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} style={{
      width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', padding: 3,
      background: checked ? '#F97316' : '#E7E5E4', transition: 'background 0.2s', flexShrink: 0,
      display: 'flex', alignItems: 'center'
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: 'white',
        transform: checked ? 'translateX(20px)' : 'translateX(0)',
        transition: 'transform 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
      }} />
    </button>
  )
}

function FadeSlide({ children, delay = 0 }) {
  const [v, setV] = useState(false)
  useEffect(() => { const t = setTimeout(() => setV(true), delay); return () => clearTimeout(t) }, [delay])
  return (
    <div style={{ opacity: v ? 1 : 0, transform: v ? 'translateY(0)' : 'translateY(14px)', transition: 'opacity 0.45s ease, transform 0.45s ease' }}>
      {children}
    </div>
  )
}

function Section({ title, icon, iconColor = '#F97316', iconBg = '#FFF7ED', children, delay = 0 }) {
  return (
    <FadeSlide delay={delay}>
      <div style={{ background: 'white', borderRadius: 18, border: '1.5px solid #F5EBE0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '20px 26px 16px', borderBottom: '1px solid #F9F5F0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon d={icon} size={17} stroke={iconColor} strokeWidth={2} />
          </div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1C1917' }}>{title}</p>
        </div>
        <div style={{ padding: '22px 26px' }}>{children}</div>
      </div>
    </FadeSlide>
  )
}

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#44403C', marginBottom: 6 }}>{label}</label>
      {hint && <p style={{ margin: '0 0 8px', fontSize: 12, color: '#A8A29E' }}>{hint}</p>}
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #F5EBE0',
  fontSize: 14, color: '#1C1917', background: '#FFFBF7', outline: 'none',
  transition: 'border-color 0.15s', fontFamily: 'inherit'
}

export default function Settings() {
  const router = useRouter()
  const [profile, setProfile]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [daysLeft, setDaysLeft] = useState(null)
  const [activePage, setActivePage] = useState('settings')

  // Form state
  const [fullName, setFullName]       = useState('')
  const [username, setUsername]       = useState('')
  const [bio, setBio]                 = useState('')
  const [duration, setDuration]       = useState(30)
  const [notifEmail, setNotifEmail]   = useState(true)
  const [notifSms, setNotifSms]       = useState(false)
  const [confirmMsg, setConfirmMsg]   = useState('')
  const [availability, setAvailability] = useState({
    Lundi: { enabled: true, start: '09:00', end: '18:00' },
    Mardi: { enabled: true, start: '09:00', end: '18:00' },
    Mercredi: { enabled: true, start: '09:00', end: '18:00' },
    Jeudi: { enabled: true, start: '09:00', end: '18:00' },
    Vendredi: { enabled: true, start: '09:00', end: '18:00' },
    Samedi: { enabled: false, start: '09:00', end: '13:00' },
    Dimanche: { enabled: false, start: '09:00', end: '13:00' },
  })

  // Password state
  const [currentPw, setCurrentPw]   = useState('')
  const [newPw, setNewPw]           = useState('')
  const [confirmPw, setConfirmPw]   = useState('')
  const [showPw, setShowPw]         = useState(false)
  const [pwError, setPwError]       = useState('')
  const [pwSaved, setPwSaved]       = useState(false)
  const [pwSaving, setPwSaving]     = useState(false)

  // Delete
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleting, setDeleting]           = useState(false)

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  useEffect(() => { loadProfile() }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/auth')
    const { data: prof } = await supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle()
    if (!prof) return router.push('/onboarding')
    setProfile(prof)
    setFullName(prof.full_name || '')
    setUsername(prof.username || '')
    setBio(prof.bio || '')
    setDuration(prof.appointment_duration || 30)
    setNotifEmail(prof.notif_email !== false)
    setNotifSms(prof.notif_sms === true)
    setConfirmMsg(prof.confirm_message || '')
    if (prof.availability) setAvailability(prof.availability)
    if (prof.trial_ends_at) {
      const days = Math.ceil((new Date(prof.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24))
      setDaysLeft(days)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    await supabase.from('profiles').update({
      full_name: fullName,
      username,
      bio,
      appointment_duration: duration,
      notif_email: notifEmail,
      notif_sms: notifSms,
      confirm_message: confirmMsg,
      availability,
    }).eq('id', profile.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const handlePasswordChange = async () => {
    setPwError('')
    if (newPw.length < 8) return setPwError('Le mot de passe doit faire au moins 8 caractères.')
    if (newPw !== confirmPw) return setPwError('Les mots de passe ne correspondent pas.')
    setPwSaving(true)
    const { error } = await supabase.auth.updateUser({ password: newPw })
    setPwSaving(false)
    if (error) return setPwError(error.message)
    setPwSaved(true)
    setCurrentPw(''); setNewPw(''); setConfirmPw('')
    setTimeout(() => setPwSaved(false), 3000)
  }

  const handleDelete = async () => {
    if (deleteConfirm !== username) return
    setDeleting(true)
    await supabase.from('profiles').delete().eq('id', profile.id)
    await supabase.auth.signOut()
    router.push('/')
  }

  const toggleDay = (day) => setAvailability(a => ({ ...a, [day]: { ...a[day], enabled: !a[day].enabled } }))
  const updateDay = (day, field, val) => setAvailability(a => ({ ...a, [day]: { ...a[day], [field]: val } }))

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/') }

  const sidebarNav = [
    { key: 'dashboard', label: 'Tableau de bord', icon: ICONS.dashboard },
    { key: 'booking',   label: 'Ma page booking', icon: ICONS.booklink },
    { key: 'settings',  label: 'Paramètres',       icon: ICONS.settings },
  ]

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFBF7' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 36, border: '3px solid #FED7AA', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <p style={{ fontSize: 13, color: '#A8A29E' }}>Chargement…</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background: '#FFFBF7', fontSize: 14 }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.85)} }
        .nav-item { transition: background 0.15s, color 0.15s; }
        .nav-item:hover { background: rgba(249,115,22,0.1) !important; color: #FB923C !important; }
        .logout-btn { transition: background 0.12s, color 0.12s; }
        .logout-btn:hover { background: rgba(249,115,22,0.06) !important; color: #FB923C !important; }
        .cta-btn { transition: opacity 0.15s; }
        .cta-btn:hover { opacity: 0.88; }
        .inp:focus { border-color: #F97316 !important; outline: none; }
        .dur-btn:hover { border-color: #FED7AA !important; background: #FFF7ED !important; }
        select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23A8A29E' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 10px center; padding-right: 32px !important; }
        .danger-btn { transition: background 0.15s, border-color 0.15s; }
        .danger-btn:hover { background: #FEE2E2 !important; border-color: #FCA5A5 !important; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside style={{ width: 230, background: '#1C1917', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, borderRight: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: '#F97316', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon d={['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18']} size={15} stroke="white" strokeWidth={2.2} />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: 'white', letterSpacing: '-0.4px' }}>RDVPro</span>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '10px 8px' }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: '#44403C', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '10px 12px 8px', margin: 0 }}>Navigation</p>
          {sidebarNav.map(item => {
            const isActive = activePage === item.key
            return (
              <button key={item.key} className="nav-item" onClick={() => {
                if (item.key === 'booking') window.open(`/${profile?.username}`, '_blank')
                else if (item.key === 'dashboard') router.push('/dashboard')
                else setActivePage(item.key)
              }} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 9, border: 'none', cursor: 'pointer',
                background: isActive ? 'rgba(249,115,22,0.14)' : 'transparent',
                color: isActive ? '#FB923C' : '#57534E',
                fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                marginBottom: 2, textAlign: 'left'
              }}>
                <Icon d={item.icon} size={15} stroke={isActive ? '#FB923C' : '#57534E'} strokeWidth={isActive ? 2.2 : 1.75} />
                {item.label}
              </button>
            )
          })}
        </nav>

        {daysLeft !== null && daysLeft <= 30 && (
          <div style={{ margin: '0 10px 10px', background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(249,115,22,0.06))', border: '1px solid rgba(249,115,22,0.25)', borderRadius: 12, padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#F97316', animation: 'pulse-dot 2s ease-in-out infinite' }} />
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#FB923C' }}>{daysLeft > 0 ? `${daysLeft} jours restants` : 'Essai expiré'}</p>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 11, color: '#78716C', lineHeight: 1.5 }}>Passez au plan Solo pour continuer.</p>
            <button className="cta-btn" style={{ width: '100%', padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: '#F97316', color: 'white', border: 'none', cursor: 'pointer' }}>
              Passer au Solo · 29€/mois
            </button>
          </div>
        )}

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
          <button className="logout-btn" onClick={handleLogout} style={{ width: '100%', padding: '7px 10px', borderRadius: 8, fontSize: 12.5, border: 'none', background: 'transparent', color: '#57534E', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
            <Icon d={ICONS.logout} size={14} /> Se déconnecter
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
     <main style={{ marginLeft: 230, flex: 1, padding: '40px 44px 60px', minHeight: '100vh' }}>

        {/* Header */}
        <FadeSlide delay={0}>
          <div style={{ marginBottom: 36 }}>
            <h1 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#1C1917', letterSpacing: '-0.8px' }}>Paramètres</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#A8A29E' }}>Gérez votre profil et vos préférences.</p>
          </div>
        </FadeSlide>

        {/* ── PROFIL ── */}
        <Section title="Profil" icon={ICONS.user} delay={80}>
          {/* Avatar preview */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, padding: '16px 18px', background: '#FFF7ED', borderRadius: 12, border: '1px solid #FED7AA' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, color: 'white', flexShrink: 0 }}>
              {initials(fullName || profile?.full_name)}
            </div>
            <div>
              <p style={{ margin: '0 0 2px', fontWeight: 700, fontSize: 14, color: '#1C1917' }}>{fullName || 'Votre nom'}</p>
              <p style={{ margin: 0, fontSize: 12, color: '#78716C' }}>rdvpro.space/{username || profile?.username}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Nom complet">
              <input className="inp" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Jean Dupont" style={inputStyle} />
            </Field>
            <Field label="Nom d'utilisateur" hint="Votre lien : rdvpro.space/username">
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#A8A29E', fontSize: 14 }}>@</span>
                <input className="inp" value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="jean-dupont" style={{ ...inputStyle, paddingLeft: 28 }} />
              </div>
            </Field>
          </div>

          <Field label="Description" hint="Affiché sur votre page publique de réservation.">
            <textarea className="inp" value={bio} onChange={e => setBio(e.target.value)} placeholder="Présentez-vous en quelques mots…" rows={3} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
          </Field>
        </Section>

        {/* ── DISPONIBILITÉS ── */}
        <Section title="Disponibilités" icon={ICONS.clock} iconBg="#F0FDF4" iconColor="#16A34A" delay={160}>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: '#78716C' }}>Définissez vos jours et horaires de travail.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {DAYS.map(day => {
              const d = availability[day]
              return (
                <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 12, background: d.enabled ? '#FFFBF7' : '#F9F5F0', border: `1.5px solid ${d.enabled ? '#FED7AA' : '#F5EBE0'}`, transition: 'all 0.2s' }}>
                  <Toggle checked={d.enabled} onChange={() => toggleDay(day)} />
                  <span style={{ width: 80, fontSize: 13, fontWeight: 600, color: d.enabled ? '#1C1917' : '#A8A29E' }}>{day}</span>
                  {d.enabled ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                      <select className="inp" value={d.start} onChange={e => updateDay(day, 'start', e.target.value)} style={{ ...inputStyle, width: 'auto', flex: 1, cursor: 'pointer' }}>
                        {HOURS.map(h => <option key={h}>{h}</option>)}
                      </select>
                      <span style={{ fontSize: 13, color: '#A8A29E', flexShrink: 0 }}>→</span>
                      <select className="inp" value={d.end} onChange={e => updateDay(day, 'end', e.target.value)} style={{ ...inputStyle, width: 'auto', flex: 1, cursor: 'pointer' }}>
                        {HOURS.map(h => <option key={h}>{h}</option>)}
                      </select>
                    </div>
                  ) : (
                    <span style={{ fontSize: 13, color: '#C4B9B0', fontStyle: 'italic' }}>Indisponible</span>
                  )}
                </div>
              )
            })}
          </div>
        </Section>

        {/* ── DURÉE RDV ── */}
        <Section title="Durée des rendez-vous" icon={ICONS.clock} iconBg="#EFF6FF" iconColor="#2563EB" delay={240}>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: '#78716C' }}>Durée par défaut d'un rendez-vous.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {DURATIONS.map(d => (
              <button key={d} className="dur-btn" onClick={() => setDuration(d)} style={{
                padding: '10px 20px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                border: duration === d ? '2px solid #F97316' : '1.5px solid #F5EBE0',
                background: duration === d ? '#FFF7ED' : 'white',
                color: duration === d ? '#F97316' : '#78716C',
                transition: 'all 0.15s'
              }}>
                {d} min
              </button>
            ))}
          </div>
        </Section>

        {/* ── NOTIFICATIONS ── */}
        <Section title="Notifications" icon={ICONS.bell} iconBg="#FAE8FF" iconColor="#9333EA" delay={300}>
          {[
            { label: 'Notifications par email', hint: 'Recevez un email à chaque nouvelle réservation.', value: notifEmail, set: setNotifEmail },
            { label: 'Notifications par SMS', hint: 'Recevez un SMS à chaque nouvelle réservation. (bientôt disponible)', value: notifSms, set: setNotifSms, disabled: true },
          ].map(n => (
            <div key={n.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F9F5F0' }}>
              <div>
                <p style={{ margin: '0 0 3px', fontSize: 14, fontWeight: 600, color: n.disabled ? '#A8A29E' : '#1C1917' }}>{n.label}</p>
                <p style={{ margin: 0, fontSize: 12, color: '#A8A29E' }}>{n.hint}</p>
              </div>
              <Toggle checked={n.value} onChange={n.disabled ? () => {} : n.set} />
            </div>
          ))}
        </Section>

        {/* ── MESSAGE DE CONFIRMATION ── */}
        <Section title="Message de confirmation" icon={ICONS.message} iconBg="#F0FDF4" iconColor="#16A34A" delay={360}>
          <Field label="Message envoyé au client" hint="Ce message accompagne l'email de confirmation de réservation.">
            <textarea className="inp" value={confirmMsg} onChange={e => setConfirmMsg(e.target.value)}
              placeholder="Merci pour votre réservation ! Je vous attends avec plaisir. N'hésitez pas à me contacter si besoin."
              rows={4} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
            />
            <p style={{ margin: '6px 0 0', fontSize: 12, color: '#A8A29E' }}>{confirmMsg.length}/500 caractères</p>
          </Field>
        </Section>

        {/* ── MOT DE PASSE ── */}
        <Section title="Mot de passe" icon={ICONS.lock} iconBg="#FFF7ED" iconColor="#F97316" delay={420}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Mot de passe actuel', value: currentPw, set: setCurrentPw },
              { label: 'Nouveau mot de passe', value: newPw, set: setNewPw },
              { label: 'Confirmer le nouveau mot de passe', value: confirmPw, set: setConfirmPw },
            ].map(f => (
              <Field key={f.label} label={f.label}>
                <div style={{ position: 'relative' }}>
                  <input className="inp" type={showPw ? 'text' : 'password'} value={f.value} onChange={e => f.set(e.target.value)}
                    placeholder="••••••••" style={{ ...inputStyle, paddingRight: 42 }} />
                  <button onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#A8A29E', display: 'flex', padding: 0 }}>
                    <Icon d={showPw ? ICONS.eyeOff : ICONS.eye} size={16} />
                  </button>
                </div>
              </Field>
            ))}
            {pwError && <p style={{ margin: 0, fontSize: 13, color: '#DC2626', background: '#FFF1F2', padding: '10px 14px', borderRadius: 8, border: '1px solid #FECACA' }}>{pwError}</p>}
            {pwSaved && <p style={{ margin: 0, fontSize: 13, color: '#166534', background: '#F0FDF4', padding: '10px 14px', borderRadius: 8, border: '1px solid #BBF7D0' }}>✓ Mot de passe mis à jour !</p>}
            <button onClick={handlePasswordChange} className="cta-btn" disabled={pwSaving} style={{
              padding: '11px 20px', borderRadius: 10, fontSize: 13, fontWeight: 700,
              background: '#1C1917', color: 'white', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start'
            }}>
              {pwSaving ? 'Enregistrement…' : 'Changer le mot de passe'}
            </button>
          </div>
        </Section>

        {/* ── SAVE BUTTON ── */}
        <FadeSlide delay={480}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
            <button onClick={handleSave} className="cta-btn" disabled={saving} style={{
              padding: '12px 28px', borderRadius: 12, fontSize: 14, fontWeight: 700,
              background: saved ? '#16A34A' : '#F97316', color: 'white', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 9, transition: 'background 0.2s'
            }}>
              {saving ? (
                <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Enregistrement…</>
              ) : saved ? (
                <><Icon d={ICONS.check} size={16} stroke="white" /> Enregistré !</>
              ) : (
                <>Enregistrer les modifications <Icon d={ICONS.arrow} size={15} stroke="white" /></>
              )}
            </button>
          </div>
        </FadeSlide>

        {/* ── ZONE DE DANGER ── */}
        <FadeSlide delay={520}>
          <div style={{ background: 'white', borderRadius: 18, border: '1.5px solid #FECACA', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ padding: '20px 26px 16px', borderBottom: '1px solid #FFF1F2', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#FFF1F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon d={ICONS.trash} size={17} stroke="#DC2626" strokeWidth={2} />
              </div>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#DC2626' }}>Zone de danger</p>
            </div>
            <div style={{ padding: '22px 26px' }}>
              <p style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 600, color: '#1C1917' }}>Supprimer mon compte</p>
              <p style={{ margin: '0 0 16px', fontSize: 13, color: '#78716C', lineHeight: 1.6 }}>Cette action est irréversible. Tous vos rendez-vous et données seront supprimés définitivement.</p>
              <Field label={`Tapez votre username "@${profile?.username}" pour confirmer`}>
                <input className="inp" value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)}
                  placeholder={profile?.username} style={{ ...inputStyle, borderColor: deleteConfirm === username ? '#FCA5A5' : '#F5EBE0' }} />
              </Field>
              <button className="danger-btn" onClick={handleDelete} disabled={deleteConfirm !== username || deleting} style={{
                padding: '10px 20px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                border: '1.5px solid #FECACA', background: '#FFF1F2', color: '#DC2626',
                cursor: deleteConfirm === username ? 'pointer' : 'not-allowed',
                opacity: deleteConfirm === username ? 1 : 0.5
              }}>
                {deleting ? 'Suppression…' : 'Supprimer définitivement mon compte'}
              </button>
            </div>
          </div>
        </FadeSlide>

      </main>
    </div>
  )
}