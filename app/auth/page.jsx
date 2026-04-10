'use client'
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [message, setMessage] = useState('')
  const router = useRouter()

  const handleAuth = async () => {
    setMessage('')

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return setMessage(error.message)
      router.push('/dashboard')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) return setMessage(error.message)
      setMessage('Vérifie ton email pour confirmer ton compte.')
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '100px auto', padding: 24 }}>
      <h1>{isLogin ? 'Connexion' : 'Inscription'}</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        style={{ display: 'block', width: '100%', marginBottom: 12, padding: 8 }}
      />
      <input
        type="password"
        placeholder="Mot de passe"
        value={password}
        onChange={e => setPassword(e.target.value)}
        style={{ display: 'block', width: '100%', marginBottom: 12, padding: 8 }}
      />

      <button onClick={handleAuth} style={{ width: '100%', padding: 10, marginBottom: 12 }}>
        {isLogin ? 'Se connecter' : "S'inscrire"}
      </button>

      <button
        style={{ background: 'none', border: 'none', color: 'blue', cursor: 'pointer', padding: 0 }}
        onClick={() => setIsLogin(!isLogin)}
      >
        {isLogin ? "Pas encore de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
      </button>

      {message && <p style={{ color: 'red', marginTop: 12 }}>{message}</p>}
    </div>
  )
}