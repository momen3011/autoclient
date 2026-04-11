import Link from 'next/link'

export default function Home() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: 'white', color: '#0f172a' }}>

      {/* Nav */}
      <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #f1f5f9', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <span style={{ fontSize: 20, fontWeight: 700 }}>RDVPro</span>
        </div>
        <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
          <a href="#features" style={{ fontSize: 15, color: '#64748b', textDecoration: 'none' }}>Fonctionnalités</a>
          <a href="#pricing" style={{ fontSize: 15, color: '#64748b', textDecoration: 'none' }}>Tarifs</a>
          <Link href="/auth" style={{ fontSize: 15, color: '#64748b', textDecoration: 'none' }}>Connexion</Link>
          <Link href="/auth" style={{ padding: '8px 20px', borderRadius: 8, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 15, fontWeight: 600 }}>
            Essai gratuit
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 24px 80px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#eff6ff', color: '#2563eb', padding: '6px 14px', borderRadius: 100, fontSize: 14, fontWeight: 500, marginBottom: 24 }}>
            <span style={{ width: 6, height: 6, background: '#2563eb', borderRadius: '50%', display: 'inline-block' }}></span>
            Zéro commission, zéro frais cachés
          </div>
          <h1 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15, margin: '0 0 20px', color: '#0f172a' }}>
            La prise de RDV en ligne pour les <span style={{ color: '#2563eb' }}>indépendants</span>
          </h1>
          <p style={{ fontSize: 18, color: '#64748b', lineHeight: 1.7, margin: '0 0 36px' }}>
            Créez votre page de réservation en 2 minutes. Vos clients réservent quand ils veulent, vous gérez tout depuis un dashboard simple.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/auth" style={{ padding: '14px 28px', borderRadius: 10, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 16, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Créer mon espace gratuit
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
            <a href="#features" style={{ padding: '14px 28px', borderRadius: 10, border: '1px solid #e2e8f0', color: '#374151', textDecoration: 'none', fontSize: 16, fontWeight: 500 }}>
              Voir la démo
            </a>
          </div>
          <p style={{ margin: '20px 0 0', fontSize: 14, color: '#94a3b8' }}>✓ Sans carte bancaire &nbsp;✓ Opérationnel en 2 min &nbsp;✓ Annulable à tout moment</p>
        </div>

        {/* Mockup dashboard */}
        <div style={{ background: '#f8fafc', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
          <div style={{ background: 'white', borderRadius: 12, padding: 20, marginBottom: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <p style={{ margin: '0 0 16px', fontWeight: 600, fontSize: 14, color: '#0f172a' }}>Rendez-vous à venir</p>
            {[
              { name: 'Marie Dupont', time: 'Lundi 14 avril · 09:00', color: '#eff6ff', dot: '#2563eb' },
              { name: 'Thomas Martin', time: 'Lundi 14 avril · 10:30', color: '#f0fdf4', dot: '#22c55e' },
              { name: 'Sophie Bernard', time: 'Mardi 15 avril · 14:00', color: '#fefce8', dot: '#eab308' },
            ].map(rdv => (
              <div key={rdv.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: rdv.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: rdv.dot }}></div>
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: '#0f172a' }}>{rdv.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: '#94a3b8' }}>{rdv.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: 'RDV ce mois', value: '24' },
              { label: 'Nouveaux clients', value: '8' },
            ].map(stat => (
              <div key={stat.label} style={{ background: 'white', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#0f172a' }}>{stat.value}</p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#94a3b8' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Qui c'est pour */}
      <div style={{ background: '#f8fafc', padding: '60px 24px', textAlign: 'center' }}>
        <p style={{ margin: '0 0 24px', fontSize: 14, color: '#94a3b8', fontWeight: 500, letterSpacing: 1 }}>FAIT POUR LES INDÉPENDANTS</p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['💆 Kinésithérapeutes', '🧘 Coachs', '📸 Photographes', '🧑‍⚕️ Thérapeutes', '💇 Coiffeurs', '🏋️ Personal trainers', '🎓 Formateurs', '🔧 Artisans'].map(p => (
            <div key={p} style={{ background: 'white', padding: '10px 20px', borderRadius: 100, fontSize: 14, fontWeight: 500, color: '#374151', border: '1px solid #e2e8f0' }}>
              {p}
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div id="features" style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: 38, fontWeight: 700, margin: '0 0 16px' }}>Tout ce qu'il vous faut, rien de superflu</h2>
            <p style={{ fontSize: 18, color: '#64748b', margin: 0 }}>Conçu pour les indépendants qui veulent gagner du temps, pas apprendre un logiciel compliqué.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
            {[
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
                title: 'Page de réservation personnalisée',
                desc: 'Un lien unique à partager sur vos réseaux, votre site ou par SMS. Vos clients réservent en 30 secondes, 24h/24, 7j/7.'
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
                title: 'Confirmations automatiques',
                desc: 'Dès qu\'un RDV est pris, votre client reçoit un email de confirmation. Zéro effort de votre côté.'
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
                title: 'Dashboard simple',
                desc: 'Visualisez tous vos rendez-vous à venir en un coup d\'œil. Pas de formation nécessaire, c\'est intuitif.'
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
                title: 'Données sécurisées',
                desc: 'Vos données et celles de vos clients sont chiffrées et stockées en Europe. Conformité RGPD incluse.'
              },
            ].map(f => (
              <div key={f.title} style={{ padding: 32, borderRadius: 16, border: '1px solid #f1f5f9', transition: 'box-shadow 0.2s' }}>
                <div style={{ width: 48, height: 48, background: '#eff6ff', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  {f.icon}
                </div>
                <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 600 }}>{f.title}</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Témoignages */}
      <div style={{ background: '#f8fafc', padding: '100px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 38, fontWeight: 700, margin: '0 0 64px' }}>Ce qu'en disent nos utilisateurs</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {[
              { name: 'Sophie L.', role: 'Kinésithérapeute', text: 'Avant je perdais 1h par jour à gérer mes RDV par téléphone. Maintenant mes patients réservent seuls et je reçois juste une notification.' },
              { name: 'Marc D.', role: 'Coach sportif', text: 'Mes clients adorent pouvoir réserver à 22h depuis leur canapé. Et moi j\'ai enfin un planning clair sans jongler entre WhatsApp et mon agenda papier.' },
              { name: 'Claire B.', role: 'Photographe', text: 'J\'ai mis mon lien dans ma bio Instagram. Maintenant je reçois des demandes de séances même quand je dors. Le meilleur investissement de l\'année.' },
            ].map(t => (
              <div key={t.name} style={{ background: 'white', borderRadius: 16, padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
                  {[1,2,3,4,5].map(s => <span key={s} style={{ color: '#fbbf24', fontSize: 16 }}>★</span>)}
                </div>
                <p style={{ margin: '0 0 20px', color: '#374151', fontSize: 15, lineHeight: 1.7, fontStyle: 'italic' }}>"{t.text}"</p>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{t.name}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: '#94a3b8' }}>{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div id="pricing" style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 38, fontWeight: 700, margin: '0 0 8px' }}>Un prix simple et honnête</h2>
          <p style={{ color: '#64748b', fontSize: 17, margin: '0 0 48px' }}>Pas d'abonnement annuel forcé. Pas de frais par RDV.</p>
          <div style={{ background: 'white', borderRadius: 20, padding: 40, boxShadow: '0 4px 32px rgba(0,0,0,0.08)', border: '2px solid #2563eb', position: 'relative' }}>
            <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: '#2563eb', color: 'white', padding: '4px 20px', borderRadius: 100, fontSize: 13, fontWeight: 600 }}>
              Le plus populaire
            </div>
            <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600, color: '#2563eb' }}>Plan Solo</p>
            <p style={{ margin: '0 0 8px', fontSize: 52, fontWeight: 800, color: '#0f172a' }}>29€</p>
            <p style={{ margin: '0 0 32px', color: '#94a3b8', fontSize: 15 }}>par mois, sans engagement</p>
            {[
              'Page de réservation personnalisée',
              '50 rendez-vous par mois',
              'Emails de confirmation automatiques',
              'Dashboard complet',
              'Support par email sous 24h',
              'Annulable à tout moment',
            ].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, textAlign: 'left' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                <span style={{ fontSize: 15, color: '#374151' }}>{item}</span>
              </div>
            ))}
            <Link href="/auth" style={{ display: 'block', marginTop: 32, padding: '14px 0', borderRadius: 10, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 16, fontWeight: 700, textAlign: 'center' }}>
              Commencer maintenant →
            </Link>
            <p style={{ margin: '12px 0 0', fontSize: 13, color: '#94a3b8' }}>Sans carte bancaire pour l'essai</p>
          </div>
        </div>
      </div>

      {/* CTA Final */}
      <div style={{ background: '#0f172a', padding: '100px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 42, fontWeight: 800, color: 'white', margin: '0 0 16px' }}>Prêt à gagner du temps ?</h2>
        <p style={{ fontSize: 18, color: '#94a3b8', margin: '0 0 40px' }}>Rejoignez les indépendants qui ont simplifié leur gestion de RDV.</p>
        <Link href="/auth" style={{ padding: '16px 36px', borderRadius: 12, background: '#2563eb', color: 'white', textDecoration: 'none', fontSize: 18, fontWeight: 700 }}>
          Créer mon espace gratuit →
        </Link>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #f1f5f9', padding: '32px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>RDVPro</span>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: 14 }}>© 2026 RDVPro — Tous droits réservés</p>
        <div style={{ display: 'flex', gap: 24 }}>
          <a href="#" style={{ color: '#94a3b8', fontSize: 14, textDecoration: 'none' }}>Mentions légales</a>
          <a href="#" style={{ color: '#94a3b8', fontSize: 14, textDecoration: 'none' }}>Confidentialité</a>
        </div>
      </div>

    </div>
  )
}