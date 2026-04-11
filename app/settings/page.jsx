'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

const Icon = ({ d, size=16, stroke='currentColor', strokeWidth=1.75 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p,i)=><path key={i} d={p}/>) : <path d={d}/>}
  </svg>
)

const ICONS = {
  arrowL:  'M19 12H5M12 19l-7-7 7-7',
  check:   'M20 6L9 17l-5-5',
  cal:     ['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18'],
  user:    ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  bell:    ['M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9','M13.73 21a2 2 0 0 1-3.46 0'],
  clock:   ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  logout:  ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4','M16 17l5-5-5-5','M21 12H9'],
  link:    ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71','M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
}

const DAYS     = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
const HOURS    = Array.from({length:24},(_,i)=>`${String(i).padStart(2,'0')}:00`)
const DURATIONS= [15, 30, 45, 60, 90, 120]

const SPECIALTIES = [
  {id:'coach',label:'Coach',emoji:'💪'},{id:'psy',label:'Psychologue',emoji:'🧠'},
  {id:'kine',label:'Kiné',emoji:'🦴'},{id:'medecin',label:'Médecin',emoji:'🩺'},
  {id:'avocat',label:'Avocat',emoji:'⚖️'},{id:'comptable',label:'Comptable',emoji:'📊'},
  {id:'coiffeur',label:'Coiffeur',emoji:'✂️'},{id:'consultant',label:'Consultant',emoji:'💼'},
  {id:'prof',label:'Professeur',emoji:'📚'},{id:'autre',label:'Autre',emoji:'✨'},
]

function Toggle({ checked, onChange }) {
  return (
    <button onClick={()=>onChange(!checked)} style={{ width:40,height:22,borderRadius:11,border:'none',cursor:'pointer',padding:2,background:checked?'#F97316':'#E7E5E4',transition:'background 0.2s',flexShrink:0,display:'flex',alignItems:'center' }}>
      <div style={{ width:18,height:18,borderRadius:'50%',background:'white',transform:checked?'translateX(18px)':'translateX(0)',transition:'transform 0.2s',boxShadow:'0 1px 3px rgba(0,0,0,0.15)' }} />
    </button>
  )
}

