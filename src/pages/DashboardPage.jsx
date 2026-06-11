// src/pages/DashboardPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HardHat, Users, Wallet, TrendingUp,
  Plus, ArrowRight, Calendar, MapPin,
  ChevronRight, X, AlertCircle, CheckCircle2
} from 'lucide-react';
import {
  getProjects, getExpenses, getPayroll, getWorkers, addProject,
} from '../services/apiService';
import {
  formatCurrency, formatCurrencyCompact, formatDate,
  getStatusColor, getStatusLabel
} from '../utils/formatters';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

// ─── Skeleton ────────────────────────────────────────────────
function SkeletonCard({ height = 88 }) {
  return <div className="skeleton" style={{ height, borderRadius: '16px' }} />;
}

// ─── Add Project Modal ───────────────────────────────────────
function AddProjectModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '', location: '', startDate: '', endDate: '', description: '', status: 'active', budget: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.location || !form.startDate) {
      setError('Name, location, and start date are required.');
      return;
    }
    onAdd({
      ...form,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      budget: form.budget ? parseFloat(form.budget) : null,
    });
    onClose();
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: '8px',
    border: '1.5px solid var(--border)', fontSize: '13.5px',
    color: 'var(--text-dark)', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.15s',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    }} onClick={onClose}>
      <div style={{
        background: 'white', borderRadius: '20px', padding: '28px',
        maxWidth: '480px', width: '100%',
        boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
        animation: 'scaleIn 0.2s ease-out both',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>New Project</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} color="#94A3B8" />
          </button>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={14} color="#EF4444" />
            <span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { label: 'Project Name *', key: 'name', placeholder: 'e.g. San Nicolas Residential' },
            { label: 'Location *', key: 'location', placeholder: 'e.g. Cebu City' },
            { label: 'Description', key: 'description', placeholder: 'Brief description...' },
          ].map(field => (
            <div key={field.key}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>{field.label}</label>
              <input value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                placeholder={field.placeholder} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
          ))}

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Budget (optional)</label>
            <input type="number" min="0" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })}
              placeholder="e.g. 500000" style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[{ label: 'Start Date *', key: 'startDate' }, { label: 'End Date', key: 'endDate' }].map(field => (
              <div key={field.key}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>{field.label}</label>
                <input type="date" value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, bg, delay = 0 }) {
  return (
    <div style={{
      background: 'white', border: '1px solid var(--border)',
      borderRadius: '16px', padding: '20px',
      display: 'flex', alignItems: 'center', gap: '14px',
      animation: `fadeUp 0.35s ease-out ${delay}s both`,
      transition: 'box-shadow 0.2s ease, transform 0.2s ease',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ width: '48px', height: '48px', borderRadius: '13px', background: bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: '28px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 2px 0', lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-mid)', margin: '0 0 2px 0' }}>{label}</p>
        {sub && <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{sub}</p>}
      </div>
    </div>
  );
}

// ─── Getting Started Card ────────────────────────────────────
function GettingStarted({ workerCount, onNewProject, navigate }) {
  const steps = [
    { done: workerCount > 0, label: 'Add your workers', hint: 'Needed before logging payroll', action: () => navigate('/app/workers'), actionLabel: 'Add Workers' },
    { done: false, label: 'Create a project', hint: 'Start tracking expenses and payroll', action: onNewProject, actionLabel: 'New Project' },
    { done: false, label: 'Log your first expense', hint: 'Materials, equipment, and more', action: null, actionLabel: null },
  ];

  return (
    <div style={{
      background: 'white', border: '1px solid var(--border)', borderRadius: '16px',
      padding: '28px', animation: 'fadeUp 0.4s ease-out both',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <HardHat size={20} color="#F59E0B" />
        </div>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>Welcome to BudgetTracker</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Follow these steps to get started</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {steps.map((step, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '14px',
            padding: '14px 16px', borderRadius: '12px',
            background: step.done ? '#F0FDF4' : '#FAFAF8',
            border: `1px solid ${step.done ? 'rgba(34,201,137,0.2)' : 'var(--border)'}`,
          }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
              background: step.done ? '#22C989' : 'var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {step.done
                ? <CheckCircle2 size={16} color="white" />
                : <span style={{ fontSize: '12px', fontWeight: 700, color: 'white' }}>{i + 1}</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: step.done ? '#22C989' : 'var(--text-dark)', margin: '0 0 2px 0', textDecoration: step.done ? 'line-through' : 'none' }}>{step.label}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{step.hint}</p>
            </div>
            {step.action && !step.done && (
              <button onClick={step.action} style={{
                padding: '7px 14px', borderRadius: '8px', border: 'none',
                background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                color: 'white', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(245,158,11,0.25)',
              }}>
                {step.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Dashboard ──────────────────────────────────────────
export default function DashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalProjects: 0, activeProjects: 0, totalWorkers: 0, totalSpent: 0 });
  const [projects, setProjects] = useState([]);
  const [workerCount, setWorkerCount] = useState(0);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [showAddProject, setShowAddProject] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allProjects, allExpenses, payroll, workers] = await Promise.all([
        getProjects(), getExpenses(), getPayroll(), getWorkers(),
      ]);

      const projectTotals = {};
      allExpenses.forEach(e => { projectTotals[e.projectId] = (projectTotals[e.projectId] || 0) + Number(e.amount); });
      payroll.forEach(p => { projectTotals[p.projectId] = (projectTotals[p.projectId] || 0) + Number(p.totalPay || 0); });
      setProjects(allProjects.map(p => ({ ...p, totalSpent: projectTotals[p.id] || 0 })));
      setWorkerCount(workers.length);

      const totalExpenses = allExpenses.reduce((s, e) => s + Number(e.amount), 0);
      const totalPayroll = payroll.reduce((s, p) => s + Number(p.totalPay || 0), 0);
      setStats({
        totalProjects: allProjects.length,
        activeProjects: allProjects.filter(p => p.status === 'active').length,
        totalWorkers: workers.length,
        totalSpent: totalExpenses + totalPayroll,
      });

      setRecentExpenses([...allExpenses].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5));

      const catMap = {};
      allExpenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + Number(e.amount); });
      const laborTotal = payroll.reduce((sum, p) => sum + Number(p.totalPay || 0), 0);
      if (laborTotal > 0) catMap['Labor (Payroll)'] = (catMap['Labor (Payroll)'] || 0) + laborTotal;
      const CAT_COLORS = { Materials: '#4F8EF7', Equipment: '#F59E0B', Miscellaneous: '#7C5CFC', 'Labor (Payroll)': '#22C989', Labor: '#22C989' };
      setCategoryData(Object.entries(catMap).map(([name, value]) => ({ name, value, color: CAT_COLORS[name] || '#6B7280' })));

      const monthMap = {};
      [...allExpenses.map(e => ({ date: e.date, amount: Number(e.amount) })), ...payroll.map(p => ({ date: p.date, amount: Number(p.totalPay || 0) }))].forEach(item => {
        if (!item.date) return;
        const key = item.date.slice(0, 7);
        monthMap[key] = (monthMap[key] || 0) + item.amount;
      });
      const sorted = Object.entries(monthMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
      setMonthlyData(sorted.map(([key, total]) => ({ month: new Date(key + '-01').toLocaleDateString('en-PH', { month: 'short' }), total })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleAddProject = async (data) => { await addProject(data); loadData(); };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {[0, 1, 2, 3].map(i => <SkeletonCard key={i} height={92} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '20px' }}>
          <SkeletonCard height={220} />
          <SkeletonCard height={220} />
        </div>
        <SkeletonCard height={300} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px', width: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', animation: 'fadeUp 0.3s ease-out both' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>Dashboard</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Overview of all your construction projects</p>
        </div>
        <button onClick={() => setShowAddProject(true)} style={{
          display: 'flex', alignItems: 'center', gap: '7px',
          padding: '10px 18px', borderRadius: '10px', border: 'none',
          background: 'linear-gradient(135deg, #F59E0B, #D97706)',
          color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(245,158,11,0.35)',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(245,158,11,0.4)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(245,158,11,0.35)'; }}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
          onMouseUp={e => e.currentTarget.style.transform = 'translateY(-1px)'}
        >
          <Plus size={15} /> New Project
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <StatCard icon={Wallet}     label="Total Spent"     value={formatCurrencyCompact(stats.totalSpent)} sub="All projects"         color="#F59E0B" bg="#FEF3C7" delay={0}    />
        <StatCard icon={HardHat}    label="Total Projects"  value={stats.totalProjects}                     sub={`${stats.activeProjects} active`} color="#4F8EF7" bg="#EBF2FF" delay={0.05} />
        <StatCard icon={Users}      label="Total Workers"   value={stats.totalWorkers}                      sub="Registered"          color="#22C989" bg="#E3FAF1" delay={0.1}  />
        <StatCard icon={TrendingUp} label="Active Projects" value={stats.activeProjects}                    sub="Currently running"   color="#7C5CFC" bg="#EEE9FF" delay={0.15} />
      </div>

      {/* Getting started — only when no projects */}
      {projects.length === 0 && (
        <GettingStarted workerCount={workerCount} onNewProject={() => setShowAddProject(true)} navigate={navigate} />
      )}

      {/* Charts row — asymmetric bento */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '20px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)', animation: 'fadeUp 0.35s ease-out 0.1s both' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 16px 0' }}>Monthly Spending</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} barSize={28}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v) => formatCurrency(v)} labelStyle={{ fontWeight: 600 }} contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px' }} />
                <Bar dataKey="total" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No spending data yet</p>
            </div>
          )}
        </div>

        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)', animation: 'fadeUp 0.35s ease-out 0.15s both' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 16px 0' }}>By Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={72} dataKey="value" paddingAngle={3}>
                  {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: '11px', color: 'var(--text-mid)' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No expense data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom row — projects + recent expenses */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '20px' }}>

        {/* Projects list */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeUp 0.35s ease-out 0.2s both' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>All Projects</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{projects.length} total</span>
          </div>

          {projects.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center' }}>
              <HardHat size={28} color="#CBD5E1" style={{ marginBottom: '10px' }} />
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Create your first project above</p>
            </div>
          ) : (
            <div>
              {projects.map((project, i) => {
                const statusStyle = getStatusColor(project.status);
                const totalSpent = project.totalSpent || 0;
                const budget = project.budget ? Number(project.budget) : null;
                const budgetPct = budget ? Math.min((totalSpent / budget) * 100, 100) : null;
                const budgetBarColor = budgetPct !== null
                  ? (budgetPct >= 100 ? '#EF4444' : budgetPct >= 75 ? '#F59E0B' : '#22C989')
                  : null;

                return (
                  <div key={project.id} onClick={() => navigate(`/app/projects/${project.id}`)}
                    style={{
                      padding: '14px 20px',
                      borderBottom: i < projects.length - 1 ? '1px solid #F8F7F4' : 'none',
                      display: 'flex', alignItems: 'center', gap: '14px',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease, transform 0.15s ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#FAFAF8'; e.currentTarget.style.transform = 'translateX(2px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.transform = 'translateX(0)'; }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: '#FEF3C7', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <HardHat size={17} color="#F59E0B" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)' }}>{project.name}</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '99px', background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}` }}>
                          {getStatusLabel(project.status)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}><MapPin size={11} />{project.location}</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}><Calendar size={11} />{formatDate(project.startDate)}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-dark)', margin: '0 0 2px 0' }}>{formatCurrency(totalSpent)}</p>
                      {budget !== null ? (
                        <>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 5px 0' }}>of {formatCurrencyCompact(budget)}</p>
                          <div style={{ width: '80px', height: '4px', borderRadius: '2px', background: '#F1F5F9', marginLeft: 'auto' }}>
                            <div style={{ width: `${budgetPct}%`, height: '100%', borderRadius: '2px', background: budgetBarColor, transition: 'width 0.6s ease' }} />
                          </div>
                        </>
                      ) : (
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>total spent</p>
                      )}
                    </div>
                    <ChevronRight size={15} color="#CBD5E1" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent expenses */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeUp 0.35s ease-out 0.25s both' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Recent Expenses</h3>
            <button onClick={() => navigate('/app/expenses')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#F59E0B', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all <ArrowRight size={12} />
            </button>
          </div>
          {recentExpenses.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center' }}>
              <Wallet size={24} color="#CBD5E1" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>No expenses logged yet</p>
            </div>
          ) : (
            recentExpenses.map((expense, i) => {
              const project = projects.find(p => p.id === expense.projectId);
              return (
                <div key={expense.id} style={{
                  padding: '12px 20px',
                  borderBottom: i < recentExpenses.length - 1 ? '1px solid #F8F7F4' : 'none',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}
                >
                  <div style={{ width: '34px', height: '34px', borderRadius: '9px', flexShrink: 0, background: '#F8F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Wallet size={14} color="#94A3B8" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark)', margin: '0 0 2px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {expense.note || expense.category}
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                      {expense.category} · {project?.name || '—'} · {formatDate(expense.date)}
                    </p>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#EF4444', flexShrink: 0 }}>
                    -{formatCurrency(expense.amount)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {showAddProject && (
        <AddProjectModal onClose={() => setShowAddProject(false)} onAdd={handleAddProject} />
      )}
    </div>
  );
}
