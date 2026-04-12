'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useParams } from 'next/navigation'

// ── UTILS ──────────────────────────────────────────────────────────────────
const DAYS_FR    = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi']
const MONTHS_FR  = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']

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
  arrowL:  'M19 12H5M12 19l-7-7 7-7',
  arrowR:  'M5 12h14M12 5l7 7-7 7',
  clock:   ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  cal:     ['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18'],
  check:   'M20 6L9 17l-5-5',
  user:    ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  mail:    ['M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z','M22 6l-10 7L2 6'],
  phone:   'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
  share:   ['M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8','M16 6l-4-4-4 4','M12 2v13'],
  sparkle: ['M12 3l1.5 4.5H18l-3.75 2.75 1.5 4.5L12 12l-3.75 2.75 1.5-4.5L6 7.5h4.5z'],
}

const inputStyle = {
  width: '100%', padding: '13px 16px 13px 44px', borderRadius: 12,
  border: '1.5px solid #F5EBE0', fontSize: 15, color: '#1C1917',
  background: 'white', outline: 'none', fontFamily: 'inherit',
  transition: 'border-color 0.15s, box-shadow 0.15s'
}

// ── MAIN COMPONENT ────────────────────────────────────────────────────────
export default function BookingPage() {
  const { username } = useParams()

  const [profile,       setProfile]       = useState(null)
  const [bookedSlots,   setBookedSlots]   = useState([])
  const [loading,       setLoading]       = useState(true)
  const [notFound,      setNotFound]      = useState(false)

  const [currentMonth,  setCurrentMonth]  = useState(new Date())
  const [selectedDate,  setSelectedDate]  = useState(null)
  const [selectedTime,  setSelectedTime]  = useState(null)

  const [step,          setStep]          = useState('calendar') // calendar | form | success
  const [clientName,    setClientName]    = useState('')
  const [clientEmail,   setClientEmail]   = useState('')
  const [clientPhone,   setClientPhone]   = useState('')
  const [note,          setNote]          = useState('')
  const [submitting,    setSubmitting]    = useState(false)
  const [copied,        setCopied]        = useState(false)

  // ── FETCH PROFILE ────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle()
      if (!data) { setNotFound(true); setLoading(false); return }

      // fetch availabilities
      const { data: avails } = await supabase
        .from('availabilities')
        .select('*')
        .eq('profile_id', data.id)
        console.log('=== avails ===', avails)
        console.log('=== profile_id ===', data.id)  

      // convert to format the calendar expects
      const availabilityMap = {}
      const DAYS_MAP = {
        'Lundi': 'Lundi', 'Mardi': 'Mardi', 'Mercredi': 'Mercredi',
        'Jeudi': 'Jeudi', 'Vendredi': 'Vendredi', 'Samedi': 'Samedi', 'Dimanche': 'Dimanche'
      }
     const EN_TO_FR = {
  'monday': 'Lundi', 'tuesday': 'Mardi', 'wednesday': 'Mercredi',
  'thursday': 'Jeudi', 'friday': 'Vendredi', 'saturday': 'Samedi', 'sunday': 'Dimanche'
}
;(avails || []).forEach(a => {
  const dayFr = EN_TO_FR[a.day_of_week]
  if (dayFr) {
    availabilityMap[dayFr] = {
      enabled: true,
      start: a.start_time.slice(0, 5),
      end: a.end_time.slice(0, 5)
    }
  }
})

      setProfile({ ...data, availability: availabilityMap })

      // fetch booked appointments
      const { data: appts } = await supabase
        .from('appointments')
        .select('starts_at')
        .eq('profile_id', data.id)
        .in('status', ['confirmed', 'pending'])

      // convert starts_at to date/time format
      const slots = (appts || []).map(a => ({
        date: new Date(a.starts_at).toISOString().split('T')[0],
        time: new Date(a.starts_at).toTimeString().slice(0, 5)
      }))
      setBookedSlots(slots)
      setLoading(false)
    }
    load()
  }, [username])

  // ── CALENDAR HELPERS ─────────────────────────────────────────────────────
  const today       = new Date(); today.setHours(0,0,0,0)
  const year        = currentMonth.getFullYear()
  const month       = currentMonth.getMonth()
  const firstDay    = new Date(year, month, 1).getDay() // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // shift so week starts Monday
  const offset      = (firstDay + 6) % 7

  function isDayAvailable(date) {
  if (date < today) return false
  const dayName = DAYS_FR[date.getDay()]
  const dispo = profile?.availability?.[dayName]
  console.log(dayName, dispo)  // ← vérifie ce qui sort dans la console
  return dispo?.enabled === true
}

  // ── SLOT HELPERS ─────────────────────────────────────────────────────────
  function getSlots(date) {
    if (!date || !profile) return []
    const dayName = DAYS_FR[date.getDay()]
    const dispo   = profile.availability?.[dayName]
    if (!dispo?.enabled) return []
    const all = generateSlots(dispo.start, dispo.end, profile.duration_minutes || 30)
    const dateStr = date.toISOString().split('T')[0]
    return all.map(t => ({
      time: t,
      booked: bookedSlots.some(b => b.date === dateStr && b.time === t)
    }))
  }

  const slots = selectedDate ? getSlots(selectedDate) : []

  // ── SUBMIT ───────────────────────────────────────────────────────────────
 async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    const [h, m] = selectedTime.split(':').map(Number)
    const startsAt = new Date(selectedDate)
    startsAt.setHours(h, m, 0, 0)

    await supabase.from('appointments').insert({
      profile_id:   profile.id,
      client_name:  clientName,
      client_email: clientEmail,
      starts_at:    startsAt.toISOString(),
      status:       'confirmed',
    })
    // optimistic: mark slot as booked
   const dateStr = selectedDate.toISOString().split('T')[0]
    setBookedSlots(b => [...b, { date: dateStr, time: selectedTime }])
    setSubmitting(false)
    setStep('success')
  }

  // ── INITIALS ─────────────────────────────────────────────────────────────
  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase()
    : '?'

  const specialty = profile?.specialty
    ? [{ id:'coach',label:'Coach',emoji:'💪'},{id:'psy',label:'Psychologue',emoji:'🧠'},{id:'kine',label:'Kiné',emoji:'🦴'},{id:'medecin',label:'Médecin',emoji:'🩺'},{id:'avocat',label:'Avocat',emoji:'⚖️'},{id:'comptable',label:'Comptable',emoji:'📊'},{id:'coiffeur',label:'Coiffeur',emoji:'✂️'},{id:'consultant',label:'Consultant',emoji:'💼'},{id:'prof',label:'Professeur',emoji:'📚'},{id:'autre',label:'Autre',emoji:'✨'}]
        .find(s => s.id === profile.specialty)
    : null

  // ── LOADING / 404 ────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FFFBF7' }}>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
        <div style={{ width:44, height:44, border:'3px solid #FED7AA', borderTopColor:'#F97316', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <p style={{ color:'#A8A29E', fontSize:14 }}>Chargement…</p>
      </div>
    </div>
  )

  if (notFound) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FFFBF7', flexDirection:'column', gap:16 }}>
      <div style={{ fontSize:64 }}>🔍</div>
      <h2 style={{ margin:0, fontSize:22, fontWeight:800, color:'#1C1917' }}>Page introuvable</h2>
      <p style={{ margin:0, color:'#A8A29E' }}>Ce professionnel n'existe pas ou a supprimé son compte.</p>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', background:'#FFFBF7', fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeUp  { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounceIn{ 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.15)} 100%{transform:scale(1);opacity:1} }
        @keyframes float   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        .fade-up    { animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both; }
        .inp:focus  { border-color: #F97316 !important; box-shadow: 0 0 0 3px rgba(249,115,22,0.12) !important; }
        .slot-btn   { transition: all 0.15s; }
        .slot-btn:hover:not(:disabled) { border-color: #F97316 !important; background: #FFF7ED !important; transform: translateY(-1px); }
        .day-btn    { transition: all 0.15s; }
        .day-btn:hover:not(:disabled) { background: #FFF7ED !important; }
        .cta-btn    { transition: opacity 0.15s, transform 0.15s; }
        .cta-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .share-btn  { transition: all 0.15s; }
        .share-btn:hover { background: #FFF7ED !important; border-color: #FED7AA !important; }
      `}</style>

      {/* ── HERO HEADER ── */}
      <div style={{ background: 'linear-gradient(135deg, #FF8C42 0%, #F97316 50%, #EA6C00 100%)', padding: '48px 24px 80px', position: 'relative', overflow: 'hidden' }}>
        {/* decorative blobs */}
        <div style={{ position:'absolute', top:-60, right:-60, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }} />
        <div style={{ position:'absolute', bottom:-40, left:-40, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }} />

        <div style={{ maxWidth:580, margin:'0 auto', textAlign:'center', position:'relative' }}>
          {/* Avatar */}
          <div style={{
            width:88, height:88, borderRadius:'50%', background:'rgba(255,255,255,0.2)',
            border:'3px solid rgba(255,255,255,0.4)', margin:'0 auto 18px',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:30, fontWeight:800, color:'white', backdropFilter:'blur(4px)'
          }}>
            {initials}
          </div>
          <h1 style={{ margin:'0 0 6px', fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.6px' }}>
            {profile.full_name}
          </h1>
          {specialty && (
            <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.2)', backdropFilter:'blur(8px)', borderRadius:20, padding:'6px 14px', marginBottom:8 }}>
              <span style={{ fontSize:16 }}>{specialty.emoji}</span>
              <span style={{ fontSize:13, fontWeight:600, color:'white' }}>{specialty.label}</span>
            </div>
          )}
          <p style={{ margin:'10px 0 0', fontSize:14, color:'rgba(255,255,255,0.8)' }}>
            Réservez un créneau directement en ligne · <strong style={{color:'white'}}>{profile.duration_minutes} min</strong>
          </p>
        </div>
      </div>

      {/* ── MAIN CARD ── */}
      <div style={{ maxWidth:620, margin:'-40px auto 48px', padding:'0 16px' }}>
        <div className="fade-up" style={{ background:'white', borderRadius:24, border:'1.5px solid #F5EBE0', boxShadow:'0 8px 40px rgba(0,0,0,0.09)', overflow:'hidden' }}>

          {/* ── SUCCESS ── */}
          {step === 'success' && (
            <div style={{ padding:'56px 40px', textAlign:'center' }}>
              <div style={{ fontSize:72, animation:'bounceIn 0.6s cubic-bezier(0.16,1,0.3,1) both, float 3s ease-in-out 0.7s infinite', display:'inline-block', marginBottom:24 }}>🎉</div>
              <h2 style={{ margin:'0 0 10px', fontSize:26, fontWeight:800, color:'#1C1917', letterSpacing:'-0.6px' }}>Rendez-vous confirmé !</h2>
              <p style={{ margin:'0 0 6px', fontSize:16, color:'#78716C' }}>
                <strong style={{color:'#F97316'}}>{selectedDate && new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(selectedDate)}</strong> à <strong style={{color:'#F97316'}}>{selectedTime}</strong>
              </p>
              <p style={{ margin:'0 0 32px', fontSize:14, color:'#A8A29E' }}>Un email de confirmation a été envoyé à <strong>{clientEmail}</strong></p>

              <div style={{ background:'#FFF7ED', borderRadius:16, border:'1px solid #FED7AA', padding:'20px 24px', marginBottom:28, textAlign:'left' }}>
                <p style={{ margin:'0 0 12px', fontSize:13, fontWeight:700, color:'#44403C' }}>Récapitulatif</p>
                {[
                  { label:'Professionnel', value: profile.full_name },
                  { label:'Date', value: selectedDate && new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(selectedDate) },
                  { label:'Heure', value: selectedTime },
                  { label:'Durée', value: `${profile.duration_minutes} minutes` },
                ].map(r => (
                  <div key={r.label} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid #FED7AA' }}>
                    <span style={{ fontSize:13, color:'#A8A29E' }}>{r.label}</span>
                    <span style={{ fontSize:13, fontWeight:600, color:'#1C1917' }}>{r.value}</span>
                  </div>
                ))}
              </div>

              <button onClick={() => { setStep('calendar'); setSelectedDate(null); setSelectedTime(null); setClientName(''); setClientEmail(''); setClientPhone(''); setNote('') }}
                className="cta-btn" style={{
                  padding:'13px 28px', borderRadius:12, fontSize:14, fontWeight:700,
                  background:'#F97316', color:'white', border:'none', cursor:'pointer'
                }}>
                Prendre un autre RDV
              </button>
            </div>
          )}

          {/* ── CALENDAR + SLOTS ── */}
          {step === 'calendar' && (
            <div style={{ padding:'32px' }}>
              <p style={{ margin:'0 0 20px', fontSize:13, fontWeight:700, color:'#44403C', display:'flex', alignItems:'center', gap:8 }}>
                <Icon d={ICONS.cal} size={15} stroke="#F97316" /> Choisissez une date
              </p>

              {/* Month nav */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                <button onClick={() => setCurrentMonth(new Date(year, month-1, 1))} style={{ width:34, height:34, borderRadius:8, border:'1.5px solid #F5EBE0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon d={ICONS.arrowL} size={14} stroke="#78716C" />
                </button>
                <span style={{ fontSize:15, fontWeight:700, color:'#1C1917' }}>{MONTHS_FR[month]} {year}</span>
                <button onClick={() => setCurrentMonth(new Date(year, month+1, 1))} style={{ width:34, height:34, borderRadius:8, border:'1.5px solid #F5EBE0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon d={ICONS.arrowR} size={14} stroke="#78716C" />
                </button>
              </div>

              {/* Day headers */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4, marginBottom:8 }}>
                {['Lu','Ma','Me','Je','Ve','Sa','Di'].map(d => (
                  <div key={d} style={{ textAlign:'center', fontSize:12, fontWeight:700, color:'#A8A29E', padding:'4px 0' }}>{d}</div>
                ))}
              </div>

              {/* Days */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4 }}>
                {Array.from({length: offset}).map((_,i) => <div key={`e${i}`} />)}
                {Array.from({length: daysInMonth}).map((_,i) => {
                  const date      = new Date(year, month, i+1)
                  const available = isDayAvailable(date)
                  const isToday   = isSameDay(date, today)
                  const selected  = selectedDate && isSameDay(date, selectedDate)
                  return (
                    <button key={i} className="day-btn" disabled={!available} onClick={() => { setSelectedDate(date); setSelectedTime(null) }} style={{
                      aspectRatio:'1', borderRadius:10, border: selected ? '2px solid #F97316' : isToday ? '2px solid #FED7AA' : '1.5px solid transparent',
                      background: selected ? '#F97316' : isToday ? '#FFF7ED' : 'transparent',
                      color: selected ? 'white' : available ? '#1C1917' : '#D4CEC9',
                      fontWeight: selected || isToday ? 700 : 400, fontSize:14, cursor: available ? 'pointer' : 'default'
                    }}>
                      {i+1}
                    </button>
                  )
                })}
              </div>

              {/* Slots */}
              {selectedDate && (
                <div style={{ marginTop:28 }}>
                  <p style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, color:'#44403C', display:'flex', alignItems:'center', gap:8 }}>
                    <Icon d={ICONS.clock} size={15} stroke="#F97316" />
                    {new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(selectedDate)}
                  </p>
                  {slots.length === 0 ? (
                    <p style={{ fontSize:14, color:'#A8A29E', fontStyle:'italic' }}>Aucun créneau disponible ce jour.</p>
                  ) : (
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
                      {slots.map(({ time, booked }) => (
                        <button key={time} className="slot-btn" disabled={booked} onClick={() => setSelectedTime(time)} style={{
                          padding:'10px 6px', borderRadius:10, fontSize:13, fontWeight:600, cursor: booked ? 'not-allowed' : 'pointer',
                          border: selectedTime === time ? '2px solid #F97316' : '1.5px solid #F5EBE0',
                          background: booked ? '#F9F5F0' : selectedTime === time ? '#FFF7ED' : 'white',
                          color: booked ? '#C4B9B0' : selectedTime === time ? '#F97316' : '#44403C',
                          textDecoration: booked ? 'line-through' : 'none'
                        }}>
                          {time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CTA */}
              {selectedTime && (
                <div style={{ marginTop:24, paddingTop:20, borderTop:'1px solid #F5EBE0' }}>
                  <button onClick={() => setStep('form')} className="cta-btn" style={{
                    width:'100%', padding:'14px', borderRadius:14, fontSize:15, fontWeight:700,
                    background:'#F97316', color:'white', border:'none', cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:10
                  }}>
                    Continuer — {new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',month:'short'}).format(selectedDate)} à {selectedTime}
                    <Icon d={ICONS.arrowR} size={16} stroke="white" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── FORM ── */}
          {step === 'form' && (
            <div style={{ padding:'32px' }}>
              {/* Back + recap */}
              <button onClick={() => setStep('calendar')} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', cursor:'pointer', color:'#78716C', fontSize:13, fontWeight:600, marginBottom:20, padding:0 }}>
                <Icon d={ICONS.arrowL} size={14} stroke="#78716C" /> Modifier le créneau
              </button>

              <div style={{ background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'14px 16px', marginBottom:24, display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:'#F97316', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Icon d={ICONS.cal} size={17} stroke="white" strokeWidth={2} />
                </div>
                <div>
                  <p style={{ margin:0, fontSize:14, fontWeight:700, color:'#1C1917' }}>
                    {new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(selectedDate)} à {selectedTime}
                  </p>
                  <p style={{ margin:0, fontSize:12, color:'#A8A29E' }}>avec {profile.full_name} · {profile.duration_minutes} min</p>
                </div>
              </div>

              <p style={{ margin:'0 0 18px', fontSize:13, fontWeight:700, color:'#44403C' }}>Vos informations</p>

              <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {/* Nom */}
                <div style={{ position:'relative' }}>
                  <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
                    <Icon d={ICONS.user} size={16} stroke="#A8A29E" />
                  </div>
                  <input className="inp" required value={clientName} onChange={e => setClientName(e.target.value)}
                    placeholder="Votre nom complet" style={inputStyle} />
                </div>
                {/* Email */}
                <div style={{ position:'relative' }}>
                  <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
                    <Icon d={ICONS.mail} size={16} stroke="#A8A29E" />
                  </div>
                  <input className="inp" required type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)}
                    placeholder="Votre email" style={inputStyle} />
                </div>
                {/* Téléphone */}
                <div style={{ position:'relative' }}>
                  <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
                    <Icon d={ICONS.phone} size={16} stroke="#A8A29E" />
                  </div>
                  <input className="inp" value={clientPhone} onChange={e => setClientPhone(e.target.value)}
                    placeholder="Téléphone (optionnel)" style={inputStyle} />
                </div>
                {/* Note */}
                <textarea className="inp" value={note} onChange={e => setNote(e.target.value)}
                  placeholder="Message ou motif de la consultation (optionnel)"
                  rows={3} style={{ ...inputStyle, paddingLeft:16, resize:'vertical', lineHeight:1.6 }} />

                <button type="submit" disabled={submitting} className="cta-btn" style={{
                  padding:'14px', borderRadius:14, fontSize:15, fontWeight:700,
                  background:'#F97316', color:'white', border:'none', cursor: submitting ? 'wait' : 'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginTop:4
                }}>
                  {submitting
                    ? <><div style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} /> Confirmation…</>
                    : <><Icon d={ICONS.check} size={16} stroke="white" strokeWidth={2.5} /> Confirmer le rendez-vous</>
                  }
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ textAlign:'center', marginTop:20, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
          <div style={{ width:20, height:20, background:'#F97316', borderRadius:5, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Icon d={ICONS.cal} size={11} stroke="white" strokeWidth={2.2} />
          </div>
          <span style={{ fontSize:12, color:'#A8A29E' }}>Propulsé par <strong style={{color:'#F97316'}}>RDVPro</strong></span>
          <span style={{ color:'#D4CEC9', fontSize:12 }}>·</span>
          <a href="/" style={{ fontSize:12, color:'#A8A29E', textDecoration:'none', fontWeight:600 }}>Créer votre page gratuite</a>
          
        </div>
      </div>
    </div>
  )
}