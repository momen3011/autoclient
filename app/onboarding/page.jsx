'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'
import { useParams } from 'next/navigation'

const DAYS_FR   = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi']
const MONTHS_FR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']

function generateSlots(startH, endH, duration) {
  const slots = []
  let [h, m] = startH.split(':').map(Number)
  const [eh, em] = endH.split(':').map(Number)
  const endTotal = eh * 60 + em
  while (h * 60 + m + duration <= endTotal) {
    slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`)
    m += duration
    if (m >= 60) { h += Math.floor(m / 60); m = m % 60 }
  }
  return slots
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

const Icon = ({ d, size = 16, stroke = 'currentColor', strokeWidth = 1.75 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p,i) => <path key={i} d={p}/>) : <path d={d}/>}
  </svg>
)

const ICONS = {
  arrowL: 'M19 12H5M12 19l-7-7 7-7',
  arrowR: 'M5 12h14M12 5l7 7-7 7',
  clock:  ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  cal:    ['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18'],
  check:  'M20 6L9 17l-5-5',
  user:   ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  mail:   ['M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z','M22 6l-10 7L2 6'],
  phone:  'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
  msg:    ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  share:  ['M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8','M16 6l-4-4-4 4','M12 2v13'],
}

const SPECIALTIES = [
  {id:'coach',label:'Coach',emoji:'💪'},{id:'psy',label:'Psychologue',emoji:'🧠'},
  {id:'kine',label:'Kiné',emoji:'🦴'},{id:'medecin',label:'Médecin',emoji:'🩺'},
  {id:'avocat',label:'Avocat',emoji:'⚖️'},{id:'comptable',label:'Comptable',emoji:'📊'},
  {id:'coiffeur',label:'Coiffeur',emoji:'✂️'},{id:'consultant',label:'Consultant',emoji:'💼'},
  {id:'prof',label:'Professeur',emoji:'📚'},{id:'autre',label:'Autre',emoji:'✨'},
]

export default function BookingPage() {
  const { username } = useParams()

  const [profile,     setProfile]     = useState(null)
  const [bookedSlots, setBookedSlots] = useState([])
  const [loading,     setLoading]     = useState(true)
  const [notFound,    setNotFound]    = useState(false)

  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)

  // Mobile: 'calendar' | 'slots' | 'form' | 'success'
  // Desktop: flows inline
  const [step,         setStep]        = useState('calendar')
  const [clientName,   setClientName]  = useState('')
  const [clientEmail,  setClientEmail] = useState('')
  const [clientPhone,  setClientPhone] = useState('')
  const [note,         setNote]        = useState('')
  const [submitting,   setSubmitting]  = useState(false)

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('profiles').select('*').eq('username', username).maybeSingle()
      if (!data) { setNotFound(true); setLoading(false); return }
      setProfile(data)
      const { data: appts } = await supabase.from('appointments').select('date, time')
        .eq('profile_id', data.id).in('status', ['confirmed','pending'])
      setBookedSlots(appts || [])
      setLoading(false)
    }
    load()
  }, [username])

  const today       = new Date(); today.setHours(0,0,0,0)
  const year        = currentMonth.getFullYear()
  const month       = currentMonth.getMonth()
  const firstDay    = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const offset      = (firstDay + 6) % 7

  function isDayAvailable(date) {
    if (date < today) return false
    const dayName = DAYS_FR[date.getDay()]
    const dispo   = profile?.availability?.[dayName]
    return dispo?.enabled === true || dispo?.enabled === 'true'
  }

  function getSlots(date) {
    if (!date || !profile) return []
    const dayName = DAYS_FR[date.getDay()]
    const dispo   = profile.availability?.[dayName]
    if (!dispo?.enabled) return []
    const all     = generateSlots(dispo.start, dispo.end, profile.appointment_duration || 30)
    const dateStr = date.toISOString().split('T')[0]
    return all.map(t => ({ time: t, booked: bookedSlots.some(b => b.date === dateStr && b.time === t) }))
  }

  const slots   = selectedDate ? getSlots(selectedDate) : []
  const specialty = SPECIALTIES.find(s => s.id === profile?.specialty)
  const initials  = profile?.full_name?.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase() || '?'
  const dateLabel = selectedDate
    ? new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(selectedDate)
    : ''

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    const dateStr = selectedDate.toISOString().split('T')[0]
    await supabase.from('appointments').insert({
      profile_id: profile.id, client_name: clientName,
      client_email: clientEmail, client_phone: clientPhone,
      note, date: dateStr, time: selectedTime,
      duration: profile.appointment_duration, status: 'pending',
    })
    setBookedSlots(b => [...b, { date: dateStr, time: selectedTime }])
    setSubmitting(false)
    setStep('success')
  }

  function pickDate(date) {
    setSelectedDate(date)
    setSelectedTime(null)
    setStep('slots')  // mobile: go to slots view
  }

  if (loading) return (
    <div style={{ minHeight:'100dvh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FFFBF7' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ width:40, height:40, border:'3px solid #FED7AA', borderTopColor:'#F97316', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }} />
        <p style={{ color:'#A8A29E', fontSize:14, margin:0 }}>Chargement…</p>
      </div>
    </div>
  )

  if (notFound) return (
    <div style={{ minHeight:'100dvh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FFFBF7', flexDirection:'column', gap:12, padding:24 }}>
      <div style={{ fontSize:56 }}>🔍</div>
      <h2 style={{ margin:0, fontSize:20, fontWeight:800, color:'#1C1917', textAlign:'center' }}>Page introuvable</h2>
      <p style={{ margin:0, color:'#A8A29E', textAlign:'center', fontSize:14 }}>Ce professionnel n'existe pas.</p>
    </div>
  )

  return (
    <div style={{ minHeight:'100dvh', background:'#FFFBF7', fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes spin     { to { transform: rotate(360deg); } }
        @keyframes fadeUp   { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp  { from { opacity:0; transform:translateY(40px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounceIn { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.12)} 100%{transform:scale(1);opacity:1} }
        @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        .fade-up  { animation: fadeUp  0.35s cubic-bezier(0.16,1,0.3,1) both; }
        .slide-up { animation: slideUp 0.4s  cubic-bezier(0.16,1,0.3,1) both; }
        .inp:focus { border-color:#F97316 !important; box-shadow:0 0 0 3px rgba(249,115,22,0.12) !important; }
        .day-btn  { transition: all 0.15s; -webkit-tap-highlight-color: transparent; }
        .day-btn:active:not(:disabled) { transform: scale(0.92); }
        .slot-btn { transition: all 0.15s; -webkit-tap-highlight-color: transparent; }
        .slot-btn:active:not(:disabled) { transform: scale(0.95); background: #FFF7ED !important; }
        .cta-btn  { transition: opacity 0.15s, transform 0.15s; -webkit-tap-highlight-color: transparent; }
        .cta-btn:active { opacity:0.82; transform: scale(0.98); }
        .back-btn { -webkit-tap-highlight-color: transparent; }
        .back-btn:active { opacity:0.7; }

        /* ── MOBILE BOTTOM SHEET ── */
        .bottom-sheet {
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 50;
          background: white; border-radius: 20px 20px 0 0;
          box-shadow: 0 -8px 32px rgba(0,0,0,0.12);
          padding: 8px 0 0;
          max-height: 85dvh; overflow-y: auto;
          animation: slideUp 0.35s cubic-bezier(0.16,1,0.3,1) both;
        }
        .sheet-handle {
          width: 40px; height: 4px; background: #E7E5E4; border-radius: 2px;
          margin: 0 auto 16px;
        }
        .sheet-overlay {
          position: fixed; inset: 0; z-index: 40;
          background: rgba(0,0,0,0.3); backdrop-filter: blur(2px);
          animation: fadeUp 0.2s ease both;
        }

        /* ── DESKTOP: hide bottom sheet, show inline ── */
        @media (min-width: 640px) {
          .mobile-only  { display: none !important; }
          .desktop-only { display: block !important; }
          .desktop-flex { display: flex !important; }
          .desktop-grid { display: grid !important; }
        }
        @media (max-width: 639px) {
          .desktop-only { display: none !important; }
          .desktop-flex { display: none !important; }
          .desktop-grid { display: none !important; }
        }
      `}</style>

      {/* ── HERO ── */}
      <div style={{ background:'linear-gradient(135deg,#FF8C42 0%,#F97316 55%,#EA6C00 100%)', padding:'40px 20px 64px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-50, right:-50, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }} />
        <div style={{ position:'absolute', bottom:-30, left:-30, width:140, height:140, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }} />
        <div style={{ maxWidth:560, margin:'0 auto', textAlign:'center', position:'relative' }}>
          <div style={{ width:76, height:76, borderRadius:'50%', background:'rgba(255,255,255,0.2)', border:'3px solid rgba(255,255,255,0.4)', margin:'0 auto 14px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, fontWeight:800, color:'white' }}>
            {initials}
          </div>
          <h1 style={{ margin:'0 0 8px', fontSize:22, fontWeight:800, color:'white', letterSpacing:'-0.5px' }}>{profile.full_name}</h1>
          {specialty && (
            <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.2)', borderRadius:20, padding:'5px 12px', marginBottom:6 }}>
              <span style={{ fontSize:14 }}>{specialty.emoji}</span>
              <span style={{ fontSize:12, fontWeight:600, color:'white' }}>{specialty.label}</span>
            </div>
          )}
          <p style={{ margin:'8px 0 0', fontSize:13, color:'rgba(255,255,255,0.8)' }}>
            Réservation en ligne · <strong style={{color:'white'}}>{profile.appointment_duration} min</strong>
          </p>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ maxWidth:600, margin:'-32px auto 80px', padding:'0 16px' }}>
        <div className="fade-up" style={{ background:'white', borderRadius:20, border:'1.5px solid #F5EBE0', boxShadow:'0 6px 32px rgba(0,0,0,0.08)', overflow:'hidden' }}>

          {/* ══════════ SUCCESS ══════════ */}
          {step === 'success' && (
            <div style={{ padding:'40px 24px', textAlign:'center' }}>
              <div style={{ fontSize:64, animation:'bounceIn 0.6s cubic-bezier(0.16,1,0.3,1) both, float 3s ease-in-out 0.7s infinite', display:'inline-block', marginBottom:20 }}>🎉</div>
              <h2 style={{ margin:'0 0 8px', fontSize:22, fontWeight:800, color:'#1C1917', letterSpacing:'-0.5px' }}>Rendez-vous confirmé !</h2>
              <p style={{ margin:'0 0 4px', fontSize:15, color:'#78716C' }}>
                <strong style={{color:'#F97316'}}>{dateLabel}</strong> à <strong style={{color:'#F97316'}}>{selectedTime}</strong>
              </p>
              <p style={{ margin:'0 0 28px', fontSize:13, color:'#A8A29E' }}>Confirmation envoyée à <strong>{clientEmail}</strong></p>

              {/* Recap card */}
              <div style={{ background:'#FFF7ED', borderRadius:14, border:'1px solid #FED7AA', padding:'16px', marginBottom:24, textAlign:'left' }}>
                {[
                  ['Professionnel', profile.full_name],
                  ['Date', dateLabel],
                  ['Heure', selectedTime],
                  ['Durée', `${profile.appointment_duration} min`],
                ].map(([l,v]) => (
                  <div key={l} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderBottom:'1px solid #FED7AA' }}>
                    <span style={{ fontSize:13, color:'#A8A29E' }}>{l}</span>
                    <span style={{ fontSize:13, fontWeight:600, color:'#1C1917' }}>{v}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => { setStep('calendar'); setSelectedDate(null); setSelectedTime(null); setClientName(''); setClientEmail(''); setClientPhone(''); setNote('') }}
                className="cta-btn" style={{ padding:'13px 28px', borderRadius:12, fontSize:14, fontWeight:700, background:'#F97316', color:'white', border:'none', cursor:'pointer' }}>
                Prendre un autre RDV
              </button>
            </div>
          )}

          {/* ══════════ CALENDAR ══════════ */}
          {(step === 'calendar' || step === 'slots') && (
            <div style={{ padding:'24px 20px' }}>
              <p style={{ margin:'0 0 18px', fontSize:13, fontWeight:700, color:'#44403C', display:'flex', alignItems:'center', gap:8 }}>
                <Icon d={ICONS.cal} size={14} stroke="#F97316" /> Choisissez une date
              </p>

              {/* Month nav */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                <button onClick={() => setCurrentMonth(new Date(year, month-1, 1))}
                  style={{ width:40, height:40, minWidth:40, borderRadius:10, border:'1.5px solid #F5EBE0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon d={ICONS.arrowL} size={14} stroke="#78716C" />
                </button>
                <span style={{ fontSize:15, fontWeight:700, color:'#1C1917' }}>{MONTHS_FR[month]} {year}</span>
                <button onClick={() => setCurrentMonth(new Date(year, month+1, 1))}
                  style={{ width:40, height:40, minWidth:40, borderRadius:10, border:'1.5px solid #F5EBE0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon d={ICONS.arrowR} size={14} stroke="#78716C" />
                </button>
              </div>

              {/* Day headers */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:3, marginBottom:6 }}>
                {['Lu','Ma','Me','Je','Ve','Sa','Di'].map(d => (
                  <div key={d} style={{ textAlign:'center', fontSize:11, fontWeight:700, color:'#A8A29E', padding:'3px 0' }}>{d}</div>
                ))}
              </div>

              {/* Days grid */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:3 }}>
                {Array.from({length:offset}).map((_,i) => <div key={`e${i}`}/>)}
                {Array.from({length:daysInMonth}).map((_,i) => {
                  const date      = new Date(year, month, i+1)
                  const available = isDayAvailable(date)
                  const isToday   = isSameDay(date, today)
                  const selected  = selectedDate && isSameDay(date, selectedDate)
                  return (
                    <button key={i} className="day-btn" disabled={!available} onClick={() => pickDate(date)} style={{
                      aspectRatio:'1', borderRadius:10, border: selected ? '2px solid #F97316' : isToday ? '2px solid #FED7AA' : '1.5px solid transparent',
                      background: selected ? '#F97316' : isToday ? '#FFF7ED' : 'transparent',
                      color: selected ? 'white' : available ? '#1C1917' : '#D4CEC9',
                      fontWeight: selected || isToday ? 700 : 400, fontSize:14, cursor: available ? 'pointer' : 'default',
                      minHeight:40,  // 40px touch target
                    }}>
                      {i+1}
                    </button>
                  )
                })}
              </div>

              {/* ── DESKTOP: inline slots below calendar ── */}
              <div className="desktop-only" style={{ display:'none' }}>
                {selectedDate && (
                  <div style={{ marginTop:24, paddingTop:20, borderTop:'1px solid #F5EBE0' }}>
                    <p style={{ margin:'0 0 12px', fontSize:13, fontWeight:700, color:'#44403C', display:'flex', alignItems:'center', gap:8 }}>
                      <Icon d={ICONS.clock} size={14} stroke="#F97316" /> {dateLabel}
                    </p>
                    {slots.length === 0
                      ? <p style={{ fontSize:14, color:'#A8A29E', fontStyle:'italic' }}>Aucun créneau disponible.</p>
                      : (
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
                          {slots.map(({ time, booked }) => (
                            <button key={time} className="slot-btn" disabled={booked} onClick={() => setSelectedTime(time)} style={{
                              padding:'10px 6px', borderRadius:10, fontSize:13, fontWeight:600, cursor: booked ? 'not-allowed' : 'pointer',
                              border: selectedTime === time ? '2px solid #F97316' : '1.5px solid #F5EBE0',
                              background: booked ? '#F9F5F0' : selectedTime === time ? '#FFF7ED' : 'white',
                              color: booked ? '#C4B9B0' : selectedTime === time ? '#F97316' : '#44403C',
                              textDecoration: booked ? 'line-through' : 'none',
                              minHeight: 44,
                            }}>
                              {time}
                            </button>
                          ))}
                        </div>
                      )
                    }
                    {selectedTime && (
                      <button onClick={() => setStep('form')} className="cta-btn" style={{ marginTop:20, width:'100%', padding:'14px', borderRadius:14, fontSize:15, fontWeight:700, background:'#F97316', color:'white', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
                        Continuer — {dateLabel} à {selectedTime} <Icon d={ICONS.arrowR} size={15} stroke="white" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════ DESKTOP FORM (inline) ══════════ */}
          {step === 'form' && (
            <div className="desktop-only" style={{ display:'none', padding:'24px 20px' }}>
              <button onClick={() => setStep('calendar')} className="back-btn" style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', cursor:'pointer', color:'#78716C', fontSize:13, fontWeight:600, marginBottom:18, padding:0 }}>
                <Icon d={ICONS.arrowL} size={13} stroke="#78716C" /> Modifier le créneau
              </button>
              <div style={{ background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'12px 16px', marginBottom:20, display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:34, height:34, borderRadius:9, background:'#F97316', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Icon d={ICONS.cal} size={16} stroke="white" strokeWidth={2} />
                </div>
                <div>
                  <p style={{ margin:0, fontSize:14, fontWeight:700, color:'#1C1917' }}>{dateLabel} à {selectedTime}</p>
                  <p style={{ margin:0, fontSize:12, color:'#A8A29E' }}>avec {profile.full_name} · {profile.appointment_duration} min</p>
                </div>
              </div>
              <FormFields {...{clientName,setClientName,clientEmail,setClientEmail,clientPhone,setClientPhone,note,setNote,submitting,handleSubmit}} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ textAlign:'center', marginTop:16, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
          <div style={{ width:18, height:18, background:'#F97316', borderRadius:5, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Icon d={ICONS.cal} size={10} stroke="white" strokeWidth={2.2} />
          </div>
          <span style={{ fontSize:12, color:'#A8A29E' }}>Propulsé par <strong style={{color:'#F97316'}}>RDVPro</strong></span>
          <span style={{ color:'#D4CEC9', fontSize:12 }}>·</span>
          <a href="/" target="_blank" style={{ fontSize:12, color:'#A8A29E', textDecoration:'none', fontWeight:600 }}>Créer votre page gratuite</a>
        </div>
      </div>

      {/* ══════════ MOBILE: BOTTOM SHEET — SLOTS ══════════ */}
      {step === 'slots' && selectedDate && (
        <>
          <div className="sheet-overlay mobile-only" onClick={() => setStep('calendar')} />
          <div className="bottom-sheet mobile-only">
            <div className="sheet-handle" />
            <div style={{ padding:'0 20px 32px' }}>
              <p style={{ margin:'0 0 14px', fontSize:14, fontWeight:700, color:'#1C1917', display:'flex', alignItems:'center', gap:8 }}>
                <Icon d={ICONS.clock} size={15} stroke="#F97316" />
                {dateLabel}
              </p>
              {slots.length === 0
                ? <p style={{ fontSize:14, color:'#A8A29E', fontStyle:'italic', textAlign:'center', padding:'24px 0' }}>Aucun créneau disponible.</p>
                : (
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
                    {slots.map(({ time, booked }) => (
                      <button key={time} className="slot-btn" disabled={booked}
                        onClick={() => { setSelectedTime(time); setStep('form') }}
                        style={{
                          padding:'14px 8px', borderRadius:12, fontSize:14, fontWeight:600,
                          cursor: booked ? 'not-allowed' : 'pointer', minHeight:52,
                          border: '1.5px solid #F5EBE0',
                          background: booked ? '#F9F5F0' : 'white',
                          color: booked ? '#C4B9B0' : '#44403C',
                          textDecoration: booked ? 'line-through' : 'none',
                        }}>
                        {time}
                      </button>
                    ))}
                  </div>
                )
              }
            </div>
          </div>
        </>
      )}

      {/* ══════════ MOBILE: BOTTOM SHEET — FORM ══════════ */}
      {step === 'form' && (
        <>
          <div className="sheet-overlay mobile-only" onClick={() => setStep('slots')} />
          <div className="bottom-sheet mobile-only" style={{ maxHeight:'92dvh' }}>
            <div className="sheet-handle" />
            <div style={{ padding:'0 20px 40px' }}>
              {/* Recap pill */}
              <div style={{ display:'flex', alignItems:'center', gap:10, background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'10px 14px', marginBottom:20 }}>
                <div style={{ width:32, height:32, borderRadius:8, background:'#F97316', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Icon d={ICONS.cal} size={15} stroke="white" strokeWidth={2} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:700, color:'#1C1917', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{dateLabel} à {selectedTime}</p>
                  <p style={{ margin:0, fontSize:12, color:'#A8A29E' }}>{profile.appointment_duration} min · {profile.full_name}</p>
                </div>
                <button onClick={() => setStep('slots')} className="back-btn" style={{ background:'none', border:'none', cursor:'pointer', padding:4, flexShrink:0 }}>
                  <Icon d={ICONS.arrowL} size={16} stroke="#A8A29E" />
                </button>
              </div>
              <FormFields {...{clientName,setClientName,clientEmail,setClientEmail,clientPhone,setClientPhone,note,setNote,submitting,handleSubmit}} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ── Shared form component ─────────────────────────────────────────────────
function FormFields({ clientName,setClientName,clientEmail,setClientEmail,clientPhone,setClientPhone,note,setNote,submitting,handleSubmit }) {
  const inputStyle = {
    width:'100%', padding:'13px 16px 13px 44px', borderRadius:12,
    border:'1.5px solid #F5EBE0', fontSize:15, color:'#1C1917',
    background:'white', outline:'none', fontFamily:'inherit',
  }
  const Icon = ({ d, size=16, stroke='currentColor', strokeWidth=1.75 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {Array.isArray(d) ? d.map((p,i)=><path key={i} d={p}/>) : <path d={d}/>}
    </svg>
  )
  const ICONS = {
    user:  ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
    mail:  ['M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z','M22 6l-10 7L2 6'],
    phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
    check: 'M20 6L9 17l-5-5',
  }
  return (
    <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:12 }}>
      <p style={{ margin:'0 0 4px', fontSize:13, fontWeight:700, color:'#44403C' }}>Vos informations</p>
      <div style={{ position:'relative' }}>
        <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
          <Icon d={ICONS.user} size={16} stroke="#A8A29E" />
        </div>
        <input className="inp" required value={clientName} onChange={e=>setClientName(e.target.value)}
          placeholder="Votre nom complet" style={inputStyle} autoComplete="name" />
      </div>
      <div style={{ position:'relative' }}>
        <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
          <Icon d={ICONS.mail} size={16} stroke="#A8A29E" />
        </div>
        <input className="inp" required type="email" value={clientEmail} onChange={e=>setClientEmail(e.target.value)}
          placeholder="Votre email" style={inputStyle} autoComplete="email" inputMode="email" />
      </div>
      <div style={{ position:'relative' }}>
        <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
          <Icon d={ICONS.phone} size={16} stroke="#A8A29E" />
        </div>
        <input className="inp" type="tel" value={clientPhone} onChange={e=>setClientPhone(e.target.value)}
          placeholder="Téléphone (optionnel)" style={inputStyle} autoComplete="tel" inputMode="tel" />
      </div>
      <textarea className="inp" value={note} onChange={e=>setNote(e.target.value)}
        placeholder="Message (optionnel)" rows={3}
        style={{ ...inputStyle, paddingLeft:16, resize:'none', lineHeight:1.6 }} />
      <button type="submit" disabled={submitting} className="cta-btn" style={{
        padding:'15px', borderRadius:14, fontSize:15, fontWeight:700, minHeight:52,
        background:'#F97316', color:'white', border:'none', cursor: submitting ? 'wait' : 'pointer',
        display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginTop:4
      }}>
        {submitting
          ? <><div style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/> Confirmation…</>
          : <><Icon d={ICONS.check} size={16} stroke="white" strokeWidth={2.5}/> Confirmer le rendez-vous</>
        }
      </button>
    </form>
  )
}