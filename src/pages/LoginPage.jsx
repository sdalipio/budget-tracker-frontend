// src/pages/LoginPage.jsx
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HardHat, Mail, Lock, Eye, EyeOff,
  ArrowRight, AlertCircle, CheckCircle,
  Wallet, TrendingUp,
} from 'lucide-react';

/* ─────────────────────────────────────────
   STYLES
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
    --green:   #22C989;
    --gray100: #F0F0F0;
    --gray200: #E2E2E2;
    --gray400: #9A9A9A;
    --gray600: #555555;
    --font-display: 'Syne', sans-serif;
    --font-body:    'DM Sans', sans-serif;
  }

  @keyframes pageEnter {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes gridPan {
    from { background-position: 0 0; }
    to   { background-position: 40px 40px; }
  }
  @keyframes pulseGlow {
    0%,100% { box-shadow: 0 0 0 0 rgba(59,127,245,0.4), 0 8px 32px rgba(59,127,245,0.3); }
    50%      { box-shadow: 0 0 0 8px rgba(59,127,245,0), 0 8px 48px rgba(124,92,252,0.5); }
  }
  @keyframes gradientShift {
    0%,100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes lineGrow {
    from { width: 0; }
    to   { width: 48px; }
  }
  @keyframes chipFloat1 {
    0%,100% { transform: translateY(0px) rotate(-1deg); }
    50%      { transform: translateY(-8px) rotate(1deg); }
  }
  @keyframes chipFloat2 {
    0%,100% { transform: translateY(0px) rotate(1deg); }
    50%      { transform: translateY(-12px) rotate(-2deg); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes successPop {
    0%   { transform: scale(0.8); opacity: 0; }
    60%  { transform: scale(1.1); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes progressFill {
    from { width: 0; }
    to   { width: 100%; }
  }
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    15%      { transform: translateX(-6px); }
    30%      { transform: translateX(5px); }
    45%      { transform: translateX(-5px); }
    60%      { transform: translateX(4px); }
    75%      { transform: translateX(-3px); }
    90%      { transform: translateX(2px); }
  }
  @keyframes amberPing {
    0%   { transform: scale(1); opacity: 1; }
    100% { transform: scale(2.4); opacity: 0; }
  }

  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset;
    -webkit-text-fill-color: #0A0A0A;
    transition: background-color 5000s ease-in-out 0s;
  }

  input::placeholder { color: var(--gray400); }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

/* ─────────────────────────────────────────
   ANIMATED INPUT
───────────────────────────────────────── */
function AnimatedInput({
  type, value, onChange, placeholder,
  icon: Icon, showToggle, onToggle, showPassword,
}) {
  const [focused, setFocused] = useState(false);
  const inputType = showToggle ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={{ position: 'relative' }}>
      {/* Left icon */}
      <div style={{
        position: 'absolute', left: '13px', top: '50%',
        transform: 'translateY(-50%)', zIndex: 1, pointerEvents: 'none',
        color: focused ? 'var(--blue)' : 'var(--gray400)',
        transition: 'color 0.2s',
        display: 'flex', alignItems: 'center',
      }}>
        <Icon size={16} />
      </div>

      <input
        type={inputType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          padding: `12px ${showToggle ? '44px' : '14px'} 12px 40px`,
          borderRadius: '10px',
          border: `1.5px solid ${focused ? 'var(--blue)' : 'var(--gray200)'}`,
          fontSize: '14px',
          color: 'var(--black)',
          outline: 'none',
          background: focused ? '#fff' : 'var(--white)',
          transition: 'border-color 0.2s, background 0.2s, box-shadow 0.2s',
          boxShadow: focused ? '0 0 0 4px rgba(59,127,245,0.1)' : 'none',
          fontFamily: 'var(--font-body)',
        }}
      />

      {/* Focus underline */}
      <div style={{
        position: 'absolute', bottom: 0, left: '10px', right: '10px',
        height: '2px',
        background: 'linear-gradient(90deg, var(--blue), var(--purple))',
        borderRadius: '0 0 2px 2px',
        transform: focused ? 'scaleX(1)' : 'scaleX(0)',
        transformOrigin: 'left center',
        transition: 'transform 0.25s cubic-bezier(0.22,1,0.36,1)',
      }} />

      {/* Password toggle */}
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          style={{
            position: 'absolute', right: '12px', top: '50%',
            transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '4px', borderRadius: '5px',
            color: 'var(--gray400)',
            display: 'flex', alignItems: 'center',
            transition: 'color 0.2s, background 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--blue)'; e.currentTarget.style.background = '#EBF2FF'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--gray400)'; e.currentTarget.style.background = 'transparent'; }}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   FLOATING STAT CHIP
───────────────────────────────────────── */
function StatChip({ icon: Icon, iconColor, iconBg, label, sub, style }) {
  return (
    <div style={{
      position: 'absolute',
      background: 'white',
      border: '1px solid var(--gray200)',
      borderRadius: '14px',
      padding: '10px 14px',
      display: 'flex', alignItems: 'center', gap: '10px',
      boxShadow: '0 8px 28px rgba(0,0,0,0.08)',
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-body)',
      zIndex: 2,
      ...style,
    }}>
      <div style={{
        width: '32px', height: '32px', borderRadius: '9px',
        background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={14} color={iconColor} />
      </div>
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--black)', fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>{label}</div>
        <div style={{ fontSize: '10px', color: 'var(--gray400)', marginTop: '1px' }}>{sub}</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   SUBMIT BUTTON
───────────────────────────────────────── */
function SubmitButton({ isLoading }) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <button
      type="submit"
      disabled={isLoading}
      onMouseEnter={() => !isLoading && setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => !isLoading && setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        width: '100%', padding: '14px',
        borderRadius: '10px', border: 'none',
        background: isLoading
          ? 'linear-gradient(135deg, #93B9FB, #AFA9EC)'
          : 'linear-gradient(135deg, var(--blue) 0%, var(--purple) 50%, var(--blue) 100%)',
        backgroundSize: '200% 200%',
        color: 'white',
        fontSize: '15px', fontWeight: 600,
        cursor: isLoading ? 'not-allowed' : 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        fontFamily: 'var(--font-body)',
        transform: pressed ? 'scale(0.97)' : hovered ? 'scale(1.02)' : 'scale(1)',
        boxShadow: hovered && !isLoading
          ? '0 8px 28px rgba(59,127,245,0.45)'
          : '0 4px 16px rgba(59,127,245,0.3)',
        transition: 'transform 0.2s cubic-bezier(0.34,1.2,0.64,1), box-shadow 0.2s ease',
        animation: !isLoading
          ? 'pulseGlow 3s ease-in-out infinite, gradientShift 4s ease-in-out infinite'
          : 'none',
      }}
    >
      {isLoading ? (
        <>
          <div style={{
            width: '16px', height: '16px', borderRadius: '50%',
            border: '2.5px solid rgba(255,255,255,0.35)',
            borderTopColor: 'white',
            animation: 'spin 0.65s linear infinite',
            flexShrink: 0,
          }} />
          Signing in…
        </>
      ) : (
        <>
          Sign In
          <ArrowRight
            size={15}
            style={{
              transform: hovered ? 'translateX(3px)' : 'translateX(0)',
              transition: 'transform 0.2s ease',
            }}
          />
        </>
      )}
    </button>
  );
}

