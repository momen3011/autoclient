'use client'
import { useState, use } from 'react'
import { supabase } from '../../lib/supabase'

export default function BookPage({ params }) {
  const { userId } = use(params)
  const [form, setForm] = useState({
    client_name: '',
    client_email: '',
    client_phone: '',
    date: '',
    time: '',
    notes: ''
  })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const today = new Date().toISOString().split('T')[0]

  const handleSubmit = async () => {
    if (!form.client_name || !form.client_email || !form.date || !form.time) {
      setMessage('Merci de remplir tous les champs obligatoires.')
      return
    }
    setLoading(true)
    setMessage('')

    const { error } = await supabase.from('appointments').insert([{
      client_name: form.client_name,
      client_email: form.client_email,
      client_phone: form.client_phone,
      date: form.date,
      time: form.time,
      notes: form.notes,
      user_id: userId
    }])
setLoading(false)
if (error) return setMessage('Erreur : ' + error.message)

await fetch('/api/send-confirmation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    client_name: form.client_name,
    client_email: form.client_email,
    date: form.date,
    time: form.time
  })
})

setSubmitted(true)
  }

  if (submitted) return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f8fafc', fontFamily: 'system-ui, sans-serif'
    }}>
      <div style={{ textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>RDV confirmé !</h1>
        <p style={{ color: '#64748b', fontSize: 16 }}>Vous recevrez une confirmation par email sous peu.</p>
      </div>
    </div>
  )

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 15,
    border: '1px solid #e2e8f0', outline: 'none', boxSizing: 'border-box',
    background: '#f8fafc', color: '#1e293b'
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#f8fafc',
      fontFamily: 'system-ui, sans-serif', padding: '40px 16px'
    }}>
      <div style={{
        maxWidth: 480, margin: '0 auto', background: 'white',
        borderRadius: 16, padding: 40, boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, marginBottom: 6, color: '#0f172a' }}>
            Prendre un rendez-vous
          </h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: 15 }}>
            Remplissez le formulaire ci-dessous, nous vous confirmerons rapidement.
          </p>
        </div>

        {[
          { name: 'client_name', label: 'Nom complet', type: 'text', placeholder: 'Jean Dupont', required: true },
          { name: 'client_email', label: 'Email', type: 'email', placeholder: 'jean@email.com', required: true },
          { name: 'client_phone', label: 'Téléphone', type: 'tel', placeholder: '+33 6 00 00 00 00', required: false },
        ].map(field => (
          <div key={field.name} style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
              {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
            </label>
            <input
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              value={form[field.name]}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        ))}

        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
              Date <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input name="date" type="date" min={today} value={form.date} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
              Heure <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input name="time" type="time" value={form.time} onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
            Notes <span style={{ color: '#94a3b8', fontWeight: 400 }}>(optionnel)</span>
          </label>
          <textarea name="notes" placeholder="Motif de la consultation, informations utiles..."
            value={form.notes} onChange={handleChange}
            style={{ ...inputStyle, height: 90, resize: 'vertical' }} />
        </div>

        {message && (
          <p style={{ color: '#ef4444', fontSize: 14, margin: '0 0 16px' }}>{message}</p>
        )}

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', padding: '12px 0', borderRadius: 8, fontSize: 16, fontWeight: 600,
          background: loading ? '#93c5fd' : '#2563eb', color: 'white', border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}>
          {loading ? 'Envoi en cours...' : 'Confirmer le rendez-vous'}
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#94a3b8', marginTop: 16, marginBottom: 0 }}>
          Vos données sont sécurisées et ne seront jamais partagées.
        </p>
      </div>
    </div>
  )
}