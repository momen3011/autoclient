'use client'
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLogin, setIsLogin] = useState(true)
  const [isForgot, setIsForgot] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 15,
    border: '1px solid #e2e8f0', outline: 'none', boxSizing: 'border-box',
    background: '#f8fafc', color: '#1e293b'
  }

  const handleAuth = async () => {
    setLoading(true)
    setMessage('')

    if (isForgot) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })
      setLoading(false)
      if (error) { setMessageType('error'); return setMessage(error.message) }
      setMessageType('success')
      return setMessage('Email envoyé ! Vérifie ta boîte mail.')
    }

    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      setLoading(false)
      if (error) { setMessageType('error'); return setMessage('Email ou mot de passe incorrect.') }

      // 🔵 Après connexion : vérifie si le profil existe déjà
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', data.user.id)
        .maybeSingle()

      router.push(profile ? '/dashboard' : '/onboarding')

    } else {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/onboarding` } // ✅ Modif 1 : redirige vers /onboarding après confirmation email
      })
      setLoading(false)
      if (error) { setMessageType('error'); return setMessage(error.message) }
      setMessageType('success')
      setMessage('Compte créé ! Vérifie ton email pour confirmer.')
    }
  }

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/onboarding` } // ✅ Modif 2 : Google redirige aussi vers /onboarding
    })
  }

  const socialButtonStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 15, fontWeight: 500,
    border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', color: '#374151',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 420, background: 'white', borderRadius: 16, padding: 40, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' }}>
            {isForgot ? 'Mot de passe oublié' : isLogin ? 'Bon retour 👋' : 'Créer un compte'}
          </h1>
          <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 14 }}>
            {isForgot ? 'Entre ton email pour recevoir un lien de réinitialisation.' : isLogin ? 'Connecte-toi à ton espace.' : 'Commence gratuitement.'}
          </p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>Email</label>
          <input type="email" placeholder="jean@email.com" value={email}
            onChange={e => setEmail(e.target.value)} style={inputStyle} />
        </div>

        {!isForgot && (
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>Mot de passe</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ ...inputStyle, paddingRight: 44 }}
              />
              <button onClick={() => setShowPassword(!showPassword)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 13
              }}>
                {showPassword ? 'Cacher' : 'Voir'}
              </button>
            </div>
          </div>
        )}

        {isLogin && !isForgot && (
          <div style={{ textAlign: 'right', marginBottom: 20 }}>
            <button onClick={() => { setIsForgot(true); setMessage('') }} style={{
              background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: 13
            }}>
              Mot de passe oublié ?
            </button>
          </div>
        )}

        {message && (
          <p style={{ color: messageType === 'error' ? '#ef4444' : '#22c55e', fontSize: 14, margin: '0 0 16px' }}>
            {message}
          </p>
        )}

        <button onClick={handleAuth} disabled={loading} style={{
          width: '100%', padding: '12px 0', borderRadius: 8, fontSize: 16, fontWeight: 600,
          background: loading ? '#93c5fd' : '#2563eb', color: 'white', border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer', marginBottom: 20
        }}>
          {loading ? 'Chargement...' : isForgot ? 'Envoyer le lien' : isLogin ? 'Se connecter' : "S'inscrire"}
        </button>

        {!isForgot && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
              <span style={{ fontSize: 13, color: '#94a3b8' }}>ou continuer avec</span>
              <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
            </div>
            <button onClick={handleGoogle} style={socialButtonStyle}>
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continuer avec Google
            </button>
          </>
        )}

        {!isForgot ? (
          <p style={{ textAlign: 'center', fontSize: 14, color: '#64748b', margin: 0 }}>
            {isLogin ? "Pas encore de compte ? " : "Déjà un compte ? "}
            <button onClick={() => { setIsLogin(!isLogin); setMessage('') }} style={{
              background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: 14, fontWeight: 500
            }}>
              {isLogin ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
        ) : (
          <p style={{ textAlign: 'center', fontSize: 14, color: '#64748b', margin: 0 }}>
            <button onClick={() => { setIsForgot(false); setMessage('') }} style={{
              background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: 14
            }}>
              ← Retour à la connexion
            </button>
          </p>
        )}
      </div>
    </div>
  )
}