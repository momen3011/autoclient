'use client'
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

const Icon = ({ d, size = 16, stroke = 'currentColor', strokeWidth = 1.75 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((path, i) => <path key={i} d={path} />) : <path d={d} />}
  </svg>
)

const ICONS = {
  arrow:    'M5 12h14M12 5l7 7-7 7',
  arrowL:   'M19 12H5M12 19l-7-7 7-7',
  check:    'M20 6L9 17l-5-5',
  user:     ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  clock:    ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  rocket:   ['M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z','M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11A22.35 22.35 0 0 1 12 15z','M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0','M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'],
  link:     ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71','M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  copy:     ['M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2','M16 4h2a2 2 0 0 1 2 2v4','M21 14H11','M15 10l-4 4 4 4'],
  calendar: ['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18'],
  star:     ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
}

const DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`)
const DURATIONS = [15, 30, 45, 60, 90]

const SPECIALTIES = [
  { id: 'coach', label: 'Coach', emoji: '💪' },
  { id: 'psy', label: 'Psychologue', emoji: '🧠' },
  { id: 'kine', label: 'Kiné', emoji: '🦴' },
  { id: 'medecin', label: 'Médecin', emoji: '🩺' },
  { id: 'avocat', label: 'Avocat', emoji: '⚖️' },
  { id: 'comptable', label: 'Comptable', emoji: '📊' },
  { id: 'coiffeur', label: 'Coiffeur', emoji: '✂️' },
  { id: 'consultant', label: 'Consultant', emoji: '💼' },
  { id: 'prof', label: 'Professeur', emoji: '📚' },
  { id: 'autre', label: 'Autre', emoji: '✨' },
]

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

const inputStyle = {
  width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid #F5EBE0',
  fontSize: 15, color: '#1C1917', background: 'white', outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s', fontFamily: 'inherit'
}

export default function Onboarding() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [dir, setDir] = useState(1) // 1 = forward, -1 = backward
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [usernameError, setUsernameError] = useState('')

  // Step 1
  const [fullName, setFullName]   = useState('')
  const [username, setUsername]   = useState('')
  const [specialty, setSpecialty] = useState('')

  // Step 2
  const [duration, setDuration] = useState(30)
  const [availability, setAvailability] = useState({
    Lundi:    { enabled: true,  start: '09:00', end: '18:00' },
    Mardi:    { enabled: true,  start: '09:00', end: '18:00' },
    Mercredi: { enabled: true,  start: '09:00', end: '18:00' },
    Jeudi:    { enabled: true,  start: '09:00', end: '18:00' },
    Vendredi: { enabled: true,  start: '09:00', end: '18:00' },
    Samedi:   { enabled: false, start: '09:00', end: '13:00' },
    Dimanche: { enabled: false, start: '09:00', end: '13:00' },
  })

  const goTo = (n) => { setDir(n > step ? 1 : -1); setStep(n) }

  const checkUsername = async () => {
    if (!username) return false
    const { data } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle()
    if (data) { setUsernameError('Ce nom d\'utilisateur est déjà pris.'); return false }
    setUsernameError(''); return true
  }

  const handleNext = async () => {
    if (step === 1) {
      const ok = await checkUsername()
      if (!ok) return
    }
    if (step < 3) goTo(step + 1)
  }

  const handleFinish = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    const trialEnd = new Date(); trialEnd.setDate(trialEnd.getDate() + 30)
    await supabase.from('profiles').upsert({
      user_id: user.id,
      full_name: fullName,
      username,
      specialty,
      appointment_duration: duration,
      availability,
      notif_email: true,
      trial_ends_at: trialEnd.toISOString(),
    })
    setSaving(false)
    goTo(3)
  }

  const copyLink = () => {
    navigator.clipboard.writeText(`https://rdvpro.space/${username}`)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  const step1Valid = fullName.trim().length >= 2 && username.trim().length >= 2 && specialty
  const step2Valid = true

  const STEPS = [
    { num: 1, label: 'Profil' },
    { num: 2, label: 'Disponibilités' },
    { num: 3, label: 'C\'est parti !' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF7', display: 'flex', flexDirection: 'column', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes slideIn  { from { opacity:0; transform:translateX(${dir > 0 ? '32px' : '-32px'}); } to { opacity:1; transform:translateX(0); } }
        @keyframes spin     { to { transform:rotate(360deg); } }
        @keyframes bounceIn { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
        @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        .slide-in   { animation: slideIn 0.38s cubic-bezier(0.16,1,0.3,1) both; }
        .inp:focus  { border-color: #F97316 !important; box-shadow: 0 0 0 3px rgba(249,115,22,0.1) !important; }
        .cta-btn    { transition: opacity 0.15s, transform 0.15s; }
        .cta-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .spec-btn   { transition: all 0.15s; }
        .spec-btn:hover { border-color: #FED7AA !important; background: #FFF7ED !important; transform: translateY(-1px); }
        .dur-btn    { transition: all 0.15s; }
        .dur-btn:hover { border-color: #FED7AA !important; background: #FFF7ED !important; }
        select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23A8A29E' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:32px !important; }
      `}</style>

      {/* ── TOP NAV ── */}
      <nav style={{ padding: '18px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F5EBE0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: '#F97316', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon d={['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18']} size={15} stroke="white" strokeWidth={2.2} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 16, color: '#1C1917', letterSpacing: '-0.4px' }}>RDVPro</span>
        </div>

        {/* Progress steps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {STEPS.map((s, i) => (
            <div key={s.num} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, transition: 'all 0.3s',
                  background: step > s.num ? '#F97316' : step === s.num ? '#1C1917' : '#F5EBE0',
                  color: step >= s.num ? 'white' : '#A8A29E',
                }}>
                  {step > s.num ? <Icon d={ICONS.check} size={13} stroke="white" strokeWidth={2.5} /> : s.num}
                </div>
                <span style={{ fontSize: 13, fontWeight: step === s.num ? 700 : 400, color: step === s.num ? '#1C1917' : '#A8A29E', transition: 'all 0.3s' }}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ width: 40, height: 2, margin: '0 12px', background: step > s.num ? '#F97316' : '#F5EBE0', transition: 'background 0.4s', borderRadius: 1 }} />
              )}
            </div>
          ))}
        </div>

        <div style={{ width: 120 }} />
      </nav>

      {/* ── CONTENT ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}>
        <div style={{ width: '100%', maxWidth: 580 }}>

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <div className="slide-in">
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>👋</div>
                <h1 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 800, color: '#1C1917', letterSpacing: '-0.8px' }}>Bienvenue sur RDVPro !</h1>
                <p style={{ margin: 0, fontSize: 16, color: '#78716C' }}>Créez votre profil en 2 minutes pour recevoir vos premiers rendez-vous.</p>
              </div>

              <div style={{ background: 'white', borderRadius: 20, border: '1.5px solid #F5EBE0', padding: '32px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 22 }}>

                {/* Nom */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#44403C', marginBottom: 8 }}>Votre nom complet</label>
                  <input className="inp" value={fullName} onChange={e => setFullName(e.target.value)}
                    placeholder="Jean Dupont" style={inputStyle} autoFocus />
                </div>

                {/* Username */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#44403C', marginBottom: 4 }}>Votre lien de réservation</label>
                  <p style={{ margin: '0 0 8px', fontSize: 12, color: '#A8A29E' }}>Ce sera votre adresse publique : rdvpro.space/<strong>{username || 'votre-nom'}</strong></p>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#A8A29E', fontSize: 15 }}>@</span>
                    <input className="inp" value={username}
                      onChange={e => { setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')); setUsernameError('') }}
                      placeholder="jean-dupont" style={{ ...inputStyle, paddingLeft: 32 }} />
                  </div>
                  {usernameError && <p style={{ margin: '6px 0 0', fontSize: 12, color: '#DC2626' }}>{usernameError}</p>}
                </div>

                {/* Spécialité */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#44403C', marginBottom: 12 }}>Votre activité</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
                    {SPECIALTIES.map(s => (
                      <button key={s.id} className="spec-btn" onClick={() => setSpecialty(s.id)} style={{
                        padding: '12px 8px', borderRadius: 12, border: specialty === s.id ? '2px solid #F97316' : '1.5px solid #F5EBE0',
                        background: specialty === s.id ? '#FFF7ED' : 'white', cursor: 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6
                      }}>
                        <span style={{ fontSize: 22 }}>{s.emoji}</span>
                        <span style={{ fontSize: 11, fontWeight: specialty === s.id ? 700 : 500, color: specialty === s.id ? '#F97316' : '#78716C', textAlign: 'center', lineHeight: 1.2 }}>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                <button onClick={handleNext} className="cta-btn" disabled={!step1Valid} style={{
                  padding: '13px 28px', borderRadius: 12, fontSize: 15, fontWeight: 700,
                  background: step1Valid ? '#F97316' : '#F5EBE0', color: step1Valid ? 'white' : '#A8A29E',
                  border: 'none', cursor: step1Valid ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', gap: 9, transition: 'background 0.2s'
                }}>
                  Continuer <Icon d={ICONS.arrow} size={16} stroke={step1Valid ? 'white' : '#A8A29E'} />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <div className="slide-in">
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>🗓️</div>
                <h1 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 800, color: '#1C1917', letterSpacing: '-0.8px' }}>Vos disponibilités</h1>
                <p style={{ margin: 0, fontSize: 16, color: '#78716C' }}>Quand êtes-vous disponible pour recevoir des clients ?</p>
              </div>

              <div style={{ background: 'white', borderRadius: 20, border: '1.5px solid #F5EBE0', padding: '32px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Durée */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#44403C', marginBottom: 4 }}>Durée d'un rendez-vous</label>
                  <p style={{ margin: '0 0 12px', fontSize: 12, color: '#A8A29E' }}>Vous pourrez changer ça plus tard dans les paramètres.</p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {DURATIONS.map(d => (
                      <button key={d} className="dur-btn" onClick={() => setDuration(d)} style={{
                        padding: '10px 20px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                        border: duration === d ? '2px solid #F97316' : '1.5px solid #F5EBE0',
                        background: duration === d ? '#FFF7ED' : 'white',
                        color: duration === d ? '#F97316' : '#78716C', transition: 'all 0.15s'
                      }}>
                        {d} min
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dispo */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#44403C', marginBottom: 12 }}>Jours et horaires</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {DAYS.map(day => {
                      const d = availability[day]
                      return (
                        <div key={day} style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 12,
                          background: d.enabled ? '#FFFBF7' : '#F9F5F0',
                          border: `1.5px solid ${d.enabled ? '#FED7AA' : '#F5EBE0'}`, transition: 'all 0.2s'
                        }}>
                          <Toggle checked={d.enabled} onChange={() => setAvailability(a => ({ ...a, [day]: { ...a[day], enabled: !a[day].enabled } }))} />
                          <span style={{ width: 80, fontSize: 13, fontWeight: 600, color: d.enabled ? '#1C1917' : '#A8A29E' }}>{day}</span>
                          {d.enabled ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                              <select className="inp" value={d.start} onChange={e => setAvailability(a => ({ ...a, [day]: { ...a[day], start: e.target.value } }))}
                                style={{ ...inputStyle, padding: '8px 32px 8px 12px', fontSize: 13, width: 'auto', flex: 1, cursor: 'pointer' }}>
                                {HOURS.map(h => <option key={h}>{h}</option>)}
                              </select>
                              <span style={{ fontSize: 13, color: '#A8A29E', flexShrink: 0 }}>→</span>
                              <select className="inp" value={d.end} onChange={e => setAvailability(a => ({ ...a, [day]: { ...a[day], end: e.target.value } }))}
                                style={{ ...inputStyle, padding: '8px 32px 8px 12px', fontSize: 13, width: 'auto', flex: 1, cursor: 'pointer' }}>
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
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
                <button onClick={() => goTo(1)} className="cta-btn" style={{
                  padding: '13px 22px', borderRadius: 12, fontSize: 14, fontWeight: 600,
                  background: 'white', color: '#78716C', border: '1.5px solid #F5EBE0', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <Icon d={ICONS.arrowL} size={15} stroke="#78716C" /> Retour
                </button>
                <button onClick={handleFinish} className="cta-btn" disabled={saving} style={{
                  padding: '13px 28px', borderRadius: 12, fontSize: 15, fontWeight: 700,
                  background: '#F97316', color: 'white', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 9
                }}>
                  {saving
                    ? <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Création…</>
                    : <>Créer mon compte <Icon d={ICONS.rocket} size={16} stroke="white" /></>
                  }
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3 — SUCCESS ── */}
          {step === 3 && (
            <div className="slide-in" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 72, marginBottom: 24, animation: 'bounceIn 0.6s cubic-bezier(0.16,1,0.3,1) both, float 3s ease-in-out 0.6s infinite' }}>🎉</div>
              <h1 style={{ margin: '0 0 10px', fontSize: 30, fontWeight: 800, color: '#1C1917', letterSpacing: '-1px' }}>Votre page est prête !</h1>
              <p style={{ margin: '0 0 36px', fontSize: 16, color: '#78716C', lineHeight: 1.6 }}>
                Partagez votre lien pour recevoir vos premiers rendez-vous.
              </p>

              {/* Link card */}
              <div style={{ background: 'white', borderRadius: 20, border: '1.5px solid #F5EBE0', padding: '28px 32px', marginBottom: 28, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
                <p style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, color: '#44403C' }}>Votre lien de réservation</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, padding: '12px 16px', background: '#FFF7ED', borderRadius: 10, border: '1px solid #FED7AA', fontSize: 14, fontWeight: 600, color: '#F97316', textAlign: 'left', fontFamily: 'monospace' }}>
                    rdvpro.space/{username}
                  </div>
                  <button onClick={copyLink} className="cta-btn" style={{
                    padding: '12px 18px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                    background: copied ? '#16A34A' : '#1C1917', color: 'white', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0, transition: 'background 0.2s'
                  }}>
                    <Icon d={copied ? ICONS.check : ICONS.copy} size={14} stroke="white" />
                    {copied ? 'Copié !' : 'Copier'}
                  </button>
                </div>
              </div>

              {/* Quick tips */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 32 }}>
                {[
                  { icon: '📱', title: 'Instagram', desc: 'Ajoutez le lien dans votre bio' },
                  { icon: '💬', title: 'WhatsApp', desc: 'Partagez dans vos groupes clients' },
                  { icon: '🌐', title: 'Site web', desc: 'Intégrez le bouton sur votre site' },
                ].map(t => (
                  <div key={t.title} style={{ background: 'white', borderRadius: 14, border: '1.5px solid #F5EBE0', padding: '16px 14px' }}>
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{t.icon}</div>
                    <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 700, color: '#1C1917' }}>{t.title}</p>
                    <p style={{ margin: 0, fontSize: 12, color: '#A8A29E', lineHeight: 1.4 }}>{t.desc}</p>
                  </div>
                ))}
              </div>

              <button onClick={() => router.push('/dashboard')} className="cta-btn" style={{
                padding: '14px 32px', borderRadius: 14, fontSize: 15, fontWeight: 700,
                background: '#F97316', color: 'white', border: 'none', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 10
              }}>
                Accéder à mon dashboard <Icon d={ICONS.arrow} size={16} stroke="white" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}