'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useParams } from 'next/navigation'

const DAY_MAP = {
  monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6, sunday: 0
}

const DAY_LABELS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
const MONTH_LABELS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']

function generateSlots(start, end, duration) {
  const slots = []
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  let current = sh * 60 + sm
  const endMin = eh * 60 + em
  while (current + duration <= endMin) {
    const h = Math.floor(current / 60).toString().padStart(2, '0')
    const m = (current % 60).toString().padStart(2, '0')
    slots.push(`${h}:${m}`)
    current += duration
  }
  return slots
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

export default function BookingPage() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [availabilities, setAvailabilities] = useState([])
  const [takenSlots, setTakenSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)

  // Form
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [username])

  useEffect(() => {
    if (profile) loadTakenSlots()
  }, [profile, viewMonth, viewYear])

  const loadProfile = async () => {
    const { data: prof } = await supabase
      .from('profiles').select('*').eq('username', username).maybeSingle()
    if (!prof) { setNotFound(true); setLoading(false); return }
    setProfile(prof)

    const { data: avails } = await supabase
      .from('availabilities').select('*').eq('profile_id', prof.id)
    setAvailabilities(avails || [])
    setLoading(false)
  }

  const loadTakenSlots = async () => {
    const start = new Date(viewYear, viewMonth, 1).toISOString()
    const end = new Date(viewYear, viewMonth + 1, 0, 23, 59).toISOString()
    const { data } = await supabase
      .from('appointments')
      .select('starts_at')
      .eq('profile_id', profile.id)
      .gte('starts_at', start)
      .lte('starts_at', end)
      .eq('status', 'confirmed')
    setTakenSlots((data || []).map(a => a.starts_at))
  }

  const isDayAvailable = (date) => {
    const jsDay = date.getDay()
    return availabilities.some(a => DAY_MAP[a.day_of_week] === jsDay)
  }

  const getSlotsForDate = (date) => {
    const jsDay = date.getDay()
    const avail = availabilities.find(a => DAY_MAP[a.day_of_week] === jsDay)
    if (!avail) return []
    const allSlots = generateSlots(avail.start_time, avail.end_time, profile.duration_minutes)
    return allSlots.filter(slot => {
      const dt = new Date(date)
      const [h, m] = slot.split(':')
      dt.setHours(Number(h), Number(m), 0, 0)
      return !takenSlots.includes(dt.toISOString()) && dt > new Date()
    })
  }

  const handleBook = async () => {
  if (!clientName.trim()) return setFormError('Entre ton prénom et nom.')
  if (!clientEmail.trim() || !clientEmail.includes('@')) return setFormError('Entre un email valide.')
  setFormLoading(true)
  setFormError('')

  const [h, m] = selectedSlot.split(':')
  const startsAt = new Date(selectedDate)
  startsAt.setHours(Number(h), Number(m), 0, 0)

  const { error } = await supabase.from('appointments').insert({
    profile_id: profile.id,
    client_name: clientName,
    client_email: clientEmail,
    starts_at: startsAt.toISOString(),
    status: 'confirmed'
  })

  if (error) {
    setFormLoading(false)
    return setFormError('Erreur lors de la réservation. Réessaie.')
  }

  // ✅ Appel à l'API Resend après confirmation en base
  await fetch('/api/send-confirmation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_name: clientName,
      client_email: clientEmail,
      date: startsAt.toISOString(),
      time: selectedSlot,
    })
  })

  setFormLoading(false)
  setSuccess(true)
}

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 15,
    border: '1px solid #e2e8f0', outline: 'none', boxSizing: 'border-box',
    background: '#f8fafc', color: '#1e293b', fontFamily: 'inherit'
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', fontFamily: '-apple-system, sans-serif' }}>
      <p style={{ color: '#94a3b8', fontSize: 15 }}>Chargement…</p>
    </div>
  )

  if (notFound) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', fontFamily: '-apple-system, sans-serif' }}>
      <p style={{ fontSize: 48, margin: '0 0 16px' }}>🔍</p>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>Page introuvable</h1>
      <p style={{ color: '#64748b', fontSize: 15 }}>Le profil <strong>@{username}</strong> n'existe pas.</p>
    </div>
  )

  if (success) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', fontFamily: '-apple-system, sans-serif', padding: 24 }}>
      <div style={{ width: 64, height: 64, background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 10px', letterSpacing: '-0.5px' }}>RDV confirmé !</h1>
      <p style={{ color: '#64748b', fontSize: 15, textAlign: 'center', lineHeight: 1.7, maxWidth: 340, margin: '0 0 6px' }}>
        Ton rendez-vous avec <strong>{profile.full_name}</strong> est réservé pour le{' '}
        <strong>{selectedDate?.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à {selectedSlot}</strong>.
      </p>
      <p style={{ color: '#94a3b8', fontSize: 14, textAlign: 'center' }}>Un email de confirmation a été envoyé à <strong>{clientEmail}</strong>.</p>
    </div>
  )

  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay()
  const adjustedFirst = (firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1)

  const slots = selectedDate ? getSlotsForDate(selectedDate) : []

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>

      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #f1f5f9', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 28, height: 28, background: '#2563eb', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <span style={{ fontWeight: 700, fontSize: 16, color: '#0f172a' }}>RDVPro</span>
      </div>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '40px 24px', display: 'grid', gridTemplateColumns: selectedDate ? '1fr 1fr' : '1fr', gap: 24 }}>

        {/* Left — Profil + Calendrier */}
        <div>
          {/* Profil card */}
          <div style={{ background: 'white', borderRadius: 16, padding: '24px 28px', border: '1px solid #f1f5f9', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: profile.bio ? 12 : 0 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: '#2563eb', flexShrink: 0 }}>
                {profile.full_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#0f172a' }}>{profile.full_name}</h1>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: '#2563eb', fontWeight: 500 }}>{profile.service_name}</p>
              </div>
            </div>
            {profile.bio && <p style={{ margin: '12px 0 0', fontSize: 14, color: '#64748b', lineHeight: 1.65 }}>{profile.bio}</p>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span style={{ fontSize: 13, color: '#64748b' }}>Durée : <strong>{profile.duration_minutes < 60 ? `${profile.duration_minutes} min` : profile.duration_minutes === 60 ? '1h' : profile.duration_minutes === 90 ? '1h30' : '2h'}</strong></span>
            </div>
          </div>

          {/* Calendrier */}
          <div style={{ background: 'white', borderRadius: 16, padding: '24px 28px', border: '1px solid #f1f5f9' }}>
            {/* Nav mois */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <button onClick={() => {
                if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
                else setViewMonth(m => m - 1)
                setSelectedDate(null); setSelectedSlot(null)
              }} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#64748b', fontSize: 16 }}>‹</button>

              <span style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>
                {MONTH_LABELS[viewMonth]} {viewYear}
              </span>

              <button onClick={() => {
                if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) }
                else setViewMonth(m => m + 1)
                setSelectedDate(null); setSelectedSlot(null)
              }} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#64748b', fontSize: 16 }}>›</button>
            </div>

            {/* Jours de la semaine */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
              {['L','M','M','J','V','S','D'].map((d, i) => (
                <div key={i} style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#94a3b8', padding: '4px 0' }}>{d}</div>
              ))}
            </div>

            {/* Grille jours */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
              {Array.from({ length: adjustedFirst }).map((_, i) => <div key={`e-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1
                const date = new Date(viewYear, viewMonth, day)
                const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate())
                const available = !isPast && isDayAvailable(date)
                const isSelected = selectedDate?.toDateString() === date.toDateString()
                const isToday = date.toDateString() === today.toDateString()

                return (
                  <button key={day} disabled={!available}
                    onClick={() => { setSelectedDate(date); setSelectedSlot(null) }}
                    style={{
                      padding: '8px 4px', borderRadius: 8, border: isSelected ? '2px solid #2563eb' : '1px solid transparent',
                      background: isSelected ? '#eff6ff' : isToday ? '#f0fdf4' : 'transparent',
                      color: available ? (isSelected ? '#2563eb' : '#0f172a') : '#cbd5e1',
                      cursor: available ? 'pointer' : 'not-allowed',
                      fontSize: 13, fontWeight: isSelected ? 700 : isToday ? 600 : 400,
                      transition: 'all 0.15s'
                    }}>
                    {day}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right — Créneaux + Formulaire */}
        {selectedDate && (
          <div>
            {/* Créneaux */}
            <div style={{ background: 'white', borderRadius: 16, padding: '24px 28px', border: '1px solid #f1f5f9', marginBottom: 20 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h2>
              <p style={{ margin: '0 0 16px', fontSize: 13, color: '#94a3b8' }}>{slots.length} créneau{slots.length !== 1 ? 'x' : ''} disponible{slots.length !== 1 ? 's' : ''}</p>

              {slots.length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center' }}>
                  <p style={{ fontSize: 32, margin: '0 0 8px' }}>😔</p>
                  <p style={{ fontSize: 14, color: '#94a3b8' }}>Plus de créneaux disponibles ce jour.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {slots.map(slot => (
                    <button key={slot} onClick={() => setSelectedSlot(slot)} style={{
                      padding: '10px 8px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                      border: selectedSlot === slot ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      background: selectedSlot === slot ? '#eff6ff' : 'white',
                      color: selectedSlot === slot ? '#2563eb' : '#374151',
                      transition: 'all 0.15s'
                    }}>{slot}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Formulaire */}
            {selectedSlot && (
              <div style={{ background: 'white', borderRadius: 16, padding: '24px 28px', border: '1px solid #f1f5f9' }}>
                <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Tes informations</h2>
                <p style={{ margin: '0 0 20px', fontSize: 13, color: '#94a3b8' }}>
                  RDV le {selectedDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à <strong style={{ color: '#2563eb' }}>{selectedSlot}</strong>
                </p>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>Prénom et nom</label>
                  <input placeholder="Marie Dupont" value={clientName} onChange={e => setClientName(e.target.value)} style={inputStyle} />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>Email</label>
                  <input type="email" placeholder="marie@email.com" value={clientEmail} onChange={e => setClientEmail(e.target.value)} style={inputStyle} />
                </div>

                {formError && <p style={{ margin: '0 0 14px', fontSize: 14, color: '#ef4444' }}>{formError}</p>}

                <button onClick={handleBook} disabled={formLoading} style={{
                  width: '100%', padding: '13px 0', borderRadius: 8, fontSize: 15, fontWeight: 700,
                  background: formLoading ? '#93c5fd' : '#2563eb', color: 'white', border: 'none',
                  cursor: formLoading ? 'not-allowed' : 'pointer'
                }}>
                  {formLoading ? 'Réservation en cours…' : 'Confirmer le rendez-vous →'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}