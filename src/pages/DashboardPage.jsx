// src/pages/DashboardPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HardHat, Users, Wallet, TrendingUp,
  Plus, ArrowRight, Calendar, MapPin,
  ChevronRight, X, AlertCircle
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

// ─── Add Project Modal ───────────────────────────────────────
function AddProjectModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '', location: '', startDate: '', endDate: '', description: '', status: 'active',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.location || !form.startDate) {
      setError('Name, location, and start date are required.');
      return;
    }
    onAdd(form);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }} onClick={onClose}>
      <div style={{
        background: 'white', borderRadius: '20px',
        padding: '28px', maxWidth: '480px', width: '100%',
        boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1A2A4F', margin: 0 }}>New Project</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} color="#6B7280" />
          </button>
        </div>

        {error && (
          <div style={{
            background: '#FEE2E2', border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '10px', padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px',
          }}>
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
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>
                {field.label}
              </label>
              <input
                value={form[field.key]}
                onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                placeholder={field.placeholder}
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: '8px',
                  border: '1.5px solid #E8EAF0', fontSize: '13.5px',
                  color: '#1A2A4F', outline: 'none', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#4F8EF7'}
                onBlur={e => e.target.style.borderColor = '#E8EAF0'}
              />
            </div>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { label: 'Start Date *', key: 'startDate' },
              { label: 'End Date', key: 'endDate' },
            ].map(field => (
              <div key={field.key}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>
                  {field.label}
                </label>
                <input
                  type="date"
                  value={form[field.key]}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '8px',
                    border: '1.5px solid #E8EAF0', fontSize: '13.5px',
                    color: '#1A2A4F', outline: 'none', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = '#4F8EF7'}
                  onBlur={e => e.target.style.borderColor = '#E8EAF0'}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '11px', borderRadius: '10px',
              border: '1.5px solid #E8EAF0', background: 'white',
              color: '#4B5563', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer',
            }}>
              Cancel
            </button>
            <button type="submit" style={{
              flex: 1, padding: '11px', borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
              color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
            }}>
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <div style={{
      background: 'white', border: '1px solid #E8EAF0',
      borderRadius: '16px', padding: '20px',
      display: 'flex', alignItems: 'center', gap: '14px',
    }}>
      <div style={{
        width: '48px', height: '48px', borderRadius: '13px',
        background: bg, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: '24px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 2px 0', lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#4B5563', margin: '0 0 2px 0' }}>{label}</p>
        {sub && <p style={{ fontSize: '11px', color: '#9CA3AF', margin: 0 }}>{sub}</p>}
      </div>
    </div>
  );
}

// ─── Main Dashboard ──────────────────────────────────────────
export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalProjects: 0, activeProjects: 0, totalWorkers: 0, totalSpent: 0 });
  const [projects, setProjects] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [showAddProject, setShowAddProject] = useState(false);

  const loadData = async () => {
    const [allProjects, allExpenses, payroll, workers] = await Promise.all([
      getProjects(), getExpenses(), getPayroll(), getWorkers(),
    ]);

    // Per-project totals
    const projectTotals = {};
    allExpenses.forEach(e => {
      projectTotals[e.projectId] = (projectTotals[e.projectId] || 0) + Number(e.amount);
    });
    payroll.forEach(p => {
      projectTotals[p.projectId] = (projectTotals[p.projectId] || 0) + Number(p.totalPay || 0);
    });
    setProjects(allProjects.map(p => ({ ...p, totalSpent: projectTotals[p.id] || 0 })));

    // Overall stats
    const totalExpenses = allExpenses.reduce((s, e) => s + Number(e.amount), 0);
    const totalPayroll = payroll.reduce((s, p) => s + Number(p.totalPay || 0), 0);
    setStats({
      totalProjects: allProjects.length,
      activeProjects: allProjects.filter(p => p.status === 'active').length,
      totalWorkers: workers.length,
      totalSpent: totalExpenses + totalPayroll,
    });

    // Recent expenses (last 5)
    setRecentExpenses(
      [...allExpenses].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
    );

    // Category breakdown
    const catMap = {};
    allExpenses.forEach(e => {
      catMap[e.category] = (catMap[e.category] || 0) + Number(e.amount);
    });
    const laborTotal = payroll.reduce((sum, p) => sum + Number(p.totalPay || 0), 0);
    if (laborTotal > 0) catMap['Labor (Payroll)'] = (catMap['Labor (Payroll)'] || 0) + laborTotal;
    const CAT_COLORS = { Materials: '#4F8EF7', Equipment: '#F59E0B', Miscellaneous: '#7C5CFC', 'Labor (Payroll)': '#22C989', Labor: '#22C989' };
    setCategoryData(Object.entries(catMap).map(([name, value]) => ({
      name, value, color: CAT_COLORS[name] || '#6B7280',
    })));

    // Monthly spending (last 6 months)
    const monthMap = {};
    [
      ...allExpenses.map(e => ({ date: e.date, amount: Number(e.amount) })),
      ...payroll.map(p => ({ date: p.date, amount: Number(p.totalPay || 0) })),
    ].forEach(item => {
      if (!item.date) return;
      const key = item.date.slice(0, 7);
      monthMap[key] = (monthMap[key] || 0) + item.amount;
    });
    const sorted = Object.entries(monthMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
    setMonthlyData(sorted.map(([key, total]) => ({
      month: new Date(key + '-01').toLocaleDateString('en-PH', { month: 'short' }),
      total,
    })));
  };

  useEffect(() => { loadData(); }, []);

  const handleAddProject = async (data) => {
    await addProject(data);
    loadData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px', width: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 4px 0' }}>Dashboard</h1>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>Overview of all your construction projects</p>
        </div>
        <button
          onClick={() => setShowAddProject(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '10px 18px', borderRadius: '10px',
            border: 'none',
            background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
            color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(79,142,247,0.3)',
          }}
        >
          <Plus size={15} /> New Project
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <StatCard icon={Wallet} label="Total Spent" value={formatCurrencyCompact(stats.totalSpent)} sub="All projects" color="#4F8EF7" bg="#EBF2FF" />
        <StatCard icon={HardHat} label="Total Projects" value={stats.totalProjects} sub={`${stats.activeProjects} active`} color="#22C989" bg="#E3FAF1" />
        <StatCard icon={Users} label="Total Workers" value={stats.totalWorkers} sub="Across all projects" color="#F59E0B" bg="#FEF3C7" />
        <StatCard icon={TrendingUp} label="Active Projects" value={stats.activeProjects} sub="Currently running" color="#7C5CFC" bg="#EEE9FF" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

        {/* Monthly spending */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #E8EAF0' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: '0 0 16px 0' }}>Monthly Spending</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData} barSize={28}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={(v) => formatCurrency(v)} labelStyle={{ fontWeight: 600 }} contentStyle={{ borderRadius: '8px', border: '1px solid #E8EAF0', fontSize: '12px' }} />
              <Bar dataKey="total" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F8EF7" />
                  <stop offset="100%" stopColor="#7C5CFC" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #E8EAF0' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: '0 0 16px 0' }}>Spending by Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid #E8EAF0', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: '11px', color: '#4B5563' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: '#9CA3AF', fontSize: '13px' }}>No expense data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Projects list */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid #E8EAF0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>All Projects</h3>
          <span style={{ fontSize: '12px', color: '#6B7280' }}>{projects.length} total</span>
        </div>

        {projects.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center' }}>
            <HardHat size={32} color="#D1D5DB" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '14px', color: '#6B7280', margin: '0 0 16px 0' }}>No projects yet</p>
            <button
              onClick={() => setShowAddProject(true)}
              style={{
                padding: '9px 20px', borderRadius: '8px', border: 'none',
                background: '#4F8EF7', color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Create your first project
            </button>
          </div>
        ) : (
          <div>
            {projects.map((project, i) => {
              const statusStyle = getStatusColor(project.status);
              const totalSpent = project.totalSpent || 0;
              return (
                <div
                  key={project.id}
                  onClick={() => navigate(`/app/projects/${project.id}`)}
                  style={{
                    padding: '14px 20px',
                    borderBottom: i < projects.length - 1 ? '1px solid #F3F4F6' : 'none',
                    display: 'flex', alignItems: 'center', gap: '14px',
                    cursor: 'pointer', transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}
                >
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '11px',
                    background: '#EBF2FF', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <HardHat size={18} color="#4F8EF7" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F' }}>{project.name}</span>
                      <span style={{
                        fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '99px',
                        background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`,
                      }}>
                        {getStatusLabel(project.status)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <MapPin size={11} /> {project.location}
                      </span>
                      <span style={{ fontSize: '12px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Calendar size={11} /> {formatDate(project.startDate)}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: '15px', fontWeight: 800, color: '#1A2A4F', margin: '0 0 2px 0' }}>
                      {formatCurrency(totalSpent)}
                    </p>
                    <p style={{ fontSize: '11px', color: '#9CA3AF', margin: 0 }}>total spent</p>
                  </div>
                  <ChevronRight size={16} color="#D1D5DB" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent expenses */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid #E8EAF0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Recent Expenses</h3>
          <button onClick={() => navigate('/app/expenses')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '12px', color: '#4F8EF7', fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            View all <ArrowRight size={12} />
          </button>
        </div>
        {recentExpenses.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>No expenses logged yet</p>
          </div>
        ) : (
          recentExpenses.map((expense, i) => {
            const project = projects.find(p => p.id === expense.projectId);
            return (
              <div key={expense.id} style={{
                padding: '12px 20px',
                borderBottom: i < recentExpenses.length - 1 ? '1px solid #F3F4F6' : 'none',
                display: 'flex', alignItems: 'center', gap: '12px',
              }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '9px', flexShrink: 0,
                  background: '#F3F4F6',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Wallet size={15} color="#6B7280" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A2A4F', margin: '0 0 2px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {expense.note || expense.category}
                  </p>
                  <p style={{ fontSize: '11px', color: '#6B7280', margin: 0 }}>
                    {expense.category} · {project?.name || 'Unknown Project'} · {formatDate(expense.date)}
                  </p>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#EF4444', flexShrink: 0 }}>
                  -{formatCurrency(expense.amount)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {showAddProject && (
        <AddProjectModal
          onClose={() => setShowAddProject(false)}
          onAdd={handleAddProject}
        />
      )}
    </div>
  );
}