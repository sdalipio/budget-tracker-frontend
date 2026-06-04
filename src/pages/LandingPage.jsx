// src/pages/LandingPage.jsx
import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HardHat, Users, CheckCircle, ArrowRight,
  Shield, Zap, TrendingUp, ClipboardList,
  Wallet, PieChart, ArrowUpRight, Menu, X,
} from 'lucide-react';

/* ─────────────────────────────────────────
   GLOBAL STYLES
───────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --black:   #0A0A0A;
    --white:   #FAFAFA;
    --blue:    #3B7FF5;
    --purple:  #7C5CFC;
    --amber:   #F5A623;
    --gray100: #F0F0F0;
    --gray200: #E2E2E2;
    --gray400: #9A9A9A;
    --gray600: #555555;
    --font-display: 'Syne', sans-serif;
    --font-body:    'DM Sans', sans-serif;
  }

  html { scroll-behavior: smooth; }
  body { background: var(--white); color: var(--black); font-family: var(--font-body); }

  @keyframes wordUp {
    from { opacity: 0; transform: translateY(100%) skewY(4deg); filter: blur(6px); }
    to   { opacity: 1; transform: translateY(0) skewY(0deg);    filter: blur(0); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(28px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes navDrop {
    from { opacity: 0; transform: translateY(-16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes chipFloat1 {
    0%,100% { transform: translateY(0px) rotate(-1deg); }
    50%      { transform: translateY(-10px) rotate(1deg); }
  }
  @keyframes chipFloat2 {
    0%,100% { transform: translateY(0px) rotate(1deg); }
    50%      { transform: translateY(-14px) rotate(-2deg); }
  }
  @keyframes chipFloat3 {
    0%,100% { transform: translateY(0px) rotate(-2deg); }
    50%      { transform: translateY(-7px) rotate(2deg); }
  }
  @keyframes gridPan {
    from { background-position: 0 0; }
    to   { background-position: 40px 40px; }
  }
  @keyframes gradientShift {
    0%,100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes pulseGlow {
    0%,100% { box-shadow: 0 0 0 0 rgba(59,127,245,0.4), 0 8px 32px rgba(59,127,245,0.3); }
    50%      { box-shadow: 0 0 0 8px rgba(59,127,245,0), 0 8px 48px rgba(124,92,252,0.5); }
  }
  @keyframes lineGrow {
    from { width: 0; }
    to   { width: 64px; }
  }
  @keyframes countUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes progressFill {
    from { width: 0; }
  }
  @keyframes amberPing {
    0%   { transform: scale(1); opacity: 1; }
    100% { transform: scale(2.2); opacity: 0; }
  }
  @keyframes mobileMenuIn {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

/* ─────────────────────────────────────────
   HOOKS
───────────────────────────────────────── */
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); obs.disconnect(); }
    }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useCountUp(target, duration = 1400, active = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active || !target) return;
    let start = null;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(eased * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [active, target, duration]);
  return val;
}

function useMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return mobile;
}

