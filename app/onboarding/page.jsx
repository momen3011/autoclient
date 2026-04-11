'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

const DAYS = [
  { key: 'monday',    label: 'Lundi' },
  { key: 'tuesday',   label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday',  label: 'Jeudi' },
  { key: 'friday',    label: 'Vendredi' },
  { key: 'saturday',  label: 'Samedi' },
  { key: 'sunday',    label: 'Dimanche' },
]

const DURATIONS = [15, 30, 45, 60, 90, 120]

const DEFAULT_SLOTS = {
  monday:    { active: true,  start: '09:00', end: '17:00' },
  tuesday:   { active: true,  start: '09:00', end: '17:00' },
  wednesday: { active: true,  start: '09:00', end: '17:00' },
  thursday:  { active: true,  start: '09:00', end: '17:00' },
  friday:    { active: true,  start: '09:00', end: '17:00' },
  saturday:  { active: false, start: '09:00', end: '12:00' },
  sunday:    { active: false, start: '09:00', end: '12:00' },
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [userId, setUserId] = useState(null)

  // Step 1
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [usernameError, setUsernameError] = useState('')
  const [checkingUsername, setCheckingUsername] = useState(false)

  // Step 2
  const [serviceName, setServiceName] = useState('')
  const [duration, setDuration] = useState(60)

  // Step 3
  const [slots, setSlots] = useState(DEFAULT_SLOTS)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data?.user) return router.push('/auth')
      setUserId(data.user.id)
    })
  }, [])

  const checkUsername = async (val) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9-]/g, '-')
    setUsername(clean)
    if (clean.length < 3) { setUsernameError(''); return }
    setCheckingUsername(true)
    const { data } = await supabase.from('profiles').select('id').eq('username', clean).maybeSingle()
    setCheckingUsername(false)
    setUsernameError(data ? "Ce nom d'utilisateur est déjà pris." : '')
  }

  const handleNext = () => {
    setError('')
    if (step === 1) {
      if (!fullName.trim()) return setError('Entre ton prénom et nom.')
      if (username.length < 3) return setError("Le nom d'utilisateur doit faire au moins 3 caractères.")
      if (usernameError) return setError(usernameError)
    }
    if (step === 2) {
      if (!serviceName.trim()) return setError('Nomme ton service.')
    }
    setStep(s => s + 1)
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    const { error: profileError } = await supabase.from('profiles').upsert({
     user_id: userId,   
      username,
      full_name: fullName,
      bio,
      service_name: serviceName,
      duration_minutes: duration,
    })

    if (profileError) {
      setLoading(false)
      return setError('Erreur lors de la création du profil. Réessaie.')
    }

    const { data: profile } = await supabase
      .from('profiles').select('id').eq('user_id', userId).single()

    const availabilities = DAYS
      .filter(d => slots[d.key].active)
      .map(d => ({
        profile_id: profile.id,
        day_of_week: d.key,
        start_time: slots[d.key].start,
        end_time: slots[d.key].end,
      }))

    await supabase.from('availabilities').insert(availabilities)
    router.push('/dashboard')
  }

  const toggleDay = (key) => setSlots(s => ({ ...s, [key]: { ...s[key], active: !s[key].active } }))
  const updateSlot = (key, field, val) => setSlots(s => ({ ...s, [key]: { ...s[key], [field]: val } }))

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 15,
    border: '1px solid #e2e8f0', outline: 'none', boxSizing: 'border-box',
    background: '#f8fafc', color: '#1e293b', fontFamily: 'inherit'
  }
  const labelStyle = { display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 520, background: 'white', borderRadius: 20, padding: '40px 40px 36px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>

        {/* Progress */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {['Profil', 'Service', 'Disponibilités'].map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: step > i + 1 ? '#22c55e' : step === i + 1 ? '#2563eb' : '#e2e8f0',
                  color: step >= i + 1 ? 'white' : '#94a3b8',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, flexShrink: 0, transition: 'background 0.3s'
                }}>
                  {step > i + 1
                    ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                    : i + 1}
                </div>
                <span style={{ fontSize: 13, fontWeight: step === i + 1 ? 600 : 400, color: step === i + 1 ? '#0f172a' : '#94a3b8' }}>{label}</span>
                {i < 2 && <div style={{ width: 48, height: 1, background: step > i + 1 ? '#22c55e' : '#e2e8f0', margin: '0 4px', transition: 'background 0.3s' }} />}
              </div>
            ))}
          </div>
        </div>

        {/* STEP 1 — Profil */}
        {step === 1 && (
          <>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.4px' }}>Crée ton profil</h2>
            <p style={{ margin: '0 0 28px', color: '#64748b', fontSize: 14 }}>Ces infos seront visibles sur ta page de réservation.</p>

            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Prénom et nom</label>
              <input placeholder="Ex : Marie Dupont" value={fullName} onChange={e => setFullName(e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Ton lien de réservation</label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', background: '#f8fafc' }}>
                <span style={{ padding: '10px 12px', fontSize: 15, color: '#94a3b8', borderRight: '1px solid #e2e8f0', background: '#f1f5f9', whiteSpace: 'nowrap' }}>rdvpro.space/</span>
                <input
                  placeholder="marie-dupont"
                  value={username}
                  onChange={e => checkUsername(e.target.value)}
                  style={{ ...inputStyle, border: 'none', borderRadius: 0, background: 'transparent' }}
                />
                {checkingUsername && <span style={{ padding: '0 12px', fontSize: 12, color: '#94a3b8' }}>…</span>}
                {!checkingUsername && username.length >= 3 && !usernameError && (
                  <span style={{ padding: '0 12px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                )}
              </div>
              {usernameError && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#ef4444' }}>{usernameError}</p>}
              {!usernameError && username.length >= 3 && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#22c55e' }}>✓ Disponible</p>}
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Bio courte <span style={{ color: '#94a3b8', fontWeight: 400 }}>(optionnel)</span></label>
              <textarea
                placeholder="Ex : Coach sportif certifié · Paris · Séances en ligne et présentiel"
                value={bio} onChange={e => setBio(e.target.value)} rows={2}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
              />
            </div>
          </>
        )}

        {/* STEP 2 — Service */}
        {step === 2 && (
          <>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.4px' }}>Ton service</h2>
            <p style={{ margin: '0 0 28px', color: '#64748b', fontSize: 14 }}>Comment s'appelle ce que tu proposes, et combien de temps ça dure ?</p>

            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Nom du service</label>
              <input placeholder="Ex : Séance de coaching, Consultation, Cours particulier…" value={serviceName} onChange={e => setServiceName(e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginBottom: 8 }}>
              <label style={labelStyle}>Durée du rendez-vous</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {DURATIONS.map(d => (
                  <button key={d} onClick={() => setDuration(d)} style={{
                    padding: '9px 18px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    border: duration === d ? '2px solid #2563eb' : '1px solid #e2e8f0',
                    background: duration === d ? '#eff6ff' : 'white',
                    color: duration === d ? '#2563eb' : '#374151', transition: 'all 0.15s'
                  }}>
                    {d < 60 ? `${d} min` : d === 60 ? '1h' : d === 90 ? '1h30' : '2h'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 24, padding: '14px 16px', background: '#f0f9ff', borderRadius: 10, border: '1px solid #bae6fd' }}>
              <p style={{ margin: 0, fontSize: 13, color: '#0369a1' }}>
                💡 Tes clients verront des créneaux de <strong>{duration < 60 ? `${duration} min` : duration === 60 ? '1h' : duration === 90 ? '1h30' : '2h'}</strong> sur ta page de réservation.
              </p>
            </div>
          </>
        )}

        {/* STEP 3 — Disponibilités */}
        {step === 3 && (
          <>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.4px' }}>Tes disponibilités</h2>
            <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: 14 }}>Active les jours où tu es disponible et configure tes horaires.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {DAYS.map(({ key, label }) => (
                <div key={key} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                  borderRadius: 10, border: `1px solid ${slots[key].active ? '#bfdbfe' : '#e2e8f0'}`,
                  background: slots[key].active ? '#f0f9ff' : '#fafafa', transition: 'all 0.15s'
                }}>
                  <button onClick={() => toggleDay(key)} style={{
                    width: 36, height: 20, borderRadius: 10, border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0,
                    background: slots[key].active ? '#2563eb' : '#cbd5e1', position: 'relative', transition: 'background 0.2s'
                  }}>
                    <div style={{
                      position: 'absolute', top: 2, left: slots[key].active ? 18 : 2,
                      width: 16, height: 16, borderRadius: '50%', background: 'white',
                      transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </button>
                  <span style={{ fontSize: 14, fontWeight: 600, color: slots[key].active ? '#1e40af' : '#94a3b8', width: 80, flexShrink: 0 }}>{label}</span>
                  {slots[key].active ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input type="time" value={slots[key].start} onChange={e => updateSlot(key, 'start', e.target.value)}
                        style={{ ...inputStyle, width: 'auto', padding: '5px 8px', fontSize: 13, background: 'white' }} />
                      <span style={{ fontSize: 13, color: '#94a3b8' }}>→</span>
                      <input type="time" value={slots[key].end} onChange={e => updateSlot(key, 'end', e.target.value)}
                        style={{ ...inputStyle, width: 'auto', padding: '5px 8px', fontSize: 13, background: 'white' }} />
                    </div>
                  ) : (
                    <span style={{ fontSize: 13, color: '#cbd5e1' }}>Indisponible</span>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {error && <p style={{ margin: '16px 0 0', fontSize: 14, color: '#ef4444' }}>{error}</p>}

        <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
          {step > 1 && (
            <button onClick={() => setStep(s => s - 1)} style={{
              flex: 1, padding: '12px 0', borderRadius: 8, fontSize: 15, fontWeight: 600,
              border: '1px solid #e2e8f0', background: 'white', color: '#374151', cursor: 'pointer'
            }}>← Retour</button>
          )}
          {step < 3 ? (
            <button onClick={handleNext} style={{
              flex: 2, padding: '12px 0', borderRadius: 8, fontSize: 15, fontWeight: 700,
              background: '#2563eb', color: 'white', border: 'none', cursor: 'pointer'
            }}>Continuer →</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} style={{
              flex: 2, padding: '12px 0', borderRadius: 8, fontSize: 15, fontWeight: 700,
              background: loading ? '#93c5fd' : '#2563eb', color: 'white', border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}>
              {loading ? 'Création en cours…' : 'Terminer et accéder au dashboard →'}
            </button>
          )}
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', margin: '16px 0 0' }}>
          Tu pourras modifier tout ça depuis ton dashboard à tout moment.
        </p>
      </div>
    </div>
  )
}