export default function Settings() {
  const router  = useRouter()
  const [profile,      setProfile]      = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [saving,       setSaving]       = useState(false)
  const [saved,        setSaved]        = useState(false)
  const [activeSection,setActiveSection]= useState('profile')

  // Form state
  const [fullName,    setFullName]    = useState('')
  const [username,    setUsername]    = useState('')
  const [specialty,   setSpecialty]   = useState('')
  const [bio,         setBio]         = useState('')
  const [duration,    setDuration]    = useState(30)
  const [availability,setAvailability]= useState({})
  const [notifEmail,  setNotifEmail]  = useState(true)
  const [usernameErr, setUsernameErr] = useState('')

  useEffect(() => {
    async function load() {
      const { data:{user} } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      const { data:p } = await supabase.from('profiles').select('*').eq('user_id',user.id).maybeSingle()
      if (!p) { router.push('/onboarding'); return }
      setProfile(p)
      setFullName(p.full_name || '')
      setUsername(p.username  || '')
      setSpecialty(p.specialty || '')
      setBio(p.bio || '')
      setDuration(p.appointment_duration || 30)
      setAvailability(p.availability || {
        Lundi:    {enabled:true, start:'09:00',end:'18:00'},
        Mardi:    {enabled:true, start:'09:00',end:'18:00'},
        Mercredi: {enabled:true, start:'09:00',end:'18:00'},
        Jeudi:    {enabled:true, start:'09:00',end:'18:00'},
        Vendredi: {enabled:true, start:'09:00',end:'18:00'},
        Samedi:   {enabled:false,start:'09:00',end:'13:00'},
        Dimanche: {enabled:false,start:'09:00',end:'13:00'},
      })
      setNotifEmail(p.notif_email !== false)
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave() {
    setSaving(true); setUsernameErr('')
    // Check username uniqueness if changed
    if (username !== profile.username) {
      const { data } = await supabase.from('profiles').select('id').eq('username',username).neq('id',profile.id).maybeSingle()
      if (data) { setUsernameErr('Nom d\'utilisateur déjà pris.'); setSaving(false); return }
    }
    await supabase.from('profiles').update({
      full_name: fullName, username, specialty, bio,
      appointment_duration: duration, availability, notif_email: notifEmail,
    }).eq('id', profile.id)
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  if (loading) return (
    <div style={{ minHeight:'100dvh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FFFBF7' }}>
      <div style={{ width:36,height:36,border:'3px solid #FED7AA',borderTopColor:'#F97316',borderRadius:'50%',animation:'spin 0.8s linear infinite' }} />
    </div>
  )

  const inputStyle = {
    width:'100%', padding:'12px 14px', borderRadius:11, border:'1.5px solid #F5EBE0',
    fontSize:14, color:'#1C1917', background:'white', outline:'none', fontFamily:'inherit',
    transition:'border-color 0.15s, box-shadow 0.15s'
  }

  const SECTIONS = [
    { id:'profile',      icon:ICONS.user,  label:'Profil'           },
    { id:'availability', icon:ICONS.clock, label:'Disponibilités'   },
    { id:'notifications',icon:ICONS.bell,  label:'Notifications'    },
    { id:'link',         icon:ICONS.link,  label:'Mon lien'         },
  ]

  return (
    <div style={{ minHeight:'100dvh', background:'#FFFBF7', fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <style>{`
        * { box-sizing:border-box; }
        @keyframes spin  { to{transform:rotate(360deg)} }
        @keyframes fadeUp{ from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }
        .fade-up  { animation:fadeUp 0.35s cubic-bezier(0.16,1,0.3,1) both }
        .inp:focus{ border-color:#F97316 !important; box-shadow:0 0 0 3px rgba(249,115,22,0.12) !important }
        .section-btn { transition:all 0.15s; -webkit-tap-highlight-color:transparent; }
        .section-btn:hover { background:#FFF7ED !important; }
        select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23A8A29E' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:32px !important; }
        @media(max-width:640px){
          .settings-layout { flex-direction:column !important; }
          .settings-sidebar { width:100% !important; height:auto !important; border-right:none !important; border-bottom:1px solid #F5EBE0 !important; flex-direction:row !important; overflow-x:auto; padding:12px !important; gap:4px !important; }
          .settings-main { padding:20px 16px !important; }
        }
      `}</style>

      {/* Top bar */}
      <div style={{ background:'white', borderBottom:'1px solid #F5EBE0', padding:'0 24px', position:'sticky', top:0, zIndex:30 }}>
        <div style={{ maxWidth:900, margin:'0 auto', height:56, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <button onClick={()=>router.push('/dashboard')} style={{ display:'flex',alignItems:'center',gap:8,background:'none',border:'none',cursor:'pointer',color:'#78716C',fontSize:13,fontWeight:600,padding:0 }}>
            <Icon d={ICONS.arrowL} size={14} stroke="#78716C" /> Dashboard
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:24,height:24,background:'#F97316',borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center' }}>
              <Icon d={ICONS.cal} size={12} stroke="white" strokeWidth={2.2} />
            </div>
            <span style={{ fontWeight:800, fontSize:14, color:'#1C1917' }}>Paramètres</span>
          </div>
          <button onClick={handleSave} disabled={saving} style={{ padding:'8px 20px', borderRadius:10, fontSize:13, fontWeight:700, background: saved?'#16A34A':'#F97316', color:'white', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:7, transition:'background 0.2s', minWidth:100 }}>
            {saving
              ? <div style={{ width:14,height:14,border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.7s linear infinite' }} />
              : saved
                ? <><Icon d={ICONS.check} size={13} stroke="white" strokeWidth={2.5} /> Sauvegardé</>
                : 'Sauvegarder'
            }
          </button>
        </div>
      </div>

      <div style={{ maxWidth:900, margin:'0 auto', padding:'0 16px' }}>
        <div className="settings-layout fade-up" style={{ display:'flex', gap:0, minHeight:'calc(100dvh - 56px)' }}>

          {/* Sidebar nav */}
          <div className="settings-sidebar" style={{ width:200, flexShrink:0, borderRight:'1px solid #F5EBE0', padding:'24px 12px', display:'flex', flexDirection:'column', gap:4 }}>
            {SECTIONS.map(s => (
              <button key={s.id} className="section-btn" onClick={()=>setActiveSection(s.id)} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, fontSize:13, fontWeight: activeSection===s.id?700:500, background: activeSection===s.id?'#FFF7ED':'transparent', color: activeSection===s.id?'#F97316':'#78716C', border:'none', cursor:'pointer', whiteSpace:'nowrap' }}>
                <Icon d={s.icon} size={14} stroke={activeSection===s.id?'#F97316':'#78716C'} /> {s.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="settings-main" style={{ flex:1, padding:'28px 24px', minWidth:0 }}>

            {/* ── PROFILE ── */}
            {activeSection === 'profile' && (
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
                <h2 style={{ fontSize:18, fontWeight:800, color:'#1C1917', margin:0, letterSpacing:'-0.4px' }}>Votre profil</h2>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:6 }}>Nom complet</label>
                  <input className="inp" value={fullName} onChange={e=>setFullName(e.target.value)} style={inputStyle} placeholder="Jean Dupont" />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:4 }}>Nom d'utilisateur</label>
                  <p style={{ fontSize:11, color:'#A8A29E', margin:'0 0 6px' }}>Votre lien : rdvpro.space/<strong>{username||'votre-nom'}</strong></p>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#A8A29E', fontSize:14 }}>@</span>
                    <input className="inp" value={username} onChange={e=>{setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,''));setUsernameErr('')}} style={{ ...inputStyle, paddingLeft:28 }} />
                  </div>
                  {usernameErr && <p style={{ margin:'5px 0 0', fontSize:12, color:'#DC2626' }}>{usernameErr}</p>}
                </div>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:8 }}>Spécialité</label>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:8 }}>
                    {SPECIALTIES.map(s => (
                      <button key={s.id} onClick={()=>setSpecialty(s.id)} style={{ padding:'10px 6px', borderRadius:10, border: specialty===s.id?'2px solid #F97316':'1.5px solid #F5EBE0', background: specialty===s.id?'#FFF7ED':'white', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:5, transition:'all 0.15s' }}>
                        <span style={{ fontSize:18 }}>{s.emoji}</span>
                        <span style={{ fontSize:10, fontWeight: specialty===s.id?700:500, color: specialty===s.id?'#F97316':'#78716C', textAlign:'center' }}>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:6 }}>Bio (optionnel)</label>
                  <textarea className="inp" value={bio} onChange={e=>setBio(e.target.value)} rows={3} placeholder="Quelques mots sur vous et vos services..." style={{ ...inputStyle, resize:'vertical', lineHeight:1.6 }} />
                </div>
              </div>
            )}

            {/* ── AVAILABILITY ── */}
            {activeSection === 'availability' && (
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
                <h2 style={{ fontSize:18, fontWeight:800, color:'#1C1917', margin:0, letterSpacing:'-0.4px' }}>Disponibilités</h2>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:8 }}>Durée d'un RDV</label>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {DURATIONS.map(d => (
                      <button key={d} onClick={()=>setDuration(d)} style={{ padding:'9px 18px', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer', border: duration===d?'2px solid #F97316':'1.5px solid #F5EBE0', background: duration===d?'#FFF7ED':'white', color: duration===d?'#F97316':'#78716C', transition:'all 0.15s' }}>
                        {d} min
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:12 }}>Jours & horaires</label>
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {DAYS.map(day => {
                      const d = availability[day] || { enabled:false, start:'09:00', end:'18:00' }
                      return (
                        <div key={day} style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 14px', borderRadius:12, background: d.enabled?'#FFFBF7':'#F9F5F0', border:`1.5px solid ${d.enabled?'#FED7AA':'#F5EBE0'}`, transition:'all 0.2s' }}>
                          <Toggle checked={!!d.enabled} onChange={v=>setAvailability(a=>({...a,[day]:{...a[day],enabled:v}}))} />
                          <span style={{ width:76, fontSize:13, fontWeight:600, color: d.enabled?'#1C1917':'#A8A29E', flexShrink:0 }}>{day}</span>
                          {d.enabled ? (
                            <div style={{ display:'flex', alignItems:'center', gap:6, flex:1 }}>
                              <select className="inp" value={d.start} onChange={e=>setAvailability(a=>({...a,[day]:{...a[day],start:e.target.value}}))} style={{ ...inputStyle, padding:'8px 28px 8px 10px', fontSize:13, flex:1, cursor:'pointer' }}>
                                {HOURS.map(h=><option key={h}>{h}</option>)}
                              </select>
                              <span style={{ fontSize:13, color:'#A8A29E', flexShrink:0 }}>→</span>
                              <select className="inp" value={d.end} onChange={e=>setAvailability(a=>({...a,[day]:{...a[day],end:e.target.value}}))} style={{ ...inputStyle, padding:'8px 28px 8px 10px', fontSize:13, flex:1, cursor:'pointer' }}>
                                {HOURS.map(h=><option key={h}>{h}</option>)}
                              </select>
                            </div>
                          ) : (
                            <span style={{ fontSize:12, color:'#C4B9B0', fontStyle:'italic' }}>Indisponible</span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ── NOTIFICATIONS ── */}
            {activeSection === 'notifications' && (
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
                <h2 style={{ fontSize:18, fontWeight:800, color:'#1C1917', margin:0, letterSpacing:'-0.4px' }}>Notifications</h2>
                <div style={{ background:'white', borderRadius:14, border:'1.5px solid #F5EBE0', overflow:'hidden' }}>
                  {[
                    { key:'email', label:'Email à chaque nouvelle réservation', desc:'Recevez un email dès qu\'un client réserve.', checked:notifEmail, onChange:setNotifEmail },
                  ].map((n,i,arr) => (
                    <div key={n.key} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'18px 20px', borderBottom: i<arr.length-1?'1px solid #F5EBE0':'none' }}>
                      <div>
                        <p style={{ margin:0, fontSize:14, fontWeight:600, color:'#1C1917' }}>{n.label}</p>
                        <p style={{ margin:'3px 0 0', fontSize:12, color:'#A8A29E' }}>{n.desc}</p>
                      </div>
                      <Toggle checked={n.checked} onChange={n.onChange} />
                    </div>
                  ))}
                </div>
                <div style={{ background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'14px 16px' }}>
                  <p style={{ margin:0, fontSize:13, color:'#78716C', lineHeight:1.6 }}>
                    🚀 <strong>Bientôt :</strong> rappels SMS, rappels automatiques aux clients, résumé hebdomadaire.
                  </p>
                </div>
              </div>
            )}

            {/* ── LINK ── */}
            {activeSection === 'link' && (
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
                <h2 style={{ fontSize:18, fontWeight:800, color:'#1C1917', margin:0, letterSpacing:'-0.4px' }}>Mon lien de réservation</h2>
                <div style={{ background:'white', borderRadius:14, border:'1.5px solid #F5EBE0', padding:'20px' }}>
                  <p style={{ margin:'0 0 12px', fontSize:13, fontWeight:700, color:'#44403C' }}>Votre lien public</p>
                  <div style={{ display:'flex', gap:10 }}>
                    <div style={{ flex:1, padding:'12px 14px', background:'#FFF7ED', borderRadius:10, border:'1px solid #FED7AA', fontSize:14, fontWeight:600, color:'#F97316', fontFamily:'monospace', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      rdvpro.space/{username}
                    </div>
                    <button onClick={()=>{navigator.clipboard.writeText(`https://rdvpro.space/${username}`)}} style={{ padding:'12px 16px', borderRadius:10, fontSize:13, fontWeight:700, background:'#1C1917', color:'white', border:'none', cursor:'pointer', flexShrink:0 }}>
                      Copier
                    </button>
                  </div>
                </div>
                <div>
                  <p style={{ fontSize:13, fontWeight:700, color:'#44403C', marginBottom:12 }}>Partager sur</p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
                    {[
                      { label:'Instagram', emoji:'📱', tip:'Ajoutez en bio' },
                      { label:'WhatsApp',  emoji:'💬', tip:'Envoyez en message' },
                      { label:'Site web',  emoji:'🌐', tip:'Bouton de réservation' },
                    ].map(s => (
                      <div key={s.label} style={{ background:'#FFFBF7', borderRadius:12, border:'1.5px solid #F5EBE0', padding:'14px 12px', textAlign:'center' }}>
                        <div style={{ fontSize:22, marginBottom:6 }}>{s.emoji}</div>
                        <p style={{ margin:0, fontSize:12, fontWeight:700, color:'#1C1917' }}>{s.label}</p>
                        <p style={{ margin:'3px 0 0', fontSize:11, color:'#A8A29E' }}>{s.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ background:'#FFF7ED', borderRadius:12, border:'1px solid #FED7AA', padding:'14px 16px' }}>
                  <p style={{ margin:0, fontSize:13, color:'#78716C', lineHeight:1.6 }}>
                    💡 <strong>Astuce :</strong> Ajoutez ce lien dans votre signature email pour que vos correspondants puissent réserver directement.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}