function useMouse3D(ref, maxDeg = 8) {
  const isMobile = useMobile();
  useEffect(() => {
    if (isMobile) return;
    const el = ref.current;
    if (!el) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * maxDeg * 2}deg) rotateX(${-y * maxDeg}deg) scale(1.02)`;
    };
    const leave = () => {
      el.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)';
    };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); };
  }, [maxDeg, isMobile]);
}

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const FEATURES = [
  { icon: ClipboardList, color: '#3B7FF5', bg: '#EBF2FF', title: 'Project Tracking',   description: 'Manage multiple sites simultaneously. Real-time progress, per-project budgets, team assignments.', large: true },
  { icon: Users,         color: '#22C989', bg: '#E3FAF1', title: 'Worker Payroll',      description: 'Daily wages, attendance logs, per-worker summaries across every active project.' },
  { icon: Wallet,        color: '#F5A623', bg: '#FEF3C7', title: 'Expense Management', description: 'Log materials, equipment, misc costs. Categorize and filter in seconds.' },
  { icon: PieChart,      color: '#7C5CFC', bg: '#EEE9FF', title: 'Visual Analytics',   description: 'Charts and summaries that show exactly where your budget is going.' },
  { icon: Shield,        color: '#EF4444', bg: '#FEE2E2', title: 'Secure & Private',   description: 'All data stays on your device. No cloud. No subscriptions. No leaks.' },
];

const HOW_STEPS = [
  { num: '01', title: 'Create a project',    desc: 'Name your job site, set a budget, and add your crew in under two minutes.' },
  { num: '02', title: 'Log daily activity',  desc: 'Track expenses, mark attendance, and categorize every peso as it moves.' },
  { num: '03', title: 'See the full picture', desc: 'Charts and summaries update instantly. Know your numbers before problems happen.' },
];

/* ─────────────────────────────────────────
   NAV
───────────────────────────────────────── */
function Nav({ onLogin }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useMobile();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
  }, [isMobile]);

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      fontFamily: 'var(--font-body)',
      background: scrolled || menuOpen ? 'rgba(250,250,250,0.96)' : 'transparent',
      backdropFilter: scrolled || menuOpen ? 'blur(16px)' : 'none',
      borderBottom: scrolled || menuOpen ? '1px solid var(--gray200)' : '1px solid transparent',
      transition: 'background 0.35s ease, border-color 0.35s ease',
      animation: 'navDrop 0.5s ease-out both',
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        padding: '0 20px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '9px',
            background: 'var(--black)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <HardHat size={17} color="var(--amber)" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 800, color: 'var(--black)', lineHeight: 1.1 }}>BudgetTracker</div>
            <div style={{ fontSize: '9px', color: 'var(--gray400)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Construction</div>
          </div>
        </div>

        {/* Desktop actions */}
        {!isMobile && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button onClick={onLogin} style={{
              padding: '8px 18px', borderRadius: '8px',
              border: '1.5px solid var(--gray200)',
              background: 'transparent', color: 'var(--black)',
              fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 500,
              cursor: 'pointer', transition: 'border-color 0.2s, background 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--black)'; e.currentTarget.style.background = 'var(--gray100)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray200)'; e.currentTarget.style.background = 'transparent'; }}
            >Login</button>
            <button onClick={onLogin} style={{
              padding: '8px 20px', borderRadius: '8px', border: 'none',
              background: 'var(--black)', color: 'var(--white)',
              fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
              transition: 'transform 0.18s ease, background 0.18s ease',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#222'; e.currentTarget.style.transform = 'scale(1.03)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--black)'; e.currentTarget.style.transform = 'scale(1)'; }}
              onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1.03)'}
            >Get Started <ArrowRight size={14} /></button>
          </div>
        )}

        {/* Mobile hamburger */}
        {isMobile && (
          <button onClick={() => setMenuOpen(o => !o)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '4px', color: 'var(--black)',
          }}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        )}
      </div>

      {/* Mobile dropdown */}
      {isMobile && menuOpen && (
        <div style={{
          borderTop: '1px solid var(--gray200)',
          padding: '16px 20px 20px',
          display: 'flex', flexDirection: 'column', gap: '10px',
          animation: 'mobileMenuIn 0.2s ease-out both',
          background: 'rgba(250,250,250,0.98)',
        }}>
          <button onClick={() => { onLogin(); setMenuOpen(false); }} style={{
            width: '100%', padding: '12px', borderRadius: '10px',
            border: '1.5px solid var(--gray200)',
            background: 'transparent', color: 'var(--black)',
            fontFamily: 'var(--font-body)', fontSize: '15px', fontWeight: 500,
            cursor: 'pointer',
          }}>Login</button>
          <button onClick={() => { onLogin(); setMenuOpen(false); }} style={{
            width: '100%', padding: '12px', borderRadius: '10px', border: 'none',
            background: 'var(--black)', color: 'var(--white)',
            fontFamily: 'var(--font-body)', fontSize: '15px', fontWeight: 600,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          }}>Get Started <ArrowRight size={15} /></button>
        </div>
      )}
    </nav>
  );
}

/* ─────────────────────────────────────────
   HERO WORD
───────────────────────────────────────── */
function HeroWord({ word, delay, highlight, outlined }) {
  const style = highlight ? {
    background: 'linear-gradient(135deg, #3B7FF5 0%, #7C5CFC 50%, #3B7FF5 100%)',
    backgroundSize: '200% 200%',
    backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent',
    animation: `wordUp 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}ms both, gradientShift 4s ease-in-out infinite`,
    display: 'inline-block',
  } : outlined ? {
    WebkitTextStroke: '2px var(--black)',
    color: 'transparent',
    animation: `wordUp 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}ms both`,
    display: 'inline-block',
  } : {
    animation: `wordUp 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}ms both`,
    display: 'inline-block',
  };
  return <span style={style}>{word}&nbsp;</span>;
}

/* ─────────────────────────────────────────
   MINI DASHBOARD (hero right panel)
───────────────────────────────────────── */
function MiniDashboard({ tiltRef }) {
  const projects = [
    { name: 'San Nicolas Build', progress: 65,  color: '#3B7FF5' },
    { name: 'Talisay Warehouse', progress: 30,  color: '#7C5CFC' },
    { name: 'Mandaue Reno',      progress: 100, color: '#22C989' },
  ];
  return (
    <div ref={tiltRef} style={{
      background: 'white', borderRadius: '20px',
      border: '1px solid var(--gray200)',
      boxShadow: '0 32px 80px rgba(0,0,0,0.14)',
      overflow: 'hidden',
      transition: 'transform 0.12s ease',
      transformStyle: 'preserve-3d',
      width: '100%',
      animation: 'fadeUp 0.7s ease-out 0.4s both',
    }}>
      <div style={{ background: 'var(--black)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '5px' }}>
          {['#555','#777','#999'].map(c => <div key={c} style={{ width: '8px', height: '8px', borderRadius: '50%', background: c }} />)}
        </div>
        <span style={{ fontSize: '11px', color: '#888', fontFamily: 'var(--font-body)', marginLeft: '4px' }}>Project Overview</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: '1px solid var(--gray100)' }}>
        {[
          { label: 'Budget Used', value: '₱486K', color: '#3B7FF5' },
          { label: 'Active Sites', value: '2',    color: '#22C989' },
          { label: 'Workers',      value: '14',   color: '#F5A623' },
        ].map((s, i) => (
          <div key={s.label} style={{ padding: '12px 14px', borderRight: i < 2 ? '1px solid var(--gray100)' : 'none' }}>
            <div style={{ fontSize: '17px', fontWeight: 700, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
            <div style={{ fontSize: '10px', color: 'var(--gray400)', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '14px 18px' }}>
        <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--gray400)', marginBottom: '10px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Active Projects</div>
        {projects.map((p, i) => (
          <div key={p.name} style={{ marginBottom: i < 2 ? '10px' : 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--black)', fontFamily: 'var(--font-body)' }}>{p.name}</span>
              <span style={{ fontSize: '11px', color: p.color, fontWeight: 600 }}>{p.progress}%</span>
            </div>
            <div style={{ height: '4px', background: 'var(--gray100)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: '2px', background: p.color,
                width: `${p.progress}%`,
                animation: `progressFill 1.2s cubic-bezier(0.22,1,0.36,1) ${500 + i * 180}ms both`,
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   HERO
───────────────────────────────────────── */
function Hero({ onLogin }) {
  const isMobile = useMobile();
  const tiltRef = useRef(null);
  useMouse3D(tiltRef, 8);

  return (
    <section style={{
      maxWidth: '1200px', margin: '0 auto',
      padding: isMobile ? '48px 20px 56px' : '72px 32px 80px',
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      gap: isMobile ? '48px' : '64px',
      alignItems: 'center',
      position: 'relative',
    }}>
      {/* Blueprint grid bg */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: `linear-gradient(rgba(59,127,245,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(59,127,245,0.05) 1px, transparent 1px)`,
        backgroundSize: '40px 40px',
        animation: 'gridPan 8s linear infinite',
        maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
      }} />

      {/* LEFT — Text */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '5px 12px 5px 7px', borderRadius: '99px',
          background: 'var(--black)', color: 'var(--white)',
          marginBottom: '28px',
          animation: 'fadeIn 0.5s ease-out 0.1s both',
        }}>
          <div style={{ background: 'var(--amber)', borderRadius: '99px', padding: '2px 9px', fontSize: '10px', fontWeight: 700, color: 'var(--black)', fontFamily: 'var(--font-body)' }}>NEW</div>
          <span style={{ fontSize: '11px', fontWeight: 500, fontFamily: 'var(--font-body)', letterSpacing: '0.02em' }}>Built for PH Construction Managers</span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: isMobile ? 'clamp(40px, 11vw, 56px)' : 'clamp(44px, 5.5vw, 72px)',
          fontWeight: 800, color: 'var(--black)',
          lineHeight: 1.0, letterSpacing: '-0.03em',
          marginBottom: '20px',
        }}>
          <div style={{ overflow: 'hidden', paddingBottom: '4px' }}>
            <HeroWord word="Track" delay={150} />
            <HeroWord word="Every" delay={220} outlined />
          </div>
          <div style={{ overflow: 'hidden', paddingBottom: '4px' }}>
            <HeroWord word="Peso." delay={300} highlight />
          </div>
          <div style={{ overflow: 'hidden', paddingBottom: '4px' }}>
            <HeroWord word="Every" delay={400} />
            <HeroWord word="Project." delay={470} />
          </div>
        </h1>

        {/* Amber accent line */}
        <div style={{
          width: '64px', height: '4px', borderRadius: '2px',
          background: 'var(--amber)', marginBottom: '20px',
          animation: 'lineGrow 0.6s ease-out 0.8s both',
        }} />

        <p style={{
          fontSize: isMobile ? '15px' : '17px', color: 'var(--gray600)', lineHeight: 1.7,
          maxWidth: '440px', marginBottom: '36px',
          fontFamily: 'var(--font-body)', fontWeight: 400,
          animation: 'fadeUp 0.6s ease-out 0.7s both',
        }}>
          The all-in-one expense tracker for construction businesses.
          Workers, projects, costs — all in one place. No spreadsheets.
        </p>

        {/* CTAs */}
        <div style={{
          display: 'flex', gap: '12px',
          flexDirection: isMobile ? 'column' : 'row',
          animation: 'fadeUp 0.6s ease-out 0.85s both',
        }}>
          <button onClick={onLogin} style={{
            padding: '14px 28px', borderRadius: '10px', border: 'none',
            background: 'linear-gradient(135deg, #3B7FF5 0%, #7C5CFC 100%)',
            color: 'white', fontSize: '15px', fontWeight: 600,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            fontFamily: 'var(--font-body)',
            animation: 'pulseGlow 3s ease-in-out infinite',
            transition: 'transform 0.2s ease, filter 0.2s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.filter = 'brightness(1.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.filter = 'brightness(1)'; }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1.04)'}
          >
            Start Free — No Signup <ArrowRight size={15} />
          </button>
          <button onClick={onLogin} style={{
            padding: '14px 24px', borderRadius: '10px',
            border: '1.5px solid var(--gray200)',
            background: 'transparent', color: 'var(--black)',
            fontSize: '15px', fontWeight: 500,
            cursor: 'pointer', fontFamily: 'var(--font-body)',
            transition: 'border-color 0.2s, transform 0.2s, background 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--black)'; e.currentTarget.style.background = 'var(--gray100)'; e.currentTarget.style.transform = 'scale(1.02)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray200)'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'scale(1)'; }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1.02)'}
          >
            View Demo →
          </button>
        </div>
      </div>

      {/* RIGHT — Dashboard card + floating chips */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {/* Floating chips — hide on small screens to avoid overflow */}
        {!isMobile && (
          <>
            {/* Chip 1 */}
            <div style={{
              position: 'absolute', top: '-20px', left: '-16px',
              background: 'white', border: '1px solid var(--gray200)',
              borderRadius: '12px', padding: '10px 14px',
              boxShadow: '0 8px 28px rgba(0,0,0,0.1)',
              display: 'flex', alignItems: 'center', gap: '8px',
              animation: 'chipFloat1 4s ease-in-out infinite',
              whiteSpace: 'nowrap', fontFamily: 'var(--font-body)', zIndex: 2,
            }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#E3FAF1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={13} color="#22C989" />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--black)', fontFamily: 'var(--font-display)' }}>₱214K</div>
                <div style={{ fontSize: '10px', color: 'var(--gray400)' }}>San Nicolas Site</div>
              </div>
            </div>

            {/* Chip 2 */}
            <div style={{
              position: 'absolute', bottom: '16px', right: '-24px',
              background: 'white', border: '1px solid var(--gray200)',
              borderRadius: '12px', padding: '10px 14px',
              boxShadow: '0 8px 28px rgba(0,0,0,0.1)',
              display: 'flex', alignItems: 'center', gap: '8px',
              animation: 'chipFloat2 4.5s ease-in-out infinite',
              whiteSpace: 'nowrap', fontFamily: 'var(--font-body)', zIndex: 2,
            }}>
              <div style={{ position: 'relative', width: '28px', height: '28px', borderRadius: '8px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Wallet size={13} color="#F5A623" />
                <div style={{ position: 'absolute', top: '-2px', right: '-2px', width: '8px', height: '8px', borderRadius: '50%', background: '#F5A623', animation: 'amberPing 1.5s ease-out infinite' }} />
                <div style={{ position: 'absolute', top: '-2px', right: '-2px', width: '8px', height: '8px', borderRadius: '50%', background: '#F5A623' }} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--black)', fontFamily: 'var(--font-display)' }}>3 Active</div>
                <div style={{ fontSize: '10px', color: 'var(--gray400)' }}>Project sites</div>
              </div>
            </div>

            {/* Chip 3 */}
            <div style={{
              position: 'absolute', top: '38%', right: '-28px',
              background: 'white', border: '1px solid var(--gray200)',
              borderRadius: '12px', padding: '10px 14px',
              boxShadow: '0 8px 28px rgba(0,0,0,0.1)',
              display: 'flex', alignItems: 'center', gap: '8px',
              animation: 'chipFloat3 3.8s ease-in-out infinite',
              whiteSpace: 'nowrap', fontFamily: 'var(--font-body)', zIndex: 2,
            }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#EEE9FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={13} color="#7C5CFC" />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--black)', fontFamily: 'var(--font-display)' }}>14 Workers</div>
                <div style={{ fontSize: '10px', color: 'var(--gray400)' }}>All sites</div>
              </div>
            </div>
          </>
        )}

        {/* Mobile chips — horizontal row below headline, inside flow */}
        {isMobile && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '0', width: '100%', justifyContent: 'flex-start' }}>
            {[
              { label: '₱214K', sub: 'San Nicolas', icon: TrendingUp, color: '#22C989', bg: '#E3FAF1' },
              { label: '3 Sites', sub: 'Active now', icon: Wallet, color: '#F5A623', bg: '#FEF3C7' },
              { label: '14 Workers', sub: 'All sites', icon: Users, color: '#7C5CFC', bg: '#EEE9FF' },
            ].map(c => {
              const Icon = c.icon;
              return (
                <div key={c.label} style={{
                  background: 'white', border: '1px solid var(--gray200)',
                  borderRadius: '10px', padding: '8px 12px',
                  display: 'flex', alignItems: 'center', gap: '7px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={12} color={c.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--black)', fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>{c.label}</div>
                    <div style={{ fontSize: '10px', color: 'var(--gray400)' }}>{c.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!isMobile && <MiniDashboard tiltRef={tiltRef} />}
      </div>

      {/* Mini dashboard on mobile — below the chips row, full width */}
      {isMobile && (
        <div style={{ gridColumn: '1', marginTop: '-16px' }}>
          <MiniDashboard tiltRef={tiltRef} />
        </div>
      )}
    </section>
  );
}

/* ─────────────────────────────────────────
   STATS BAR
───────────────────────────────────────── */
function StatsBar() {
  const [ref, inView] = useInView(0.2);
  const isMobile = useMobile();
  const c1 = useCountUp(486200, 1400, inView);
  const c2 = useCountUp(100,    1000, inView);
  const c3 = useCountUp(3,       800, inView);

  const stats = [
    { display: `₱${c1.toLocaleString()}`, label: 'Tracked across projects',    accent: '#3B7FF5' },
    { display: `${c2}%`,                  label: 'Data stays on your device',   accent: '#22C989' },
    { display: `${c3}`,                   label: 'Demo projects included',      accent: '#F5A623' },
  ];

  return (
    <section ref={ref} style={{ background: 'var(--black)' }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        padding: '0 20px',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
      }}>
        {stats.map((s, i) => (
          <div key={s.label} style={{
            padding: isMobile ? '36px 24px' : '48px 40px',
            borderTop: isMobile && i > 0 ? '1px solid rgba(255,255,255,0.08)' : 'none',
            borderLeft: !isMobile && i > 0 ? '1px solid rgba(255,255,255,0.08)' : 'none',
            opacity: inView ? 1 : 0,
            animation: inView ? `countUp 0.5s ease-out ${i * 120}ms both` : 'none',
          }}>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: isMobile ? '42px' : 'clamp(36px, 4vw, 56px)',
              fontWeight: 800, color: s.accent,
              lineHeight: 1, marginBottom: '10px',
            }}>{s.display}</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-body)' }}>{s.label}</div>
            <div style={{ width: '28px', height: '3px', background: s.accent, borderRadius: '2px', marginTop: '14px', opacity: 0.6 }} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────
   HOW IT WORKS
───────────────────────────────────────── */
function HowItWorks() {
  const [ref, inView] = useInView(0.08);
  const isMobile = useMobile();

  return (
    <section ref={ref} style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '64px 20px' : '96px 32px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        marginBottom: isMobile ? '40px' : '48px',
        opacity: inView ? 1 : 0, animation: inView ? 'fadeUp 0.5s ease-out both' : 'none',
      }}>
        <div style={{ height: '1px', width: '36px', background: 'var(--gray200)' }} />
        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--gray400)', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>How it works</span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
        gap: isMobile ? '40px' : '0',
        position: 'relative',
      }}>
        {/* Connecting line — desktop only */}
        {!isMobile && (
          <div style={{
            position: 'absolute', top: '28px', left: '16.6%', right: '16.6%', height: '1px',
            background: 'var(--gray200)', zIndex: 0,
          }}>
            <div style={{
              height: '100%',
              background: 'linear-gradient(90deg, #3B7FF5, #7C5CFC)',
              width: inView ? '100%' : '0%',
              transition: 'width 1.2s cubic-bezier(0.22,1,0.36,1) 0.4s',
            }} />
          </div>
        )}

        {/* Mobile vertical line */}
        {isMobile && (
          <div style={{
            position: 'absolute', left: '27px', top: '56px', bottom: '56px', width: '1px',
            background: 'var(--gray200)', zIndex: 0,
          }}>
            <div style={{
              width: '100%',
              background: 'linear-gradient(180deg, #3B7FF5, #7C5CFC)',
              height: inView ? '100%' : '0%',
              transition: 'height 1.2s cubic-bezier(0.22,1,0.36,1) 0.4s',
            }} />
          </div>
        )}

        {HOW_STEPS.map((step, i) => (
          <div key={step.num} style={{
            padding: isMobile ? '0 0 0 72px' : '0 40px 0 0',
            position: 'relative', zIndex: 1,
            opacity: inView ? 1 : 0,
            animation: inView ? `fadeUp 0.6s ease-out ${200 + i * 160}ms both` : 'none',
          }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: i === 0 ? 'var(--black)' : 'var(--white)',
              border: `2px solid ${i === 0 ? 'var(--black)' : 'var(--gray200)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: isMobile ? '0' : '28px',
              position: isMobile ? 'absolute' : 'relative',
              left: isMobile ? '0' : 'auto',
              top: isMobile ? '0' : 'auto',
            }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 800, color: i === 0 ? 'var(--amber)' : 'var(--gray400)' }}>{step.num}</span>
            </div>
            {isMobile && <div style={{ height: '4px' }} />}
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: isMobile ? '20px' : '22px',
              fontWeight: 700, color: 'var(--black)',
              marginBottom: '10px', lineHeight: 1.2,
              marginTop: isMobile ? '0' : '0',
            }}>{step.title}</h3>
            <p style={{ fontSize: '14px', color: 'var(--gray600)', lineHeight: 1.65, fontFamily: 'var(--font-body)' }}>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────
   FEATURE CARD
