'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return router.push('/auth')
      setUser(session.user)
      const { data } = await supabase
        .from('appointments')
        .select('*')
        .eq('user_id', session.user.id)
        .order('date', { ascending: true })
      setAppointments(data || [])
      setLoading(false)
    }
    init()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/book/${user.id}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubscribe = async () => {
    const res = await fetch('/api/create-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id })
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui' }}>
      <p>Chargement...</p>
    </div>
  )

  const today = new Date().toISOString().split('T')[0]
  const bookingLink = typeof window !== 'undefined' ? `${window.location.origin}/book/${user?.id}` : ''

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>

      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0f172a' }}>AutoClient</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 14, color: '#64748b' }}>{user?.email}</span>
          <button onClick={handleLogout} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', fontSize: 14, color: '#374151' }}>
            Déconnexion
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 16px' }}>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total RDV', value: appointments.length },
            { label: "Aujourd'hui", value: appointments.filter(a => a.date === today).length },
            { label: 'À venir', value: appointments.filter(a => a.date >= today).length },
          ].map(stat => (
            <div key={stat.label} style={{ flex: 1, background: 'white', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <p style={{ margin: 0, fontSize: 13, color: '#64748b', marginBottom: 8 }}>{stat.label}</p>
              <p style={{ margin: 0, fontSize: 32, fontWeight: 700, color: '#0f172a' }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Liste RDV */}
        <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9' }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#0f172a' }}>Rendez-vous à venir</h2>
          </div>

          {appointments.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8' }}>
              <p style={{ fontSize: 16 }}>Aucun rendez-vous pour le moment.</p>
              <p style={{ fontSize: 14 }}>Partagez votre lien de réservation pour recevoir vos premiers RDV.</p>
            </div>
          ) : (
            appointments.map(apt => (
              <div key={apt.id} style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: '#0f172a', fontSize: 15 }}>{apt.client_name}</p>
                  <p style={{ margin: 0, fontSize: 13, color: '#64748b', marginTop: 2 }}>
                    {apt.client_email} {apt.client_phone && `· ${apt.client_phone}`}
                  </p>
                  {apt.notes && <p style={{ margin: 0, fontSize: 13, color: '#94a3b8', marginTop: 2 }}>{apt.notes}</p>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: 0, fontWeight: 600, color: '#2563eb', fontSize: 15 }}>{formatDate(apt.date)}</p>
                  <p style={{ margin: 0, fontSize: 13, color: '#64748b', marginTop: 2 }}>{apt.time?.slice(0, 5)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Abonnement */}
        <div style={{ marginBottom: 24, background: 'white', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: '#0f172a', fontSize: 16 }}>Plan Solo — 29€/mois</p>
              <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748b' }}>50 RDV/mois, page de réservation personnalisée</p>
            </div>
            <button onClick={handleSubscribe} style={{
              padding: '10px 20px', borderRadius: 8, background: '#2563eb', color: 'white',
              border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 15
            }}>
              S'abonner
            </button>
          </div>
        </div>

        {/* Lien de réservation */}
        <div style={{ background: '#eff6ff', borderRadius: 12, padding: 24, border: '1px solid #bfdbfe' }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#1d4ed8', marginBottom: 8 }}>Votre lien de réservation</p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <p style={{ margin: 0, fontSize: 13, color: '#3b82f6', fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>
              {bookingLink}
            </p>
            <button onClick={handleCopy} style={{
              padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500,
              background: copied ? '#22c55e' : '#2563eb', color: 'white', whiteSpace: 'nowrap', transition: 'background 0.2s'
            }}>
              {copied ? '✓ Copié !' : 'Copier'}
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#64748b', marginTop: 8 }}>Partagez ce lien avec vos clients pour qu'ils puissent réserver en ligne.</p>
        </div>

      </div>
    </div>
  )
}