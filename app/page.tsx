'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'


function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
 const [hoveredPlan, setHoveredPlan] = useState<string | null>(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true) }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return { ref, inView }
}


function FadeIn({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) {
  const { ref, inView } = useInView()
  return (
    <div ref={ref} style={{ opacity: inView ? 1 : 0, transform: inView ? 'translateY(0)' : 'translateY(24px)', transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s` }}>
      {children}
    </div>
  )
}


function MetierButton({ label, icon }: { label: string, icon: React.ReactNode }) {
  const [hovered, setHovered] = useState(false)
  return (
    <Link href="/auth" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 20px', borderRadius: 12,
      border: hovered ? '1.5px solid #F97316' : '1.5px solid #E7D9CE',
      background: hovered ? '#FFF7ED' : 'white',
      textDecoration: 'none', color: '#1C1917', fontSize: 15, fontWeight: 500,
      cursor: 'pointer', transition: 'all 0.2s ease'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {icon}
        {label}
      </div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={hovered ? '#F97316' : '#A8A29E'} strokeWidth="2.5" strokeLinecap="round" style={{ transform: hovered ? 'translateX(3px)' : 'translateX(0)', transition: 'all 0.2s ease' }}>
        <path d="M5 12h14M12 5l7 7-7 7"/>
      </svg>
    </Link>
  )
}


const METIERS = [
  { label: 'Coach ou formateur', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
  { label: 'Kiné ou thérapeute', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> },
  { label: 'Photographe ou créatif', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg> },
  { label: 'Autre indépendant', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg> },
]


export default function Home() {
  const [scrolled, setScrolled] = useState(false)
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background: '#FFFBF7', color: '#1C1917' }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .hero-text-1 { animation: fadeUp 0.7s ease 0.1s both; }
        .hero-text-2 { animation: fadeUp 0.7s ease 0.25s both; }
        .hero-text-3 { animation: fadeUp 0.7s ease 0.4s both; }
        .hero-text-4 { animation: fadeUp 0.7s ease 0.55s both; }
        .hero-text-5 { animation: fadeUp 0.7s ease 0.7s both; }
        .hero-right-1 { animation: fadeUp 0.7s ease 0.3s both; }
        .hero-right-2 { animation: fadeUp 0.7s ease 0.45s both; }
        .hero-right-3 { animation: fadeUp 0.7s ease 0.6s both; }
        .hero-right-4 { animation: fadeUp 0.7s ease 0.75s both; }
        .hero-right-5 { animation: fadeUp 0.7s ease 0.9s both; }
        .dot-pulse { animation: pulse 2s ease-in-out infinite; }

        @media (max-width: 768px) {

          /* ── Nav ── */
          .nav-links { display: none !important; }
          .nav-wrapper { padding: 0 20px !important; }

          /* ── Hero grid ── */
          .hero-grid {
            display: flex !important;
            flex-direction: column !important;
            min-height: unset !important;
          }
          .hero-left {
            padding: 48px 24px !important;
            order: 1;
          }
          .hero-right {
            padding: 48px 24px !important;
            order: 2;
          }
          .hero-title {
            font-size: 36px !important;
          }
          .hero-stats {
            display: flex !important;
            flex-direction: row !important;
            gap: 20px !important;
          }

          /* ── Sections padding ── */
          .section-pad { padding: 64px 24px !important; }
          .social-proof-pad { padding: 24px 20px !important; }
          .footer-wrap {
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 32px 24px !important;
            gap: 12px !important;
          }

          /* ── Grilles → 1 colonne ── */
          .features-grid {
            grid-template-columns: 1fr !important;
          }
          .steps-grid {
            grid-template-columns: 1fr !important;
          }
          .testimonials-grid {
            grid-template-columns: 1fr !important;
          }

          /* ── Nav CTA only ── */
          .nav-cta { margin-left: 0 !important; }
        }
      `}</style>

      {/* Nav */}
      <nav className="nav-wrapper" style={{
        padding: '0 48px', height: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100,
        background: scrolled ? 'rgba(255,251,247,0.97)' : 'rgba(255,251,247,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: scrolled ? '1px solid #F5EBE0' : '1px solid transparent',
        transition: 'all 0.3s ease'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: '#F97316', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px', color: '#1C1917' }}>RDVPro</span>
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <div className="nav-links" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <a href="#fonctionnalites" style={{ padding: '8px 16px', fontSize: 14, color: '#78716C', textDecoration: 'none', borderRadius: 8 }}>Fonctionnalités</a>
            <a href="#tarifs" style={{ padding: '8px 16px', fontSize: 14, color: '#78716C', textDecoration: 'none', borderRadius: 8 }}>Tarifs</a>
            <Link href="/auth" style={{ padding: '8px 16px', fontSize: 14, color: '#78716C', textDecoration: 'none', borderRadius: 8 }}>Connexion</Link>
          </div>
          <Link href="/auth" className="nav-cta" style={{ padding: '9px 20px', borderRadius: 10, background: '#F97316', color: 'white', textDecoration: 'none', fontSize: 14, fontWeight: 600, marginLeft: 8, transition: 'background 0.2s ease' }}>
            Commencer gratuitement
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="hero-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 'calc(100vh - 64px)' }}>

        {/* Gauche */}
        <div className="hero-left" style={{ background: '#1C1917', padding: '72px 64px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="hero-text-1" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', color: '#FB923C', padding: '6px 14px', borderRadius: 100, fontSize: 13, fontWeight: 500, marginBottom: 32, width: 'fit-content' }}>
            <div className="dot-pulse" style={{ width: 6, height: 6, borderRadius: '50%', background: '#F97316' }} />
            Réservations 24h/24, 7j/7
          </div>
          <h1 className="hero-text-2 hero-title" style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, margin: '0 0 24px', letterSpacing: '-2px', color: 'white' }}>
            Vos clients<br />réservent.<br />
            <span style={{ color: '#F97316' }}>Vous vivez.</span>
          </h1>
          <p className="hero-text-3" style={{ fontSize: 17, color: '#A8A29E', lineHeight: 1.75, margin: '0 0 40px', maxWidth: 400 }}>
            Créez votre page de réservation personnalisée en 2 minutes. Partagez un lien, recevez vos RDV — sans téléphone, sans stress.
          </p>
          <div className="hero-text-4" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 48 }}>
            {['Sans carte bancaire', 'Opérationnel en 2 min', 'Sans engagement'].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#A8A29E' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                {item}
              </div>
            ))}
          </div>
          <div className="hero-text-5 hero-stats" style={{ display: 'flex', gap: 40, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            {[
              { value: '2 min', label: 'Pour être opérationnel' },
              { value: '0€', label: 'Pour commencer' },
              { value: '24/7', label: 'Disponible' },
            ].map(s => (
              <div key={s.label}>
                <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: 'white', letterSpacing: '-1px' }}>{s.value}</p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#57534E' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Droite */}
        <div className="hero-right" style={{ background: '#FFFBF7', padding: '72px 64px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <p className="hero-right-1" style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 600, color: '#F97316', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Commencez maintenant</p>
          <h2 className="hero-right-2" style={{ fontSize: 34, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.8px', color: '#1C1917' }}>
            Quel est votre métier ?
          </h2>
          <p className="hero-right-3" style={{ margin: '0 0 28px', fontSize: 15, color: '#78716C', lineHeight: 1.6 }}>
            Choisissez votre activité pour créer votre espace en 2 minutes.
          </p>
          <div className="hero-right-4" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {METIERS.map(m => <MetierButton key={m.label} {...m} />)}
          </div>
          <p className="hero-right-5" style={{ textAlign: 'center', fontSize: 13, color: '#A8A29E', margin: '0 0 28px' }}>
            Déjà un compte ?{' '}
            <Link href="/auth" style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>Se connecter</Link>
            {/* Mockup page booking */}
            <div className="hero-right-5" style={{ marginTop: 28, borderRadius: 16, border: '1.5px solid #F5EBE0', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
              {/* Barre du navigateur */}
              <div style={{ background: '#F5F0EB', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #F5EBE0' }}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FCA5A5' }} />
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FDE68A' }} />
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#BBF7D0' }} />
                </div>
                <div style={{ flex: 1, background: 'white', borderRadius: 6, padding: '4px 12px', fontSize: 11, color: '#A8A29E', textAlign: 'center' }}>
                  rdvpro.space/sophie-coach
                </div>
              </div>

              <div style={{ background: 'white', padding: '20px 20px 16px' }}>
                {/* Header profil */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#FFF7ED', border: '2px solid #FED7AA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#C2410C', flexShrink: 0 }}>
                    SC
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1C1917' }}>Sophie Coach</p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#A8A29E' }}>Coach de vie · Paris</p>
                  </div>
                  <div style={{ marginLeft: 'auto', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 100, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#15803D' }}>
                    ● Disponible
                  </div>
                </div>

                {/* Service */}
                <div style={{ background: '#FFF7ED', borderRadius: 10, padding: '12px 14px', marginBottom: 14, border: '1px solid #FED7AA' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#1C1917' }}>Séance découverte</p>
                      <p style={{ margin: '2px 0 0', fontSize: 11, color: '#A8A29E' }}>60 min · En visio</p>
                    </div>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#F97316' }}>Gratuit</p>
                  </div>
                </div>

                {/* Mini calendrier */}
                <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 600, color: '#1C1917' }}>Avril 2026</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, marginBottom: 12 }}>
                  {['L','M','M','J','V','S','D'].map((d, i) => (
                    <div key={i} style={{ textAlign: 'center', fontSize: 10, color: '#A8A29E', fontWeight: 600, paddingBottom: 4 }}>{d}</div>
                  ))}
                  {[null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((d, i) => (
                    <div key={i} style={{
                      textAlign: 'center', fontSize: 11, padding: '4px 2px', borderRadius: 6,
                      background: d === 14 ? '#F97316' : d && [9,11,16,18].includes(d) ? '#FFF7ED' : 'transparent',
                      color: d === 14 ? 'white' : d && [9,11,16,18].includes(d) ? '#F97316' : d ? '#1C1917' : 'transparent',
                      fontWeight: d === 14 ? 700 : 400,
                      cursor: d ? 'pointer' : 'default'
                    }}>
                      {d || ''}
                    </div>
                  ))}
                </div>

                {/* Créneaux */}
                <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 600, color: '#1C1917' }}>Créneaux disponibles · Mar 14</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  {['9h00', '10h30', '14h00', '15h30', '17h00', '18h30'].map((h, i) => (
                    <div key={h} style={{
                      textAlign: 'center', padding: '7px 4px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                      background: i === 2 ? '#F97316' : '#F5F0EB',
                      color: i === 2 ? 'white' : '#44403C',
                      border: i === 2 ? '1.5px solid #F97316' : '1.5px solid transparent',
                      cursor: 'pointer'
                    }}>
                      {h}
                    </div>
                  ))}
                </div>

                {/* Bouton */}
                <div style={{ marginTop: 14, background: '#F97316', borderRadius: 10, padding: '11px 0', textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'white' }}>
                  Confirmer → 14 avr. à 14h00
                </div>
              </div>
            </div>
          </p>
          <div style={{ paddingTop: 20, borderTop: '1px solid #F5EBE0', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex' }}>
              {[
                { bg: '#FED7AA', color: '#C2410C', letter: 'M' },
                { bg: '#FDE68A', color: '#92400E', letter: 'T' },
                { bg: '#D9F99D', color: '#3F6212', letter: 'S' },
                { bg: '#BAE6FD', color: '#0C4A6E', letter: 'C' },
              ].map((a, i) => (
                <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: a.bg, border: '2px solid #FFFBF7', marginLeft: i === 0 ? 0 : -8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: a.color }}>
                  {a.letter}
                </div>
              ))}
            </div>
            <div>
              <div style={{ display: 'flex', gap: 2 }}>
                {[1,2,3,4,5].map(s => (
                  <svg key={s} width="12" height="12" viewBox="0 0 24 24" fill="#F97316"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                ))}
              </div>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#78716C' }}>Adoré par des centaines d'indépendants</p>
            </div>
          </div>
        </div>
      </div>

      {/* Social proof bar */}
      <div className="social-proof-pad" style={{ borderTop: '1px solid #F5EBE0', borderBottom: '1px solid #F5EBE0', padding: '24px 48px', textAlign: 'center', background: '#FFFBF7' }}>
        <p style={{ margin: '0 0 16px', fontSize: 12, color: '#A8A29E', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Utilisé par tous types d'indépendants
        </p>
        <div style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['Kinésithérapeutes', 'Coachs', 'Photographes', 'Thérapeutes', 'Coiffeurs', 'Formateurs', 'Artisans'].map(p => (
            <span key={p} style={{ fontSize: 14, color: '#A8A29E', fontWeight: 500 }}>{p}</span>
          ))}
        </div>
      </div>

      {/* Features */}
      <div id="fonctionnalites" className="section-pad" style={{ padding: '96px 48px', background: '#FFFBF7' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#F97316', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Fonctionnalités</p>
              <h2 style={{ fontSize: 40, fontWeight: 800, margin: '0 0 16px', letterSpacing: '-1px', color: '#1C1917' }}>Tout ce qu'il vous faut</h2>
              <p style={{ fontSize: 17, color: '#78716C', margin: 0, maxWidth: 480, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.7 }}>
                Conçu pour les indépendants qui veulent gagner du temps, pas apprendre un logiciel compliqué.
              </p>
            </div>
          </FadeIn>
          <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
            {[
              { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>, title: 'Page de réservation personnalisée', desc: 'Un lien unique à partager. Vos clients choisissent leur créneau en 30 secondes, 24h/24. Aucun compte requis.' },
              { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>, title: 'Confirmations automatiques', desc: "Dès qu'un RDV est pris, votre client reçoit un email. Zéro effort de votre côté, zéro no-show de leur côté." },
              { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>, title: 'Dashboard simple et clair', desc: 'Tous vos RDV, les infos de vos clients et vos stats en un seul endroit. Sans tableur, sans post-it.' },
              { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, title: 'Données sécurisées & RGPD', desc: 'Vos données sont chiffrées et hébergées en Europe. Conformité RGPD incluse. Aucune donnée revendue.' },
            ].map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.1}>
                <div style={{ padding: 32, borderRadius: 16, border: '1.5px solid #F5EBE0', background: 'white', height: '100%' }}>
                  <div style={{ width: 48, height: 48, background: '#FFF7ED', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    {f.icon}
                  </div>
                  <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, letterSpacing: '-0.3px', color: '#1C1917' }}>{f.title}</h3>
                  <p style={{ margin: 0, color: '#78716C', fontSize: 15, lineHeight: 1.75 }}>{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>

      {/* Comment ça marche */}
      <div className="section-pad" style={{ background: '#1C1917', padding: '96px 48px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <FadeIn>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#F97316', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Simple comme bonjour</p>
            <h2 style={{ fontSize: 40, fontWeight: 800, margin: '0 0 56px', letterSpacing: '-1px', color: 'white' }}>Opérationnel en 3 étapes</h2>
          </FadeIn>
          <div className="steps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {[
              { step: '1', title: 'Créez votre compte', desc: 'Inscrivez-vous en 30 secondes avec votre email ou Google. Gratuit pour commencer.' },
              { step: '2', title: 'Partagez votre lien', desc: 'Copiez votre lien personnalisé et partagez-le sur Instagram, WhatsApp, votre site web.' },
              { step: '3', title: 'Recevez vos RDV', desc: "Vos clients réservent directement. Vous recevez une notification. C'est tout." },
            ].map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.15}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#F97316', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, margin: '0 auto 20px' }}>
                    {s.step}
                  </div>
                  <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, color: 'white' }}>{s.title}</h3>
                  <p style={{ margin: 0, color: '#78716C', fontSize: 15, lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>

      {/* Témoignages */}
      <div className="section-pad" style={{ padding: '96px 48px', background: '#FFFBF7' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#F97316', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Témoignages</p>
              <h2 style={{ fontSize: 40, fontWeight: 800, margin: 0, letterSpacing: '-1px', color: '#1C1917' }}>Ils ont simplifié leur quotidien</h2>
            </div>
          </FadeIn>
          <div className="testimonials-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { initials: 'SL', name: 'Sophie L.', role: 'Kinésithérapeute', color: '#FFF7ED', text: '#C2410C', quote: 'Avant je perdais 1h par jour au téléphone. Maintenant mes patients réservent seuls et je reçois juste une notification.' },
              { initials: 'MD', name: 'Marc D.', role: 'Coach sportif', color: '#F0FDF4', text: '#15803d', quote: "Mes clients adorent réserver à 22h depuis leur canapé. J'ai enfin un planning clair sans jongler entre WhatsApp et mon agenda." },
              { initials: 'CB', name: 'Claire B.', role: 'Photographe', color: '#EFF6FF', text: '#1d4ed8', quote: "J'ai mis mon lien dans ma bio Instagram. Je reçois des demandes même quand je dors. Meilleur investissement de l'année." },
            ].map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.1}>
                <div style={{ background: 'white', borderRadius: 16, padding: 28, border: '1.5px solid #F5EBE0', height: '100%' }}>
                  <div style={{ display: 'flex', gap: 2, marginBottom: 20 }}>
                    {[1,2,3,4,5].map(s => (
                      <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill="#F97316"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    ))}
                  </div>
                  <p style={{ margin: '0 0 24px', color: '#44403C', fontSize: 15, lineHeight: 1.75 }}>"{t.quote}"</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: t.text, flexShrink: 0 }}>
                      {t.initials}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#1C1917' }}>{t.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: '#A8A29E' }}>{t.role}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing */}
      {/* Pricing */}
<div id="tarifs" style={{ background: '#FFF7ED', borderTop: '1px solid #F5EBE0', padding: '96px 48px' }}>
  <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
    <FadeIn>
      <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#F97316', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Tarifs</p>
      <h2 style={{ fontSize: 40, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-1px', color: '#1C1917' }}>Simple et honnête</h2>
      <p style={{ color: '#78716C', fontSize: 17, margin: '0 0 56px', lineHeight: 1.6 }}>Commencez gratuitement, évoluez quand vous en avez besoin.</p>
    </FadeIn>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'start' }}>
      {[
        {
          name: 'Freemium',
          price: '0€',
          period: 'pour toujours',
          desc: 'Pour tester et démarrer',
          color: '#78716C',
          features: ['10 RDV par mois', '1 service', 'Page de réservation', 'Emails de confirmation', 'Badge RDVPro visible'],
          cta: 'Commencer gratuitement',
          highlight: false,
        },
        {
          name: 'Essentiel',
          price: '9€',
          period: 'par mois',
          desc: 'Pour les indépendants qui démarrent',
          color: '#F97316',
          features: ['50 RDV par mois', '3 services', 'Sans badge RDVPro', 'Emails de confirmation', 'Support par email'],
          cta: 'Choisir Essentiel',
          highlight: false,
        },
        {
          name: 'Avancé',
          price: '19€',
          period: 'par mois',
          desc: 'Pour les indépendants établis',
          color: '#F97316',
          features: ['RDV illimités', 'Services illimités', 'Rappels SMS J-1', 'Couleurs personnalisées', 'Statistiques avancées', 'Sans badge RDVPro'],
          cta: 'Choisir Avancé',
          highlight: true,
        },
        {
          name: 'Pro',
          price: '49€',
          period: 'par mois',
          desc: 'Pour les agences et équipes',
          color: '#1C1917',
          features: ["Jusqu'à 5 membres", 'Dashboard multi-profils', 'Marque blanche complète', 'Support prioritaire', 'API access', 'Onboarding dédié'],
          cta: 'Contacter les ventes',
          highlight: false,
        },
      ].map((plan, i) => (
        <FadeIn key={plan.name} delay={i * 0.1}>
         <div
  onMouseEnter={() => setHoveredPlan(plan.name)}
  onMouseLeave={() => setHoveredPlan(null)}
  style={{
    background: 'white', borderRadius: 20, padding: '32px 28px',
    border: plan.highlight ? '2px solid #F97316' : '1.5px solid #F5EBE0',
    position: 'relative',
    transform: hoveredPlan === plan.name ? 'scale(1.03)' : 'scale(1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    boxShadow: hoveredPlan === plan.name ? '0 16px 48px rgba(249,115,22,0.15)' : '0 1px 3px rgba(0,0,0,0.04)',
    zIndex: hoveredPlan === plan.name ? 10 : 1,
    cursor: 'pointer'
}}>
            {plan.highlight && (
              <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: '#F97316', color: 'white', padding: '4px 18px', borderRadius: 100, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
                LE PLUS POPULAIRE
              </div>
            )}
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 700, color: plan.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{plan.name}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, margin: '12px 0 4px', justifyContent: 'center' }}>
              <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-1.5px', color: '#1C1917' }}>{plan.price}</span>
            </div>
            <p style={{ margin: '0 0 8px', color: '#A8A29E', fontSize: 13 }}>{plan.period}</p>
            <p style={{ margin: '0 0 24px', color: '#78716C', fontSize: 14, lineHeight: 1.5 }}>{plan.desc}</p>

            <div style={{ marginBottom: 28, textAlign: 'left' }}>
              {plan.features.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <span style={{ fontSize: 14, color: '#44403C' }}>{f}</span>
                </div>
              ))}
            </div>

            <Link href={plan.name === 'Pro' ? 'mailto:contact@rdvpro.space' : '/auth'} style={{
              display: 'block', padding: '12px 0', borderRadius: 10,
              background: plan.highlight ? '#F97316' : 'white',
              color: plan.highlight ? 'white' : '#F97316',
              border: plan.highlight ? 'none' : '1.5px solid #F97316',
              textDecoration: 'none', fontSize: 14, fontWeight: 700, textAlign: 'center'
            }}>
              {plan.cta}
            </Link>
          </div>
        </FadeIn>
      ))}
    </div>

    <FadeIn>
      <p style={{ marginTop: 32, fontSize: 14, color: '#A8A29E' }}>
        Tous les plans incluent un essai gratuit de 30 jours  · Annulable à tout moment
      </p>
    </FadeIn>
  </div>
</div>

      {/* CTA Final */}
      <div className="section-pad" style={{ background: '#1C1917', padding: '96px 48px', textAlign: 'center' }}>
        <FadeIn>
          <h2 style={{ fontSize: 44, fontWeight: 800, color: 'white', margin: '0 0 16px', letterSpacing: '-1.5px', lineHeight: 1.15 }}>
            Prêt à gagner du temps ?
          </h2>
          <p style={{ fontSize: 18, color: '#78716C', margin: '0 0 40px', lineHeight: 1.7 }}>
            Rejoignez les indépendants qui ont simplifié<br />leur gestion de rendez-vous avec RDVPro.
          </p>
          <Link href="/auth" style={{ display: 'inline-block', padding: '15px 36px', borderRadius: 12, background: '#F97316', color: 'white', textDecoration: 'none', fontSize: 17, fontWeight: 700 }}>
            Créer mon espace gratuit →
          </Link>
          <p style={{ margin: '16px 0 0', fontSize: 14, color: '#57534E' }}>Sans carte bancaire · Opérationnel en 2 min</p>
        </FadeIn>
      </div>

      {/* Footer */}
      <div className="footer-wrap" style={{ borderTop: '1px solid #292524', background: '#1C1917', padding: '32px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, background: '#F97316', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 15, color: 'white' }}>RDVPro</span>
        </div>
        <p style={{ margin: 0, color: '#57534E', fontSize: 13 }}>© 2026 RDVPro — Tous droits réservés</p>
        <div style={{ display: 'flex', gap: 24 }}>
          <a href="#" style={{ color: '#57534E', fontSize: 13, textDecoration: 'none' }}>Mentions légales</a>
          <a href="#" style={{ color: '#57534E', fontSize: 13, textDecoration: 'none' }}>Confidentialité</a>
          <a href="#" style={{ color: '#57534E', fontSize: 13, textDecoration: 'none' }}>Contact</a>
        </div>
      </div>

    </div>
  )
}