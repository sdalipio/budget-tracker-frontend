// src/components/layout/AppLayout.jsx
import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HardHat, LayoutDashboard, Users, Wallet,
  BarChart3, Settings, LogOut, Menu, X,
  ChevronRight, Bell,
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/app/workers', icon: Users, label: 'Workers' },
  { path: '/app/expenses', icon: Wallet, label: 'Expenses' },
  { path: '/app/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/app/settings', icon: Settings, label: 'Settings' },
];

export default function AppLayout() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const SidebarContent = () => (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid #F3F4F6',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <HardHat size={17} color="white" />
          </div>
          <div>
            <p style={{ fontSize: '14px', fontWeight: 800, color: '#1A2A4F', margin: 0, lineHeight: 1.2 }}>
              BudgetTracker
            </p>
            <p style={{ fontSize: '10px', color: '#6B7280', margin: 0 }}>
              {currentUser?.businessName || 'Construction'}
            </p>
          </div>
        </div>
        {/* Close button on mobile */}
        <button
          onClick={() => setSidebarOpen(false)}
          style={{
            display: 'none',
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '4px',
          }}
          className="sidebar-close"
        >
          <X size={18} color="#6B7280" />
        </button>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        <p style={{ fontSize: '10px', fontWeight: 700, color: '#9CA3AF', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '4px 10px 8px', margin: 0 }}>
          Main Menu
        </p>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              style={{
                width: '100%', textAlign: 'left',
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 10px',
                borderRadius: '10px',
                border: 'none',
                background: active ? '#EBF2FF' : 'transparent',
                color: active ? '#4F8EF7' : '#4B5563',
                fontSize: '13.5px', fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                marginBottom: '2px',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F9FAFB'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <Icon size={17} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {active && <ChevronRight size={14} />}
            </button>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid #F3F4F6' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px', borderRadius: '10px',
          background: '#F9FAFB', marginBottom: '8px',
        }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'white' }}>
              {currentUser?.name?.charAt(0) || 'M'}
            </span>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A2A4F', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser?.name || 'Manager'}
            </p>
            <p style={{ fontSize: '11px', color: '#6B7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser?.email}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '9px 10px', borderRadius: '10px',
            border: 'none', background: 'transparent',
            color: '#EF4444', fontSize: '13px', fontWeight: 600,
            cursor: 'pointer',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#FEE2E2'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div style={{
      display: 'flex', height: '100vh',
      background: '#F8FAFF',
      fontFamily: 'Inter, system-ui, sans-serif',
      overflow: 'hidden',
    }}>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            background: 'rgba(0,0,0,0.4)',
            display: 'none',
          }}
          className="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: '220px', flexShrink: 0,
        background: 'white',
        borderRight: '1px solid #E8EAF0',
        display: 'flex', flexDirection: 'column',
        height: '100vh', overflow: 'hidden',
        zIndex: 50,
      }}
        className="sidebar-desktop"
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar drawer */}
      <aside style={{
        position: 'fixed', left: sidebarOpen ? 0 : '-220px',
        top: 0, bottom: 0, width: '220px',
        background: 'white',
        borderRight: '1px solid #E8EAF0',
        zIndex: 50,
        transition: 'left 0.25s ease',
        display: 'none',
      }}
        className="sidebar-mobile"
      >
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

        {/* Top bar */}
        <header style={{
          height: '56px', flexShrink: 0,
          background: 'white',
          borderBottom: '1px solid #E8EAF0',
          display: 'flex', alignItems: 'center',
          padding: '0 20px', gap: '12px',
        }}>
          {/* Hamburger — mobile only */}
          <button
            onClick={() => setSidebarOpen(true)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '4px', display: 'none',
            }}
            className="hamburger"
          >
            <Menu size={20} color="#4B5563" />
          </button>

          <div style={{ flex: 1 }} />

          {/* Right side */}
          <button style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: '#F3F4F6', border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}>
            <Bell size={15} color="#6B7280" />
          </button>

          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
          }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'white' }}>
              {currentUser?.name?.charAt(0) || 'M'}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px', width: '100%', boxSizing: 'border-box' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .sidebar-mobile { display: flex !important; flex-direction: column; }
          .mobile-overlay { display: block !important; }
          .hamburger { display: flex !important; }
          .sidebar-close { display: flex !important; }
        }
      `}</style>
    </div>
  );
}