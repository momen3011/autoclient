'use client'
import { useRouter } from 'next/navigation'

const Icon = ({ d, size=16, stroke='currentColor', strokeWidth=1.75 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p,i)=><path key={i} d={p}/>) : <path d={d}/>}
  </svg>
)
const ICONS = {
  check:  'M20 6L9 17l-5-5',
  arrow:  'M5 12h14M12 5l7 7-7 7',
  cal:    ['M3 4h18v18H3z','M16 2v4M8 2v4M3 10h18'],
  zap:    ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'],
  star:   ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'],
  link:   ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71','M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  phone:  ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M9 9a3 3 0 1 1 6 0c0 2-3 3-3 3','M12 17h.01'],
}

const FEATURES = [
  { icon: ICONS.link,   emoji:'🔗', title:'Votre lien en 2 min',    desc:'Créez votre page de réservation personnalisée et partagez-la partout.' },
  { icon: ICONS.cal,    emoji:'📅', title:'Calendrier intelligent',  desc:'Vos clients voient vos vraies disponibilités en temps réel.' },
  { icon: ICONS.zap,    emoji:'⚡', title:'Zéro aller-retour email', desc:'Fini les "tu es dispo quand ?" — réservation directe 24h/24.' },
  { icon: ICONS.shield, emoji:'🔒', title:'Aucune double réservation', desc:'Les créneaux se bloquent automatiquement dès qu\'un RDV est pris.' },
]

const TESTIMONIALS = [
  { name:'Sophie M.', role:'Coach sportive', avatar:'SM', text:'J\'ai mis mon lien en bio Instagram et j\'ai eu 8 nouveaux clients la première semaine.', stars:5 },
  { name:'Thomas L.', role:'Kinésithérapeute', avatar:'TL', text:'Mes patients adorent pouvoir réserver à minuit. Plus aucun appel manqué.', stars:5 },
  { name:'Amina K.', role:'Consultante RH', avatar:'AK', text:'Simple, rapide, professionnel. Exactement ce dont j\'avais besoin.', stars:5 },
]

const PRICING = [
  { name:'Gratuit', price:'0€', period:'/mois', color:'#F5EBE0', textColor:'#78716C', features:['1 page de réservation','Jusqu\'à 20 RDV/mois','Lien rdvpro.space/vous'], cta:'Commencer', highlight:false },
  { name:'Pro', price:'9€', period:'/mois', color:'#F97316', textColor:'white', features:['Tout le gratuit +','RDV illimités','Rappels email automatiques','Suppression branding','Stats & analytics'], cta:'Essai 30 jours gratuit', highlight:true },
]