/* ─────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────── */
export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shake, setShake] = useState(false);
  const [cardLeaving, setCardLeaving] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      triggerShake();
      return;
    }
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 750));
    const result = login(form.email, form.password);
    if (result.success) {
      setIsLoading(false);
      setSuccess(true);
      setTimeout(() => {
        setCardLeaving(true);
        setTimeout(() => navigate('/app/dashboard'), 420);
      }, 700);
    } else {
      setIsLoading(false);
      setError(result.message);
      triggerShake();
    }
  };

  const fillDemo = () => {
    setForm({ email: 'admin@budget.com', password: 'password123' });
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--white)',
      display: 'flex',
      alignItems: 'stretch',
      fontFamily: 'var(--font-body)',
      overflowX: 'hidden',
      animation: 'pageEnter 0.3s ease-out both',
    }}>
      <style>{CSS}</style>

      {/* ── LEFT PANEL ── */}
      <div style={{
        flex: '0 0 52%',
        background: 'var(--black)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '40px 56px',
      }}>
        {/* Blueprint grid */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `linear-gradient(rgba(59,127,245,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(59,127,245,0.08) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          animation: 'gridPan 10s linear infinite',
          maskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 30%, transparent 100%)',
        }} />

        {/* Blue radial glow */}
        <div style={{
          position: 'absolute', top: '-120px', left: '-80px',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59,127,245,0.15) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-80px', right: '-60px',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,92,252,0.12) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />

        {/* Logo */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', position: 'relative', zIndex: 1, animation: 'fadeUp 0.5s ease-out 0.1s both' }}
          onClick={() => navigate('/')}
        >
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <HardHat size={18} color="var(--amber)" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 800, color: 'white', lineHeight: 1.1 }}>BudgetTracker</div>
            <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '1px' }}>Construction</div>
          </div>
        </div>

        {/* Center copy */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Eyebrow */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            marginBottom: '20px',
            animation: 'fadeUp 0.5s ease-out 0.3s both',
          }}>
            <div style={{ height: '1px', width: '28px', background: 'rgba(255,255,255,0.2)' }} />
            <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Construction Manager
            </span>
          </div>

          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 800, color: 'white',
            lineHeight: 1.05, letterSpacing: '-0.03em',
            animation: 'fadeUp 0.6s ease-out 0.35s both',
          }}>
            Track Every<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--blue), var(--purple))',
              backgroundClip: 'text', WebkitBackgroundClip: 'text',
              color: 'transparent',
              animation: 'gradientShift 4s ease-in-out infinite',
              backgroundSize: '200% 200%',
              display: 'inline-block',
            }}>Peso.</span>
          </h2>

          {/* Amber bar */}
          <div style={{
            width: '48px', height: '4px', borderRadius: '2px',
            background: 'var(--amber)', margin: '20px 0',
            animation: 'lineGrow 0.6s ease-out 0.7s both',
          }} />

          <p style={{
            fontSize: '15px', color: 'rgba(255,255,255,0.45)',
            lineHeight: 1.75, maxWidth: '360px',
            animation: 'fadeUp 0.5s ease-out 0.55s both',
          }}>
            All-in-one expense tracking for construction businesses. Workers, projects, costs — managed in one place.
          </p>

          {/* Stat chips */}
          <div style={{
            display: 'flex', gap: '12px', flexWrap: 'wrap',
            marginTop: '36px',
            animation: 'fadeUp 0.5s ease-out 0.65s both',
          }}>
            {[
              { icon: TrendingUp, iconColor: '#22C989', iconBg: 'rgba(34,201,137,0.15)', label: '₱486K', sub: 'Tracked' },
              { icon: Wallet,     iconColor: 'var(--amber)', iconBg: 'rgba(245,166,35,0.15)', label: '3 Sites', sub: 'Active' },
            ].map(c => {
              const Icon = c.icon;
              return (
                <div key={c.label} style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px', padding: '10px 14px',
                  display: 'flex', alignItems: 'center', gap: '10px',
                }}>
                  <div style={{
                    width: '30px', height: '30px', borderRadius: '8px',
                    background: c.iconBg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={14} color={c.iconColor} />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'white', fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>{c.label}</div>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>{c.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 40px',
        position: 'relative',
        background: 'var(--white)',
        overflow: 'hidden',
      }}>
        {/* Subtle dot grid */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'radial-gradient(circle, rgba(59,127,245,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }} />


        {/* Card */}
        <div style={{
          width: '100%', maxWidth: '420px',
          position: 'relative', zIndex: 1,
          opacity: cardLeaving ? 0 : 1,
          transform: cardLeaving ? 'translateY(-16px) scale(0.97)' : 'translateY(0) scale(1)',
          transition: cardLeaving ? 'opacity 0.4s ease, transform 0.4s ease' : 'none',
          animation: !cardLeaving ? 'fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.2s both' : 'none',
        }}>

          {success ? (
            /* ── SUCCESS ── */
            <div style={{
              background: 'white',
              borderRadius: '20px',
              border: '1px solid var(--gray200)',
              boxShadow: '0 16px 64px rgba(0,0,0,0.08)',
              padding: '48px 36px',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: '16px', textAlign: 'center',
              animation: 'successPop 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
            }}>
              <div style={{
                width: '68px', height: '68px', borderRadius: '50%',
                background: '#E3FAF1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckCircle size={32} color="var(--green)" />
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--black)', marginBottom: '6px' }}>Welcome back!</p>
                <p style={{ fontSize: '14px', color: 'var(--gray600)' }}>Redirecting to your dashboard…</p>
              </div>
              <div style={{ width: '100%', height: '3px', background: 'var(--gray100)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--green), var(--blue))',
                  borderRadius: '2px',
                  animation: 'progressFill 0.9s ease-out both',
                }} />
              </div>
            </div>
          ) : (
            /* ── FORM ── */
            <div style={{
              background: 'white',
              borderRadius: '20px',
              border: '1px solid var(--gray200)',
              boxShadow: '0 16px 64px rgba(0,0,0,0.08)',
              padding: '40px 36px',
            }}>
              {/* Eyebrow */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                marginBottom: '10px',
                animation: 'fadeUp 0.4s ease-out 0.3s both',
              }}>
                <div style={{ height: '1px', width: '28px', background: 'var(--gray200)' }} />
                <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--gray400)', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>
                  Sign In
                </span>
              </div>

              {/* Heading */}
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '28px', fontWeight: 800,
                color: 'var(--black)', letterSpacing: '-0.025em',
                lineHeight: 1.1,
                animation: 'fadeUp 0.4s ease-out 0.35s both',
              }}>
                Welcome back.
              </h1>
              <p style={{
                fontSize: '14px', color: 'var(--gray600)',
                marginTop: '6px', lineHeight: 1.6,
                animation: 'fadeUp 0.4s ease-out 0.4s both',
              }}>
                Sign in to manage your construction projects.
              </p>

              {/* Amber accent bar */}
              <div style={{
                width: '48px', height: '4px', borderRadius: '2px',
                background: 'var(--amber)',
                margin: '16px 0 24px',
                animation: 'lineGrow 0.6s ease-out 0.55s both',
              }} />

              {/* Demo chip */}
              <div style={{
                background: 'var(--white)',
                border: '1px solid var(--gray200)',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'flex', alignItems: 'center', gap: '10px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                marginBottom: '20px',
                animation: 'fadeUp 0.4s ease-out 0.45s both',
              }}>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '9px',
                  background: '#FEF3C7',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, position: 'relative',
                }}>
                  <Wallet size={15} color="var(--amber)" />
                  {/* Ping dot */}
                  <div style={{ position: 'absolute', top: '-2px', right: '-2px' }}>
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: '50%',
                      background: 'var(--amber)',
                      animation: 'amberPing 1.6s ease-out infinite',
                    }} />
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--amber)' }} />
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '2px' }}>
                    Demo Account
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--gray600)' }}>
                    admin@budget.com · password123
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fillDemo}
                  style={{
                    padding: '7px 16px', borderRadius: '8px', border: 'none',
                    background: 'var(--black)', color: 'white',
                    fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600,
                    cursor: 'pointer', whiteSpace: 'nowrap',
                    transition: 'transform 0.15s, background 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#222'; e.currentTarget.style.transform = 'scale(1.04)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--black)'; e.currentTarget.style.transform = 'scale(1)'; }}
                  onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
                  onMouseUp={e => e.currentTarget.style.transform = 'scale(1.04)'}
                >
                  Use Demo
                </button>
              </div>

              {/* Error */}
              {error && (
                <div style={{
                  background: '#FEE2E2',
                  border: '1px solid rgba(239,68,68,0.2)',
                  borderRadius: '10px', padding: '11px 14px',
                  display: 'flex', alignItems: 'center', gap: '8px',
                  marginBottom: '16px',
                  animation: shake ? 'shake 0.5s ease both' : 'fadeUp 0.3s ease both',
                }}>
                  <AlertCircle size={15} color="#EF4444" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', color: '#EF4444', fontFamily: 'var(--font-body)' }}>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ animation: 'fadeUp 0.4s ease-out 0.5s both' }}>
                  <label style={{
                    fontSize: '12px', fontWeight: 600, color: 'var(--black)',
                    display: 'block', marginBottom: '7px',
                    fontFamily: 'var(--font-body)', letterSpacing: '0.01em',
                  }}>
                    Email Address
                  </label>
                  <AnimatedInput
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="admin@budget.com"
                    icon={Mail}
                  />
                </div>

                <div style={{ animation: 'fadeUp 0.4s ease-out 0.55s both' }}>
                  <label style={{
                    fontSize: '12px', fontWeight: 600, color: 'var(--black)',
                    display: 'block', marginBottom: '7px',
                    fontFamily: 'var(--font-body)', letterSpacing: '0.01em',
                  }}>
                    Password
                  </label>
                  <AnimatedInput
                    type="password"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    icon={Lock}
                    showToggle
                    showPassword={showPassword}
                    onToggle={() => setShowPassword(p => !p)}
                  />
                </div>

                <div style={{ animation: 'fadeUp 0.4s ease-out 0.6s both', marginTop: '4px' }}>
                  <SubmitButton isLoading={isLoading} />
                </div>
              </form>
            </div>
          )}

          {/* Back link */}
          {!success && (
            <div style={{
              textAlign: 'center', marginTop: '16px',
              animation: 'fadeUp 0.4s ease-out 0.7s both',
            }}>
              <button
                type="button"
                onClick={() => navigate('/')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--blue)', fontWeight: 600, fontSize: '13px',
                  fontFamily: 'var(--font-body)',
                  padding: '6px 10px', borderRadius: '7px',
                  transition: 'background 0.15s, transform 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#EBF2FF'; e.currentTarget.style.transform = 'translateX(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateX(0)'; }}
              >
                ← Back to home
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}