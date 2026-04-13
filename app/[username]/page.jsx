'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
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
  arrowL:  'M19 12H5M12 19l-7-7 7-7',
  arrowR:  'M5 12h14M12 5l7 7-7 7',
  clock:   ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  cal:     ['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18'],
  check:   'M20 6L9 17l-5-5',
  user:    ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  mail:    ['M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z','M22 6l-10 7L2 6'],
  phone:   'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
}

const inputStyle = {
  width: '100%', padding: '13px 16px 13px 44px', borderRadius: 12,
  border: '1.5px solid #F5EBE0', fontSize: 15, color: '#1C1917',
  background: 'white', outline: 'none', fontFamily: 'inherit',
  transition: 'border-color 0.15s, box-shadow 0.15s'
}

export default function BookingPage() {
  const { username } = useParams()

  const [profile,      setProfile]      = useState(null)
  const [bookedSlots,  setBookedSlots]  = useState([])
  const [loading,      setLoading]      = useState(true)
  const [notFound,     setNotFound]     = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)
  const [step,         setStep]         = useState('calendar')
  const [clientName,   setClientName]   = useState('')
  const [clientEmail,  setClientEmail]  = useState('')
  const [clientPhone,  setClientPhone]  = useState('')
  const [note,         setNote]         = useState('')
  const [submitting,   setSubmitting]   = useState(false)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('profiles').select('*').eq('username', username).maybeSingle()
      if (!data) { setNotFound(true); setLoading(false); return }

      const { data: avails } = await supabase
        .from('availabilities').select('*').eq('profile_id', data.id)

      const EN_TO_FR = {
        monday:'Lundi', tuesday:'Mardi', wednesday:'Mercredi',
        thursday:'Jeudi', friday:'Vendredi', saturday:'Samedi', sunday:'Dimanche'
      }
      const availabilityMap = {}
      ;(avails || []).forEach(a => {
        const dayFr = EN_TO_FR[a.day_of_week]
        if (dayFr) availabilityMap[dayFr] = { enabled: true, start: a.start_time.slice(0,5), end: a.end_time.slice(0,5) }
      })
      setProfile({ ...data, availability: availabilityMap })

      const { data: appts } = await supabase
        .from('appointments').select('starts_at')
        .eq('profile_id', data.id).in('status', ['confirmed','pending'])
      setBookedSlots((appts || []).map(a => ({
        date: new Date(a.starts_at).toISOString().split('T')[0],
        time: new Date(a.starts_at).toTimeString().slice(0,5)
      })))
      setLoading(false)
    }
    load()
  }, [username])

  const today       = new Date(); today.setHours(0,0,0,0)
  const year        = currentMonth.getFullYear()
  const month       = currentMonth.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const offset      = (new Date(year, month, 1).getDay() + 6) % 7

  function isDayAvailable(date) {
    if (date < today) return false
    return profile?.availability?.[DAYS_FR[date.getDay()]]?.enabled === true
  }

  function getSlots(date) {
    if (!date || !profile) return []
    const dispo = profile.availability?.[DAYS_FR[date.getDay()]]
    if (!dispo?.enabled) return []
    const all = generateSlots(dispo.start, dispo.end, profile.duration_minutes || 30)
    const dateStr = date.toISOString().split('T')[0]
    return all.map(t => ({ time: t, booked: bookedSlots.some(b => b.date === dateStr && b.time === t) }))
  }

  const slots = selectedDate ? getSlots(selectedDate) : []

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    const [h, m] = selectedTime.split(':').map(Number)
    const startsAt = new Date(selectedDate)
    startsAt.setHours(h, m, 0, 0)
    await supabase.from('appointments').insert({
      profile_id: profile.id, client_name: clientName,
      client_email: clientEmail, starts_at: startsAt.toISOString(), status: 'confirmed'
    })
    setBookedSlots(b => [...b, { date: selectedDate.toISOString().split('T')[0], time: selectedTime }])
    setSubmitting(false)
    setStep('success')
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase() : '?'

  const specialty = profile?.specialty
    ? [{id:'coach',label:'Coach',emoji:'💪'},{id:'psy',label:'Psychologue',emoji:'🧠'},{id:'kine',label:'Kiné',emoji:'🦴'},{id:'medecin',label:'Médecin',emoji:'🩺'},{id:'avocat',label:'Avocat',emoji:'⚖️'},{id:'comptable',label:'Comptable',emoji:'📊'},{id:'coiffeur',label:'Coiffeur',emoji:'✂️'},{id:'consultant',label:'Consultant',emoji:'💼'},{id:'prof',label:'Professeur',emoji:'📚'},{id:'autre',label:'Autre',emoji:'✨'}]
        .find(s => s.id === profile.specialty)
    : null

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
        @keyframes spin     { to { transform: rotate(360deg); } }
        @keyframes fadeUp   { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounceIn { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.15)} 100%{transform:scale(1);opacity:1} }
        @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        .fade-up { animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both; }
        .inp:focus { border-color:#F97316 !important; box-shadow:0 0 0 3px rgba(249,115,22,0.12) !important; }
        .slot-btn { transition: all 0.15s; }
        .slot-btn:hover:not(:disabled) { background:#FFF7ED !important; color:#F97316 !important; }
        .day-btn { transition: background 0.15s, color 0.15s; }
        .day-btn:hover:not(:disabled) { background:#FFF7ED !important; color:#F97316 !important; }
        .cta-btn { transition: opacity 0.15s, transform 0.15s; }
        .cta-btn:hover { opacity:0.88; transform:translateY(-1px); }
        .booking-grid {
          display: grid;
          grid-template-columns: clamp(220px, 28%, 300px) 1fr;
          gap: 32px;
          align-items: start;
          max-width: 960px;
          margin: 0 auto;
          padding: 48px 24px 64px;
        }
        @media (max-width: 640px) {
          .booking-grid { grid-template-columns: 1fr; padding: 24px 16px 48px; }
        }
      `}</style>

      <div className="booking-grid">

        {/* ══ COLONNE GAUCHE ══ */}
        <div className="fade-up" style={{ background:'white', borderRadius:20, border:'1.5px solid #F5EBE0', overflow:'hidden', boxShadow:'0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ background:'linear-gradient(135deg,#FF8C42 0%,#F97316 50%,#EA6C00 100%)', padding:'28px 20px 40px', textAlign:'center', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:-40, right:-40, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }} />
            <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(255,255,255,0.2)', border:'3px solid rgba(255,255,255,0.4)', margin:'0 auto 12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, fontWeight:800, color:'white' }}>
              {initials}
            </div>
            <h1 style={{ margin:'0 0 4px', fontSize:18, fontWeight:800, color:'white' }}>{profile.full_name}</h1>
            {specialty && (
              <div style={{ display:'inline-flex', alignItems:'center', gap:5, background:'rgba(255,255,255,0.2)', borderRadius:20, padding:'4px 12px', marginTop:6 }}>
                <span style={{ fontSize:14 }}>{specialty.emoji}</span>
                <span style={{ fontSize:12, fontWeight:600, color:'white' }}>{specialty.label}</span>
              </div>
            )}
          </div>
          <div style={{ padding:'20px', marginTop:-16 }}>
            <div style={{ background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'14px 16px', marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <p style={{ margin:0, fontSize:13, fontWeight:700, color:'#1C1917' }}>Séance de consultation</p>
                  <p style={{ margin:'3px 0 0', fontSize:12, color:'#A8A29E', display:'flex', alignItems:'center', gap:4 }}>
                    <Icon d={ICONS.clock} size={11} stroke="#A8A29E" />{profile.duration_minutes} min
                  </p>
                </div>
                <div style={{ background:'#F0FDF4', border:'1px solid #BBF7D0', borderRadius:100, padding:'4px 10px', fontSize:11, fontWeight:600, color:'#15803D' }}>● Disponible</div>
              </div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10, paddingTop:12, borderTop:'1px solid #F5EBE0' }}>
              <div style={{ display:'flex' }}>
                {[{bg:'#FED7AA',color:'#C2410C',l:'M'},{bg:'#FDE68A',color:'#92400E',l:'T'},{bg:'#D9F99D',color:'#3F6212',l:'S'}].map((a,i) => (
                  <div key={i} style={{ width:24, height:24, borderRadius:'50%', background:a.bg, border:'2px solid white', marginLeft:i===0?0:-7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:a.color }}>{a.l}</div>
                ))}
              </div>
              <p style={{ margin:0, fontSize:11, color:'#78716C' }}>Déjà réservé par des centaines de clients</p>
            </div>
          </div>
        </div>

        {/* ══ COLONNE DROITE ══ */}
        <div>

          {/* SUCCESS */}
          {step === 'success' && (
            <div className="fade-up" style={{ background:'white', borderRadius:20, border:'1.5px solid #F5EBE0', boxShadow:'0 4px 20px rgba(0,0,0,0.06)', padding:'48px 36px', textAlign:'center' }}>
              <div style={{ fontSize:64, animation:'bounceIn 0.6s cubic-bezier(0.16,1,0.3,1) both, float 3s ease-in-out 0.7s infinite', display:'inline-block', marginBottom:20 }}>🎉</div>
              <h2 style={{ margin:'0 0 8px', fontSize:24, fontWeight:800, color:'#1C1917' }}>Rendez-vous confirmé !</h2>
              <p style={{ margin:'0 0 4px', fontSize:15, color:'#78716C' }}>
                <strong style={{color:'#F97316'}}>{selectedDate && new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(selectedDate)}</strong> à <strong style={{color:'#F97316'}}>{selectedTime}</strong>
              </p>
              <p style={{ margin:'0 0 28px', fontSize:13, color:'#A8A29E' }}>Un email a été envoyé à <strong>{clientEmail}</strong></p>
              <div style={{ background:'#FFF7ED', borderRadius:14, border:'1px solid #FED7AA', padding:'18px 20px', marginBottom:24, textAlign:'left' }}>
                <p style={{ margin:'0 0 10px', fontSize:12, fontWeight:700, color:'#44403C', textTransform:'uppercase', letterSpacing:'0.06em' }}>Récapitulatif</p>
                {[
                  { label:'Professionnel', value: profile.full_name },
                  { label:'Date', value: selectedDate && new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(selectedDate) },
                  { label:'Heure', value: selectedTime },
                  { label:'Durée', value: `${profile.duration_minutes} minutes` },
                ].map(r => (
                  <div key={r.label} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #FED7AA' }}>
                    <span style={{ fontSize:13, color:'#A8A29E' }}>{r.label}</span>
                    <span style={{ fontSize:13, fontWeight:600, color:'#1C1917' }}>{r.value}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => { setStep('calendar'); setSelectedDate(null); setSelectedTime(null); setClientName(''); setClientEmail(''); setClientPhone(''); setNote('') }}
                className="cta-btn" style={{ padding:'12px 24px', borderRadius:12, fontSize:14, fontWeight:700, background:'#F97316', color:'white', border:'none', cursor:'pointer' }}>
                Prendre un autre RDV
              </button>
            </div>
          )}

          {/* CALENDRIER */}
          {step === 'calendar' && (
            <div className="fade-up" style={{ background:'white', borderRadius:20, border:'1.5px solid #F5EBE0', boxShadow:'0 4px 20px rgba(0,0,0,0.06)', overflow:'hidden' }}>
              <div style={{ padding:'20px 24px 16px', borderBottom:'1px solid #F5EBE0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <button onClick={() => setCurrentMonth(new Date(year, month-1, 1))} style={{ width:32, height:32, borderRadius:8, border:'1.5px solid #F5EBE0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon d={ICONS.arrowL} size={14} stroke="#78716C" />
                </button>
                <span style={{ fontSize:15, fontWeight:700, color:'#1C1917' }}>{MONTHS_FR[month]} {year}</span>
                <button onClick={() => setCurrentMonth(new Date(year, month+1, 1))} style={{ width:32, height:32, borderRadius:8, border:'1.5px solid #F5EBE0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon d={ICONS.arrowR} size={14} stroke="#78716C" />
                </button>
              </div>
              <div style={{ padding:'16px 24px 24px' }}>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4, marginBottom:8 }}>
                  {['L','M','M','J','V','S','D'].map((d,i) => (
                    <div key={i} style={{ textAlign:'center', fontSize:11, fontWeight:700, color:'#A8A29E' }}>{d}</div>
                  ))}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:3 }}>
                  {Array.from({length: offset}).map((_,i) => <div key={`e${i}`} />)}
                  {Array.from({length: daysInMonth}).map((_,i) => {
                    const date      = new Date(year, month, i+1)
                    const available = isDayAvailable(date)
                    const isToday   = isSameDay(date, today)
                    const selected  = selectedDate && isSameDay(date, selectedDate)
                    return (
                      <button key={i} className="day-btn" disabled={!available}
                        onClick={() => { setSelectedDate(date); setSelectedTime(null) }}
                        style={{
                          aspectRatio:'1', borderRadius:8, border:'none',
                          background: selected ? '#F97316' : isToday ? '#FFF7ED' : 'transparent',
                          color:      selected ? 'white'   : isToday ? '#F97316' : available ? '#1C1917' : '#D4CEC9',
                          fontWeight: selected || isToday ? 700 : 400, fontSize:13,
                          cursor: available ? 'pointer' : 'default',
                          outline: !selected && isToday ? '1.5px solid #FED7AA' : 'none',
                        }}>
                        {i+1}
                      </button>
                    )
                  })}
                </div>

                {selectedDate && (
                  <div style={{ marginTop:20, paddingTop:20, borderTop:'1px solid #F5EBE0' }}>
                    <p style={{ margin:'0 0 12px', fontSize:12, fontWeight:700, color:'#1C1917', display:'flex', alignItems:'center', gap:6 }}>
                      <Icon d={ICONS.clock} size={13} stroke="#F97316" />
                      Créneaux disponibles · {new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',month:'short'}).format(selectedDate)}
                    </p>
                    {slots.length === 0
                      ? <p style={{ fontSize:14, color:'#A8A29E', fontStyle:'italic' }}>Aucun créneau disponible ce jour.</p>
                      : <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
                          {slots.map(({ time, booked }) => (
                            <button key={time} className="slot-btn" disabled={booked}
                              onClick={() => setSelectedTime(time)}
                              style={{
                                padding:'11px 8px', borderRadius:10, fontSize:13, fontWeight:600,
                                cursor: booked ? 'not-allowed' : 'pointer', textAlign:'center', border:'none',
                                background: booked ? '#F9F5F0' : selectedTime === time ? '#F97316' : '#F5F0EB',
                                color:      booked ? '#C4B9B0' : selectedTime === time ? 'white'   : '#44403C',
                                textDecoration: booked ? 'line-through' : 'none',
                              }}>
                              {time}
                            </button>
                          ))}
                        </div>
                    }
                  </div>
                )}

                {selectedTime && (
                  <button onClick={() => setStep('form')} className="cta-btn" style={{
                    marginTop:20, width:'100%', padding:'13px', borderRadius:12, fontSize:14, fontWeight:700,
                    background:'#F97316', color:'white', border:'none', cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:8
                  }}>
                    Continuer — {new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',month:'short'}).format(selectedDate)} à {selectedTime}
                    <Icon d={ICONS.arrowR} size={15} stroke="white" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* FORMULAIRE */}
          {step === 'form' && (
            <div className="fade-up" style={{ background:'white', borderRadius:20, border:'1.5px solid #F5EBE0', boxShadow:'0 4px 20px rgba(0,0,0,0.06)', padding:'28px' }}>
              <button onClick={() => setStep('calendar')} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', cursor:'pointer', color:'#78716C', fontSize:13, fontWeight:600, marginBottom:20, padding:0 }}>
                <Icon d={ICONS.arrowL} size={14} stroke="#78716C" /> Modifier le créneau
              </button>
              <div style={{ background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'13px 16px', marginBottom:22, display:'flex', alignItems:'center', gap:12 }}>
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
              <p style={{ margin:'0 0 16px', fontSize:13, fontWeight:700, color:'#44403C' }}>Vos informations</p>
              <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {[
                  { icon:ICONS.user,  val:clientName,  set:setClientName,  ph:'Votre nom complet',    type:'text',  req:true  },
                  { icon:ICONS.mail,  val:clientEmail, set:setClientEmail, ph:'Votre email',           type:'email', req:true  },
                  { icon:ICONS.phone, val:clientPhone, set:setClientPhone, ph:'Téléphone (optionnel)', type:'text',  req:false },
                ].map(({ icon, val, set, ph, type, req }) => (
                  <div key={ph} style={{ position:'relative' }}>
                    <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
                      <Icon d={icon} size={16} stroke="#A8A29E" />
                    </div>
                    <input className="inp" required={req} type={type} value={val} onChange={e => set(e.target.value)} placeholder={ph} style={inputStyle} />
                  </div>
                ))}
                <textarea className="inp" value={note} onChange={e => setNote(e.target.value)}
                  placeholder="Message ou motif (optionnel)" rows={3}
                  style={{ ...inputStyle, paddingLeft:16, resize:'vertical', lineHeight:1.6 }} />
                <button type="submit" disabled={submitting} className="cta-btn" style={{
                  padding:'13px', borderRadius:12, fontSize:15, fontWeight:700, marginTop:4,
                  background:'#F97316', color:'white', border:'none', cursor: submitting ? 'wait' : 'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:10
                }}>
                  {submitting
                    ? <><div style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} /> Confirmation…</>
                    : <><Icon d={ICONS.check} size={16} stroke="white" strokeWidth={2.5} /> Confirmer le rendez-vous</>
                  }
                </button>
              </form>
            </div>
          )}

          {/* Footer */}
          <div style={{ textAlign:'center', marginTop:16, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            <div style={{ width:18, height:18, background:'#F97316', borderRadius:5, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Icon d={ICONS.cal} size={10} stroke="white" strokeWidth={2.2} />
            </div>
            <span style={{ fontSize:12, color:'#A8A29E' }}>Propulsé par <strong style={{color:'#F97316'}}>RDVPro</strong></span>
            <span style={{ color:'#D4CEC9', fontSize:12 }}>·</span>
            <a href="/" style={{ fontSize:12, color:'#A8A29E', textDecoration:'none', fontWeight:600 }}>Créer votre page gratuite</a>
          </div>
        </div>
      </div>
    </div>
  )
}