export default function Landing() {
  const router = useRouter()
  return (
    <div style={{ minHeight:'100dvh', background:'#FFFBF7', fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', overflowX:'hidden' }}>
      <style>{`
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .cta { transition: opacity 0.15s, transform 0.15s; cursor:pointer; }
        .cta:hover { opacity:0.88; transform:translateY(-2px); }
        .cta:active { transform:scale(0.97); }
        .card-hover { transition: transform 0.2s, box-shadow 0.2s; }
        .card-hover:hover { transform:translateY(-4px); box-shadow:0 12px 40px rgba(0,0,0,0.12) !important; }
        @media(max-width:640px){
          .hero-title { font-size:clamp(28px,8vw,48px) !important; }
          .features-grid { grid-template-columns:1fr 1fr !important; }
          .pricing-grid { grid-template-columns:1fr !important; }
          .testi-grid { grid-template-columns:1fr !important; }
          .nav-cta { display:none !important; }
        }
      `}</style>

      {/* NAV */}
      <nav style={{ position:'sticky', top:0, zIndex:50, background:'rgba(255,251,247,0.92)', backdropFilter:'blur(12px)', borderBottom:'1px solid #F5EBE0', padding:'0 24px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', height:60, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:30, height:30, background:'#F97316', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Icon d={ICONS.cal} size={14} stroke="white" strokeWidth={2.2} />
            </div>
            <span style={{ fontWeight:800, fontSize:16, color:'#1C1917', letterSpacing:'-0.4px' }}>RDVPro</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <button onClick={()=>router.push('/auth')} className="nav-cta" style={{ padding:'8px 16px', borderRadius:10, fontSize:13, fontWeight:600, background:'transparent', border:'1.5px solid #F5EBE0', color:'#44403C', cursor:'pointer' }}>
              Connexion
            </button>
            <button onClick={()=>router.push('/auth?mode=signup')} className="cta" style={{ padding:'9px 18px', borderRadius:10, fontSize:13, fontWeight:700, background:'#F97316', color:'white', border:'none' }}>
              Commencer gratuitement
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ padding:'80px 24px 100px', textAlign:'center', position:'relative' }}>
        <div style={{ position:'absolute', top:0, left:'50%', transform:'translateX(-50%)', width:'600px', height:'400px', background:'radial-gradient(ellipse at center, rgba(249,115,22,0.12) 0%, transparent 70%)', pointerEvents:'none' }} />
        <div className="fade-up" style={{ maxWidth:700, margin:'0 auto', position:'relative' }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#FFF7ED', border:'1px solid #FED7AA', borderRadius:20, padding:'6px 14px', marginBottom:24, fontSize:13, fontWeight:600, color:'#F97316' }}>
            <span>✨</span> Essai 30 jours gratuit — sans carte bancaire
          </div>
          <h1 className="hero-title" style={{ fontSize:'clamp(36px,5vw,64px)', fontWeight:900, color:'#1C1917', letterSpacing:'-2px', lineHeight:1.1, marginBottom:20 }}>
            Votre page de réservation<br />
            <span style={{ color:'#F97316' }}>en 2 minutes chrono</span>
          </h1>
          <p style={{ fontSize:'clamp(16px,2vw,20px)', color:'#78716C', lineHeight:1.6, marginBottom:40, maxWidth:520, marginLeft:'auto', marginRight:'auto' }}>
            Créez votre lien personnel, partagez-le sur Instagram, WhatsApp ou votre site — vos clients réservent directement.
          </p>
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={()=>router.push('/auth?mode=signup')} className="cta" style={{ padding:'15px 32px', borderRadius:14, fontSize:16, fontWeight:700, background:'#F97316', color:'white', border:'none', display:'flex', alignItems:'center', gap:10 }}>
              Créer ma page gratuite <Icon d={ICONS.arrow} size={16} stroke="white" />
            </button>
            <button onClick={()=>router.push('/booking/demo')} className="cta" style={{ padding:'15px 24px', borderRadius:14, fontSize:15, fontWeight:600, background:'white', color:'#44403C', border:'1.5px solid #F5EBE0' }}>
              Voir une démo →
            </button>
          </div>
          <p style={{ marginTop:16, fontSize:12, color:'#A8A29E' }}>Déjà <strong style={{color:'#1C1917'}}>1 200+</strong> professionnels utilisent RDVPro</p>
        </div>

        {/* Mock phone */}
        <div style={{ marginTop:60, display:'flex', justifyContent:'center', animation:'float 4s ease-in-out infinite' }}>
          <div style={{ width:260, background:'white', borderRadius:24, border:'1.5px solid #F5EBE0', boxShadow:'0 24px 80px rgba(0,0,0,0.12)', overflow:'hidden' }}>
            <div style={{ background:'linear-gradient(135deg,#FF8C42,#F97316)', padding:'24px 20px 32px', textAlign:'center' }}>
              <div style={{ width:52,height:52,borderRadius:'50%',background:'rgba(255,255,255,0.25)',margin:'0 auto 10px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,fontWeight:800,color:'white' }}>JD</div>
              <p style={{ fontWeight:800,fontSize:15,color:'white',margin:'0 0 2px' }}>Jean Dupont</p>
              <p style={{ fontSize:11,color:'rgba(255,255,255,0.8)',margin:0 }}>💪 Coach sportif · 45 min</p>
            </div>
            <div style={{ padding:'16px' }}>
              <p style={{ fontSize:10,fontWeight:700,color:'#A8A29E',marginBottom:10,textTransform:'uppercase',letterSpacing:0.5 }}>Lundi 14 Avril</p>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6 }}>
                {['09:00','09:45','10:30','11:15','14:00','15:30'].map((t,i) => (
                  <div key={t} style={{ padding:'8px 4px',borderRadius:8,border: i===2 ? '2px solid #F97316' : '1px solid #F5EBE0',background: i===2 ? '#FFF7ED' : 'white',textAlign:'center',fontSize:11,fontWeight: i===2 ? 700 : 500,color: i===2 ? '#F97316' : '#44403C' }}>{t}</div>
                ))}
              </div>
              <div style={{ marginTop:12,padding:'10px',borderRadius:10,background:'#F97316',textAlign:'center',fontSize:12,fontWeight:700,color:'white' }}>Confirmer 10:30 →</div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding:'80px 24px', background:'white', borderTop:'1px solid #F5EBE0' }}>
        <div style={{ maxWidth:1000, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:56 }}>
            <h2 style={{ fontSize:'clamp(24px,3vw,40px)', fontWeight:800, color:'#1C1917', letterSpacing:'-1px', marginBottom:12 }}>Tout ce dont vous avez besoin</h2>
            <p style={{ fontSize:16, color:'#78716C', maxWidth:440, margin:'0 auto' }}>Simple pour vous, simple pour vos clients.</p>
          </div>
          <div className="features-grid" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:20 }}>
            {FEATURES.map(f => (
              <div key={f.title} className="card-hover" style={{ background:'#FFFBF7', borderRadius:18, border:'1.5px solid #F5EBE0', padding:'24px 20px', boxShadow:'0 2px 12px rgba(0,0,0,0.04)' }}>
                <div style={{ fontSize:32, marginBottom:16 }}>{f.emoji}</div>
                <h3 style={{ fontSize:15, fontWeight:700, color:'#1C1917', marginBottom:8 }}>{f.title}</h3>
                <p style={{ fontSize:13, color:'#78716C', lineHeight:1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding:'80px 24px' }}>
        <div style={{ maxWidth:800, margin:'0 auto', textAlign:'center' }}>
          <h2 style={{ fontSize:'clamp(24px,3vw,40px)', fontWeight:800, color:'#1C1917', letterSpacing:'-1px', marginBottom:56 }}>3 étapes, c'est tout</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:32, position:'relative' }}>
            {[
              { n:'1', emoji:'✏️', title:'Créez votre profil', desc:'Nom, spécialité, disponibilités — 2 minutes.' },
              { n:'2', emoji:'🔗', title:'Partagez votre lien', desc:'Bio Instagram, WhatsApp, site web...' },
              { n:'3', emoji:'🎉', title:'Recevez des RDV', desc:'Vos clients réservent, vous êtes notifié.' },
            ].map((s,i) => (
              <div key={s.n} style={{ position:'relative' }}>
                <div style={{ width:48, height:48, borderRadius:'50%', background:'#F97316', color:'white', fontWeight:800, fontSize:18, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>{s.n}</div>
                <div style={{ fontSize:32, marginBottom:12 }}>{s.emoji}</div>
                <h3 style={{ fontSize:15, fontWeight:700, color:'#1C1917', marginBottom:8 }}>{s.title}</h3>
                <p style={{ fontSize:13, color:'#78716C', lineHeight:1.6 }}>{s.desc}</p>
                {i < 2 && <div style={{ position:'absolute', top:24, right:'-16px', width:32, height:2, background:'#FED7AA', display:'none' }} className="step-line" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding:'80px 24px', background:'white', borderTop:'1px solid #F5EBE0' }}>
        <div style={{ maxWidth:900, margin:'0 auto' }}>
          <h2 style={{ fontSize:'clamp(22px,3vw,36px)', fontWeight:800, color:'#1C1917', letterSpacing:'-0.8px', textAlign:'center', marginBottom:48 }}>Ils adorent RDVPro</h2>
          <div className="testi-grid" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:20 }}>
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="card-hover" style={{ background:'#FFFBF7', borderRadius:18, border:'1.5px solid #F5EBE0', padding:'24px', boxShadow:'0 2px 12px rgba(0,0,0,0.04)' }}>
                <div style={{ display:'flex', gap:2, marginBottom:14 }}>
                  {Array.from({length:t.stars}).map((_,i)=><span key={i} style={{color:'#F97316',fontSize:14}}>★</span>)}
                </div>
                <p style={{ fontSize:14, color:'#44403C', lineHeight:1.65, marginBottom:16, fontStyle:'italic' }}>"{t.text}"</p>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:36,height:36,borderRadius:'50%',background:'linear-gradient(135deg,#F97316,#EA6C00)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'white',flexShrink:0 }}>{t.avatar}</div>
                  <div>
                    <p style={{ margin:0, fontSize:13, fontWeight:700, color:'#1C1917' }}>{t.name}</p>
                    <p style={{ margin:0, fontSize:11, color:'#A8A29E' }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section style={{ padding:'80px 24px' }}>
        <div style={{ maxWidth:700, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <h2 style={{ fontSize:'clamp(24px,3vw,40px)', fontWeight:800, color:'#1C1917', letterSpacing:'-1px', marginBottom:12 }}>Tarifs simples</h2>
            <p style={{ fontSize:15, color:'#78716C' }}>Commencez gratuitement, upgradez quand vous voulez.</p>
          </div>
          <div className="pricing-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
            {PRICING.map(p => (
              <div key={p.name} style={{ borderRadius:20, border: p.highlight ? 'none' : '1.5px solid #F5EBE0', background: p.highlight ? '#F97316' : 'white', padding:'28px 24px', boxShadow: p.highlight ? '0 12px 40px rgba(249,115,22,0.3)' : '0 2px 12px rgba(0,0,0,0.04)', position:'relative' }}>
                {p.highlight && <div style={{ position:'absolute', top:-12, left:'50%', transform:'translateX(-50%)', background:'#1C1917', color:'white', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:20, whiteSpace:'nowrap' }}>⭐ RECOMMANDÉ</div>}
                <p style={{ fontSize:13, fontWeight:700, color: p.highlight ? 'rgba(255,255,255,0.7)' : '#A8A29E', marginBottom:4 }}>{p.name}</p>
                <div style={{ display:'flex', alignItems:'baseline', gap:2, marginBottom:20 }}>
                  <span style={{ fontSize:36, fontWeight:900, color: p.highlight ? 'white' : '#1C1917', letterSpacing:'-1px' }}>{p.price}</span>
                  <span style={{ fontSize:13, color: p.highlight ? 'rgba(255,255,255,0.7)' : '#A8A29E' }}>{p.period}</span>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:24 }}>
                  {p.features.map(f => (
                    <div key={f} style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:18,height:18,borderRadius:'50%',background: p.highlight ? 'rgba(255,255,255,0.25)' : '#FFF7ED',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                        <Icon d={ICONS.check} size={10} stroke={p.highlight ? 'white' : '#F97316'} strokeWidth={2.5} />
                      </div>
                      <span style={{ fontSize:13, color: p.highlight ? 'rgba(255,255,255,0.9)' : '#44403C' }}>{f}</span>
                    </div>
                  ))}
                </div>
                <button onClick={()=>router.push('/auth?mode=signup')} className="cta" style={{ width:'100%', padding:'13px', borderRadius:12, fontSize:14, fontWeight:700, background: p.highlight ? 'white' : '#F97316', color: p.highlight ? '#F97316' : 'white', border:'none', cursor:'pointer' }}>
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section style={{ padding:'80px 24px', background:'linear-gradient(135deg,#FF8C42 0%,#F97316 55%,#EA6C00 100%)', textAlign:'center' }}>
        <h2 style={{ fontSize:'clamp(24px,4vw,48px)', fontWeight:900, color:'white', letterSpacing:'-1.5px', marginBottom:16 }}>Prêt à remplir votre agenda ?</h2>
        <p style={{ fontSize:16, color:'rgba(255,255,255,0.85)', marginBottom:32 }}>Rejoignez 1 200+ professionnels qui utilisent RDVPro.</p>
        <button onClick={()=>router.push('/auth?mode=signup')} className="cta" style={{ padding:'16px 36px', borderRadius:14, fontSize:16, fontWeight:700, background:'white', color:'#F97316', border:'none', display:'inline-flex', alignItems:'center', gap:10 }}>
          Créer mon compte gratuit <Icon d={ICONS.arrow} size={16} stroke="#F97316" />
        </button>
      </section>

      <footer style={{ padding:'24px', textAlign:'center', borderTop:'1px solid #F5EBE0' }}>
        <p style={{ fontSize:12, color:'#A8A29E' }}>© 2026 RDVPro · <a href="#" style={{color:'#A8A29E'}}>CGU</a> · <a href="#" style={{color:'#A8A29E'}}>Confidentialité</a></p>
      </footer>
    </div>
  )
}