───────────────────────────────────────── */
function FeatureCard({ f, index, inView, isMobile }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const Icon = f.icon;

  const handleMouseMove = useCallback((e) => {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return;
    setMousePos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      style={{
        background: 'white',
        border: `1px solid ${hovered ? f.color + '40' : 'var(--gray200)'}`,
        borderRadius: '16px',
        padding: f.large && !isMobile ? '32px' : '24px',
        gridColumn: f.large && !isMobile ? 'span 2' : 'span 1',
        cursor: 'default', position: 'relative', overflow: 'hidden',
        opacity: inView ? 1 : 0,
        animation: inView ? `fadeUp 0.55s ease-out ${index * 80}ms both` : 'none',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered ? `0 16px 48px ${f.color}18` : '0 1px 4px rgba(0,0,0,0.04)',
        transition: 'transform 0.3s cubic-bezier(0.34,1.4,0.64,1), box-shadow 0.3s ease, border-color 0.25s ease',
      }}
    >
      {hovered && (
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `radial-gradient(circle 160px at ${mousePos.x}% ${mousePos.y}%, ${f.color}12, transparent 70%)`,
        }} />
      )}
      <div style={{
        width: '44px', height: '44px', borderRadius: '11px', background: f.bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px',
        transform: hovered ? 'scale(1.12) rotate(-5deg)' : 'scale(1) rotate(0)',
        transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        <Icon size={20} color={f.color} />
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--black)', marginBottom: '8px' }}>{f.title}</h3>
          <p style={{ fontSize: '14px', color: 'var(--gray600)', lineHeight: 1.65, fontFamily: 'var(--font-body)', maxWidth: f.large && !isMobile ? '480px' : '100%' }}>{f.description}</p>
        </div>
        {hovered && (
          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, animation: 'fadeIn 0.2s ease both' }}>
            <ArrowUpRight size={13} color={f.color} />
          </div>
        )}
      </div>
    </div>
  );
}

