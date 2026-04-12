'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter, useSearchParams } from 'next/navigation'

const Icon = ({ d, size=16, stroke='currentColor', strokeWidth=1.75 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p,i)=><path key={i} d={p}/>) : <path d={d}/>}
  </svg>
)
const EYE_ON  = ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z','M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z']
const EYE_OFF = ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94','M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19','M1 1l22 22']

import { Suspense } from 'react'

function AuthContent() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const [mode,     setMode]     = useState('login') // login | signup | forgot
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')

  useEffect(() => {
    if (searchParams.get('mode') === 'signup') setMode('signup')
  }, [searchParams])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setSuccess(''); setLoading(true)
    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email)
        if (error) throw error
        setSuccess('Email envoyé ! Vérifiez votre boîte mail.')
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setSuccess('Compte créé ! Vérifiez votre email pour confirmer.')
        setTimeout(() => router.push('/onboarding'), 1500)
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.push('/dashboard')
      }
    } catch (err) {
      const msgs = {
        'Invalid login credentials': 'Email ou mot de passe incorrect.',
        'User already registered': 'Un compte existe déjà avec cet email.',
        'Password should be at least 6 characters': 'Mot de passe trop court (6 caractères min).',
      }
      setError(msgs[err.message] || err.message)
    }
    setLoading(false)
  }

  const titles = { login:'Bon retour 👋', signup:'Créez votre compte', forgot:'Mot de passe oublié' }
  const subs   = { login:'Connectez-vous à votre espace RDVPro', signup:'C\'est gratuit, aucune CB requise', forgot:'On vous envoie un lien de réinitialisation' }

  return (
    <div style={{ minHeight:'100dvh', background:'#FFFBF7', fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', display:'flex', flexDirection:'column' }}>
      <style>{`* { box-sizing:border-box; } .inp:focus { border-color:#F97316 !important; box-shadow:0 0 0 3px rgba(249,115,22,0.12) !important; } @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}} .fade-up{animation:fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both}`}</style>

      {/* Top nav */}
      <nav style={{ padding:'16px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid #F5EBE0' }}>
        <button onClick={()=>router.push('/')} style={{ display:'flex', alignItems:'center', gap:8, background:'none', border:'none', cursor:'pointer' }}>
          <div style={{ width:28,height:28,background:'#F97316',borderRadius:7,display:'flex',alignItems:'center',justifyContent:'center' }}>
            <Icon d={['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18']} size={13} stroke="white" strokeWidth={2.2} />
          </div>
          <span style={{ fontWeight:800, fontSize:15, color:'#1C1917', letterSpacing:'-0.3px' }}>RDVPro</span>
        </button>
        <button onClick={()=>setMode(mode==='login'?'signup':'login')} style={{ fontSize:13, fontWeight:600, color:'#78716C', background:'none', border:'none', cursor:'pointer' }}>
          {mode==='login' ? 'Pas de compte ? Créer →' : 'Déjà un compte ? Connexion'}
        </button>
      </nav>

      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'32px 20px' }}>
        <div className="fade-up" style={{ width:'100%', maxWidth:420 }}>
          <div style={{ textAlign:'center', marginBottom:32 }}>
            <h1 style={{ fontSize:26, fontWeight:800, color:'#1C1917', letterSpacing:'-0.6px', marginBottom:6 }}>{titles[mode]}</h1>
            <p style={{ fontSize:14, color:'#78716C' }}>{subs[mode]}</p>
          </div>

          <div style={{ background:'white', borderRadius:20, border:'1.5px solid #F5EBE0', padding:'28px 24px', boxShadow:'0 4px 24px rgba(0,0,0,0.07)' }}>
            {error   && <div style={{ background:'#FEF2F2', border:'1px solid #FCA5A5', borderRadius:10, padding:'11px 14px', marginBottom:16, fontSize:13, color:'#DC2626' }}>{error}</div>}
            {success && <div style={{ background:'#F0FDF4', border:'1px solid #86EFAC', borderRadius:10, padding:'11px 14px', marginBottom:16, fontSize:13, color:'#16A34A' }}>{success}</div>}

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:6 }}>Email</label>
                <input className="inp" type="email" required value={email} onChange={e=>{setEmail(e.target.value);setError('')}}
                  placeholder="vous@example.com" autoComplete="email" inputMode="email"
                  style={{ width:'100%', padding:'12px 14px', borderRadius:11, border:'1.5px solid #F5EBE0', fontSize:15, color:'#1C1917', background:'white', outline:'none', fontFamily:'inherit' }} />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#44403C', marginBottom:6 }}>Mot de passe</label>
                  <div style={{ position:'relative' }}>
                    <input className="inp" type={showPwd?'text':'password'} required value={password} onChange={e=>{setPassword(e.target.value);setError('')}}
                      placeholder="••••••••" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={6}
                      style={{ width:'100%', padding:'12px 44px 12px 14px', borderRadius:11, border:'1.5px solid #F5EBE0', fontSize:15, color:'#1C1917', background:'white', outline:'none', fontFamily:'inherit' }} />
                    <button type="button" onClick={()=>setShowPwd(v=>!v)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', padding:4 }}>
                      <Icon d={showPwd?EYE_OFF:EYE_ON} size={16} stroke="#A8A29E" />
                    </button>
                  </div>
                  {mode==='login' && (
                    <button type="button" onClick={()=>{setMode('forgot');setError('');setSuccess('')}} style={{ marginTop:6, fontSize:12, color:'#F97316', background:'none', border:'none', cursor:'pointer', padding:0, fontWeight:600 }}>
                      Mot de passe oublié ?
                    </button>
                  )}
                </div>
              )}

              <button type="submit" disabled={loading} style={{ padding:'13px', borderRadius:12, fontSize:15, fontWeight:700, background:'#F97316', color:'white', border:'none', cursor: loading?'wait':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginTop:4, minHeight:50, transition:'opacity 0.15s' }}>
                {loading
                  ? <div style={{ width:18,height:18,border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.7s linear infinite' }} />
                  : mode==='login' ? 'Se connecter' : mode==='signup' ? 'Créer mon compte' : 'Envoyer le lien'
                }
              </button>
            </form>

            {mode==='forgot' && (
              <button onClick={()=>{setMode('login');setError('');setSuccess('')}} style={{ display:'block', textAlign:'center', width:'100%', marginTop:16, fontSize:13, color:'#78716C', background:'none', border:'none', cursor:'pointer', fontWeight:500 }}>
                ← Retour à la connexion
              </button>
            )}
          </div>

          {mode==='signup' && (
            <p style={{ textAlign:'center', marginTop:16, fontSize:11, color:'#A8A29E', lineHeight:1.5 }}>
              En créant un compte, vous acceptez nos <a href="#" style={{color:'#F97316'}}>CGU</a> et notre <a href="#" style={{color:'#F97316'}}>politique de confidentialité</a>.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f8fafc' }} />}>
      <AuthContent />
    </Suspense>
  )
}