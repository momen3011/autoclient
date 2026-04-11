import Link from 'next/link'

export default function Home() {
  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background: 'white', color: '#0f172a' }}>

      {/* Nav */}
      <nav style={{ padding: '0 40px', height: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #f1f5f9', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 30, height: 30, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px' }}>RDVPro</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <a href="#fonctionnalites" style={{ padding: '8px 14px', fontSize: 14, color: '#64748b', textDecoration: 'none', borderRadius: 8 }}>Fonctionnalités</a>
          <a href="#tarifs" style={{ padding: '8px 14px', fontSize: 14, color: '#64748b', textDecoration: 'none', borderRadius: 8 }}>Tarifs</a>
          <Link href="/auth" style={{ padding: '8px 14px', fontSize: 14, color: '#64748b', textDecoration: 'none', borderRadius: 8 }}>Connexion</Link>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
            Commencer gratuitement
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '96px 24px 80px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0369a1', padding: '5px 12px', borderRadius: 100, fontSize: 13, fontWeight: 500, marginBottom: 28 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#0369a1"><circle cx="12" cy="12" r="12"/></svg>
            Nouveau — Confirmations email automatiques
          </div>
          <h1 style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.12, margin: '0 0 20px', letterSpacing: '-1.5px', color: '#0f172a' }}>
            Vos clients réservent.<br />
            <span style={{ color: '#2563eb' }}>Vous vous concentrez.</span>
          </h1>
          <p style={{ fontSize: 18, color: '#64748b', lineHeight: 1.75, margin: '0 0 36px', fontWeight: 400 }}>
            Créez votre page de réservation personnalisée en 2 minutes. Partagez un lien, recevez vos RDV — sans téléphone, sans allers-retours.
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/auth" style={{ padding: '13px 26px', borderRadius: 10, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 15, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8, letterSpacing: '-0.2px' }}>
              Créer mon espace gratuit
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
            <a href="#fonctionnalites" style={{ padding: '13px 26px', borderRadius: 10, border: '1px solid #e2e8f0', color: '#374151', textDecoration: 'none', fontSize: 15, fontWeight: 500 }}>
              Voir comment ça marche
            </a>
          </div>
          <div style={{ display: 'flex', gap: 20, marginTop: 24 }}>
            {['Sans carte bancaire', 'Opérationnel en 2 min', 'Sans engagement'].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#94a3b8' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Mockup */}
        <div style={{ background: '#f8fafc', borderRadius: 20, padding: 20, border: '1px solid #e2e8f0' }}>
          {/* Header mockup */}
          <div style={{ background: 'white', borderRadius: 12, padding: '16px 20px', marginBottom: 12, border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Dashboard</span>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>Aujourd'hui</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              {[{ label: 'Total RDV', value: '24' }, { label: "Aujourd'hui", value: '3' }, { label: 'À venir', value: '18' }].map(s => (
                <div key={s.label} style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 12px' }}>
                  <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{s.value}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RDV list mockup */}
          <div style={{ background: 'white', borderRadius: 12, padding: '16px 20px', border: '1px solid #f1f5f9' }}>
            <p style={{ margin: '0 0 14px', fontWeight: 600, fontSize: 13, color: '#0f172a' }}>Rendez-vous à venir</p>
            {[
              { initials: 'MD', name: 'Marie Dupont', time: '09:00 — Lundi 14 avril', color: '#eff6ff', text: '#1d4ed8' },
              { initials: 'TM', name: 'Thomas Martin', time: '10:30 — Lundi 14 avril', color: '#f0fdf4', text: '#15803d' },
              { initials: 'SB', name: 'Sophie Bernard', time: '14:00 — Mardi 15 avril', color: '#fefce8', text: '#a16207' },
            ].map(rdv => (
              <div key={rdv.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: rdv.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: rdv.text, flexShrink: 0 }}>
                  {rdv.initials}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: '#0f172a' }}>{rdv.name}</p>
                  <p style={{ margin: 0, fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{rdv.time}</p>
                </div>
                <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }}></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Logos / social proof */}
      <div style={{ borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '28px 24px', textAlign: 'center', background: '#fafafa' }}>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: '#94a3b8', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Utilisé par des indépendants partout en France
        </p>
        <div style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
          {['Kinésithérapeutes', 'Coachs', 'Photographes', 'Thérapeutes', 'Coiffeurs', 'Formateurs'].map(p => (
            <span key={p} style={{ fontSize: 14, color: '#94a3b8', fontWeight: 500 }}>{p}</span>
          ))}
        </div>
      </div>

      {/* Features */}
      <div id="fonctionnalites" style={{ padding: '96px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Fonctionnalités</p>
            <h2 style={{ fontSize: 40, fontWeight: 800, margin: '0 0 16px', letterSpacing: '-1px' }}>Tout ce qu'il vous faut</h2>
            <p style={{ fontSize: 18, color: '#64748b', margin: 0, maxWidth: 480, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.7 }}>
              Conçu pour les indépendants. Pas de formation, pas de manuel — juste un outil qui fonctionne.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
            {[
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
                title: 'Page de réservation personnalisée',
                desc: 'Un lien unique à partager sur vos réseaux ou votre site. Vos clients choisissent leur créneau en 30 secondes, 24h/24, 7j/7. Aucun compte requis de leur côté.'
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
                title: 'Confirmations email automatiques',
                desc: 'Dès qu\'un RDV est pris, votre client reçoit un email de confirmation avec tous les détails. Zéro effort de votre côté, zéro no-show de leur côté.'
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
                title: 'Dashboard clair et lisible',
                desc: 'Visualisez tous vos rendez-vous à venir, les infos de vos clients, et vos statistiques du mois en un seul endroit. Sans tableur, sans post-it.'
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
                title: 'Données sécurisées & RGPD',
                desc: 'Vos données et celles de vos clients sont chiffrées et hébergées en Europe. Conformité RGPD incluse. Aucune donnée revendue à des tiers.'
              },
            ].map(f => (
              <div key={f.title} style={{ padding: 32, borderRadius: 16, border: '1px solid #f1f5f9', background: 'white' }}>
                <div style={{ width: 44, height: 44, background: '#eff6ff', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  {f.icon}
                </div>
                <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, letterSpacing: '-0.3px' }}>{f.title}</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: 15, lineHeight: 1.75 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comment ça marche */}
      <div style={{ background: '#f8fafc', padding: '96px 24px', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Comment ça marche</p>
          <h2 style={{ fontSize: 40, fontWeight: 800, margin: '0 0 56px', letterSpacing: '-1px' }}>Opérationnel en 3 étapes</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {[
              { step: '1', title: 'Créez votre compte', desc: 'Inscrivez-vous en 30 secondes avec votre email ou Google.' },
              { step: '2', title: 'Partagez votre lien', desc: 'Copiez votre lien de réservation et partagez-le où vous voulez.' },
              { step: '3', title: 'Recevez vos RDV', desc: 'Vos clients réservent, vous recevez une notification. C\'est tout.' },
            ].map(s => (
              <div key={s.step} style={{ textAlign: 'center' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, margin: '0 auto 20px' }}>
                  {s.step}
                </div>
                <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700 }}>{s.title}</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Témoignages */}
      <div style={{ padding: '96px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Témoignages</p>
            <h2 style={{ fontSize: 40, fontWeight: 800, margin: 0, letterSpacing: '-1px' }}>Ils ont simplifié leur quotidien</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { initials: 'SL', name: 'Sophie L.', role: 'Kinésithérapeute', color: '#eff6ff', text: '#1d4ed8', quote: 'Avant je perdais 1h par jour au téléphone pour gérer mes RDV. Maintenant mes patients réservent seuls et je reçois juste une notification. Un gain de temps énorme.' },
              { initials: 'MD', name: 'Marc D.', role: 'Coach sportif', color: '#f0fdf4', text: '#15803d', quote: 'Mes clients adorent pouvoir réserver à 22h depuis leur canapé. Et moi j\'ai enfin un planning clair sans jongler entre WhatsApp et mon agenda papier.' },
              { initials: 'CB', name: 'Claire B.', role: 'Photographe', color: '#fefce8', text: '#a16207', quote: 'J\'ai mis mon lien dans ma bio Instagram. Maintenant je reçois des demandes de séances même quand je dors. Meilleur investissement de l\'année.' },
            ].map(t => (
              <div key={t.name} style={{ background: 'white', borderRadius: 16, padding: 28, border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', gap: 2, marginBottom: 20 }}>
                  {[1,2,3,4,5].map(s => (
                    <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  ))}
                </div>
                <p style={{ margin: '0 0 24px', color: '#374151', fontSize: 15, lineHeight: 1.75 }}>"{t.quote}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: t.text, flexShrink: 0 }}>
                    {t.initials}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{t.name}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div id="tarifs" style={{ background: '#f8fafc', borderTop: '1px solid #f1f5f9', padding: '96px 24px' }}>
        <div style={{ maxWidth: 440, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Tarifs</p>
          <h2 style={{ fontSize: 40, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-1px' }}>Simple et honnête</h2>
          <p style={{ color: '#64748b', fontSize: 17, margin: '0 0 48px', lineHeight: 1.6 }}>Un seul plan. Pas de frais par RDV, pas d'abonnement annuel forcé.</p>

          <div style={{ background: 'white', borderRadius: 20, padding: '40px 36px', border: '2px solid #2563eb', position: 'relative' }}>
            <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: '#2563eb', color: 'white', padding: '4px 18px', borderRadius: 100, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
              LE PLUS POPULAIRE
            </div>
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Plan Solo</p>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4, margin: '12px 0 4px' }}>
              <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: '-2px', color: '#0f172a' }}>29€</span>
            </div>
            <p style={{ margin: '0 0 32px', color: '#94a3b8', fontSize: 14 }}>par mois · sans engagement</p>

            <div style={{ textAlign: 'left', marginBottom: 32 }}>
              {[
                'Page de réservation personnalisée',
                '50 rendez-vous par mois',
                'Emails de confirmation automatiques',
                'Dashboard complet',
                'Support par email sous 24h',
                'Annulable à tout moment',
              ].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <span style={{ fontSize: 15, color: '#374151' }}>{item}</span>
                </div>
              ))}
            </div>

            <Link href="/auth" style={{ display: 'block', padding: '14px 0', borderRadius: 10, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 16, fontWeight: 700, textAlign: 'center', letterSpacing: '-0.2px' }}>
              Commencer maintenant →
            </Link>
            <p style={{ margin: '14px 0 0', fontSize: 13, color: '#94a3b8' }}>Sans carte bancaire pour débuter</p>
          </div>
        </div>
      </div>

      {/* CTA Final */}
      <div style={{ background: '#0f172a', padding: '96px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 44, fontWeight: 800, color: 'white', margin: '0 0 16px', letterSpacing: '-1.5px', lineHeight: 1.15 }}>
          Prêt à gagner du temps ?
        </h2>
        <p style={{ fontSize: 18, color: '#94a3b8', margin: '0 0 40px', lineHeight: 1.7 }}>
          Rejoignez les indépendants qui ont simplifié<br />leur gestion de rendez-vous avec RDVPro.
        </p>
        <Link href="/auth" style={{ display: 'inline-block', padding: '15px 36px', borderRadius: 12, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 17, fontWeight: 700, letterSpacing: '-0.3px' }}>
          Créer mon espace gratuit →
        </Link>
        <p style={{ margin: '16px 0 0', fontSize: 14, color: '#475569' }}>Sans carte bancaire · Opérationnel en 2 min</p>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #1e293b', background: '#0f172a', padding: '32px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, background: '#2563eb', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 15, color: 'white' }}>RDVPro</span>
        </div>
        <p style={{ margin: 0, color: '#475569', fontSize: 13 }}>© 2026 RDVPro — Tous droits réservés</p>
        <div style={{ display: 'flex', gap: 24 }}>
          <a href="#" style={{ color: '#475569', fontSize: 13, textDecoration: 'none' }}>Mentions légales</a>
          <a href="#" style={{ color: '#475569', fontSize: 13, textDecoration: 'none' }}>Confidentialité</a>
          <a href="#" style={{ color: '#475569', fontSize: 13, textDecoration: 'none' }}>Contact</a>
        </div>
      </div>

    </div>
  )
}