// src/components/layout/AppLayout.jsx
import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HardHat, LayoutDashboard, Users, Wallet,
  BarChart3, Settings, LogOut, Menu, X, Bell,
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard',  sub: 'Overview' },
  { path: '/app/workers',   icon: Users,           label: 'Workers',    sub: 'Team & payroll' },
  { path: '/app/expenses',  icon: Wallet,          label: 'Expenses',   sub: 'All spending' },
  { path: '/app/analytics', icon: BarChart3,       label: 'Analytics',  sub: 'Trends & reports' },
  { path: '/app/settings',  icon: Settings,        label: 'Settings',   sub: 'Profile & prefs' },
];

export default function AppLayout() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Logo */}
      <div style={{
        padding: '22px 20px 18px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #F59E0B, #D97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            boxShadow: '0 4px 12px rgba(245,158,11,0.4)',
          }}>
            <HardHat size={17} color="white" />
          </div>
          <div>
            <p style={{ fontSize: '14px', fontWeight: 800, color: '#F1F5F9', margin: 0, lineHeight: 1.2 }}>
              BudgetTracker
            </p>
            <p style={{ fontSize: '10px', color: '#64748B', margin: 0 }}>
              {currentUser?.businessName || 'Construction'}
            </p>
          </div>
        </div>
        <button onClick={() => setSidebarOpen(false)}
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
          className="sidebar-close">
          <X size={18} color="#64748B" />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 10px', overflowY: 'auto' }}>
        <p style={{
          fontSize: '9px', fontWeight: 700, color: '#475569',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          padding: '0 10px 10px', margin: 0,
        }}>Navigation</p>

        {NAV_ITEMS.map((item, i) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              style={{
                width: '100%', textAlign: 'left',
                display: 'flex', alignItems: 'center', gap: '11px',
                padding: '10px 10px',
                borderRadius: '10px', border: 'none',
                background: active ? 'rgba(245,158,11,0.12)' : 'transparent',
                borderLeft: active ? '3px solid #F59E0B' : '3px solid transparent',
                color: active ? '#F59E0B' : '#94A3B8',
                fontSize: '13.5px', fontWeight: active ? 700 : 400,
                cursor: 'pointer', marginBottom: '2px',
                transition: 'all 0.15s ease',
                animation: `slideInLeft 0.25s ease-out ${i * 0.05}s both`,
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#E2E8F0'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; } }}
            >
              <Icon size={17} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ lineHeight: 1.2 }}>{item.label}</div>
                <div style={{ fontSize: '10px', color: active ? 'rgba(245,158,11,0.7)' : '#475569', fontWeight: 400, marginTop: '1px' }}>
                  {item.sub}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px', borderRadius: '10px',
          background: 'rgba(255,255,255,0.04)', marginBottom: '6px',
        }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #F59E0B, #D97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: 'white' }}>
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: '12px', fontWeight: 600, color: '#E2E8F0', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser?.name || 'Manager'}
            </p>
            <p style={{ fontSize: '10px', color: '#64748B', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser?.email}
            </p>
          </div>
        </div>

        <button onClick={handleLogout} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
          padding: '9px 10px', borderRadius: '10px',
          border: 'none', background: 'transparent',
          color: '#64748B', fontSize: '12.5px', fontWeight: 500,
          cursor: 'pointer', transition: 'all 0.15s ease',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#EF4444'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div style={{
      display: 'flex', height: '100vh',
      background: 'var(--bg-app)',
      fontFamily: 'Inter, system-ui, sans-serif',
      overflow: 'hidden',
    }}>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{
          position: 'fixed', inset: 0, zIndex: 40,
          background: 'rgba(0,0,0,0.5)', display: 'none',
          backdropFilter: 'blur(2px)',
        }} className="mobile-overlay" />
      )}

      {/* Desktop sidebar */}
      <aside style={{
        width: '228px', flexShrink: 0,
        background: 'var(--sidebar-bg)',
        display: 'flex', flexDirection: 'column',
        height: '100vh', overflow: 'hidden', zIndex: 50,
      }} className="sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <aside style={{
        position: 'fixed', left: sidebarOpen ? 0 : '-228px',
        top: 0, bottom: 0, width: '228px',
        background: 'var(--sidebar-bg)',
        zIndex: 50, transition: 'left 0.25s ease',
        display: 'none',
      }} className="sidebar-mobile">
        <SidebarContent />
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

        {/* Top bar */}
        <header style={{
          height: '56px', flexShrink: 0,
          background: 'white',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center',
          padding: '0 24px', gap: '12px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          <button onClick={() => setSidebarOpen(true)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '4px', display: 'none',
          }} className="hamburger">
            <Menu size={20} color="#475569" />
          </button>

          <div style={{ flex: 1 }} />

          <button style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: '#F1F5F9', border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'background 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#E2E8F0'}
            onMouseLeave={e => e.currentTarget.style.background = '#F1F5F9'}
          >
            <Bell size={15} color="#64748B" />
          </button>

          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #F59E0B, #D97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
            boxShadow: '0 2px 8px rgba(245,158,11,0.3)',
          }}>
            <span style={{ fontSize: '13px', fontWeight: 800, color: 'white' }}>
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px', width: '100%', boxSizing: 'border-box' }}>
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .sidebar-mobile  { display: flex !important; flex-direction: column; }
          .mobile-overlay  { display: block !important; }
          .hamburger       { display: flex !important; }
          .sidebar-close   { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