function Features() {
  const [ref, inView] = useInView(0.05);
  const isMobile = useMobile();
  return (
    <section style={{ background: 'var(--gray100)', padding: isMobile ? '60px 0' : '80px 0' }}>
      <div ref={ref} style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '0 20px' : '0 32px' }}>
        {/* Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          gap: isMobile ? '16px' : '48px',
          alignItems: 'end', marginBottom: '40px',
          opacity: inView ? 1 : 0, animation: inView ? 'fadeUp 0.5s ease-out both' : 'none',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ height: '1px', width: '36px', background: 'var(--gray400)' }} />
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--gray400)', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>Features</span>
            </div>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: isMobile ? '32px' : 'clamp(28px, 3.5vw, 44px)',
              fontWeight: 800, color: 'var(--black)', lineHeight: 1.1, letterSpacing: '-0.025em',
            }}>
              Everything in{' '}
              <span style={{ background: 'linear-gradient(135deg, #3B7FF5, #7C5CFC)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                one place.
              </span>
            </h2>
          </div>
          <p style={{ fontSize: '15px', color: 'var(--gray600)', lineHeight: 1.7, fontFamily: 'var(--font-body)' }}>
            Purpose-built for construction managers who juggle multiple sites, dozens of workers, and tight budgets every day.
          </p>
        </div>

        {/* Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: '14px',
        }}>
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} f={f} index={i} inView={inView} isMobile={isMobile} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────
   CTA
───────────────────────────────────────── */
function Cta({ onLogin }) {
  const [ref, inView] = useInView(0.12);
  const [hovered, setHovered] = useState(false);
  const isMobile = useMobile();

  return (
    <section ref={ref} style={{
      background: 'var(--black)',
      position: 'relative', overflow: 'hidden',
      clipPath: inView ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)',
      transition: 'clip-path 0.9s cubic-bezier(0.22,1,0.36,1)',
    }}>
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
        backgroundSize: '28px 28px', animation: 'gridPan 10s linear infinite',
      }} />
      <div style={{
        position: 'absolute', top: '-80px', left: '50%', transform: 'translateX(-50%)',
        width: '500px', height: '300px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,127,245,0.2) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        maxWidth: '760px', margin: '0 auto',
        padding: isMobile ? '72px 24px' : '100px 32px',
        textAlign: 'center', position: 'relative', zIndex: 1,
        opacity: inView ? 1 : 0,
        animation: inView ? 'fadeUp 0.7s ease-out 0.3s both' : 'none',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '52px', height: '52px', borderRadius: '13px',
          background: 'var(--amber)', marginBottom: '24px',
        }}>
          <HardHat size={24} color="var(--black)" />
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: isMobile ? '32px' : 'clamp(32px, 4.5vw, 56px)',
          fontWeight: 800, color: 'white',
          lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: '18px',
        }}>
          Ready to run tighter{!isMobile && <br />}
          {' '}<span style={{ background: 'linear-gradient(135deg, #3B7FF5, #7C5CFC)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>job sites?</span>
        </h2>

        <p style={{
          fontSize: isMobile ? '15px' : '17px', color: 'rgba(255,255,255,0.55)',
          lineHeight: 1.65, marginBottom: '36px', fontFamily: 'var(--font-body)',
        }}>
          Free, private, and built for the way construction actually works.
          Start tracking today — no account, no credit card.
        </p>

        <button
          onClick={onLogin}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1.04)'}
          style={{
            padding: isMobile ? '14px 32px' : '16px 44px',
            borderRadius: '10px', border: 'none',
            background: 'white', color: 'var(--black)',
            fontSize: '16px', fontWeight: 700,
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '10px',
            fontFamily: 'var(--font-body)',
            boxShadow: hovered ? '0 16px 48px rgba(255,255,255,0.2)' : '0 8px 32px rgba(255,255,255,0.1)',
            transform: hovered ? 'scale(1.04)' : 'scale(1)',
            transition: 'transform 0.25s cubic-bezier(0.34,1.4,0.64,1), box-shadow 0.25s ease',
            width: isMobile ? '100%' : 'auto',
            justifyContent: isMobile ? 'center' : 'flex-start',
          }}
        >
          Get Started Now
          <ArrowRight size={17} style={{ transform: hovered ? 'translateX(4px)' : 'translateX(0)', transition: 'transform 0.2s ease' }} />
        </button>

        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '24px', flexWrap: 'wrap' }}>
          {['₱0 forever', 'No cloud storage', 'No account needed'].map(t => (
            <span key={t} style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-body)' }}>{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────
   FOOTER
───────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{ background: '#060606', borderTop: '1px solid rgba(255,255,255,0.06)', padding: '24px 20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '7px',
          background: '#111', border: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <HardHat size={13} color="var(--amber)" />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>BudgetTracker Construction</span>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────
   ROOT
───────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate();
  const login = () => navigate('/login');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--white)', overflowX: 'hidden' }}>
      <style>{CSS}</style>
      <Nav onLogin={login} />
      <Hero onLogin={login} />
      <StatsBar />
      <HowItWorks />
      <Features />
      <Cta onLogin={login} />
      <Footer />
    </div>
  );
}