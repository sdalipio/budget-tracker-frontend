// src/pages/AnalyticsPage.jsx
import { useState, useEffect } from 'react';
import { TrendingUp, Wallet, HardHat, Users } from 'lucide-react';
import {
  getExpenses, getProjects, getWorkers, getPayroll,
} from '../services/apiService';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatters';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from 'recharts';

const COLORS = ['#F59E0B', '#4F8EF7', '#22C989', '#7C5CFC', '#EF4444', '#06B6D4'];

function StatCard({ icon: Icon, label, value, sub, color, bg, delay = 0 }) {
  return (
    <div style={{
      background: 'white', border: '1px solid var(--border)',
      borderRadius: '16px', padding: '20px',
      display: 'flex', alignItems: 'center', gap: '14px',
      animation: `fadeUp 0.35s ease-out ${delay}s both`,
      transition: 'box-shadow 0.2s ease, transform 0.2s ease',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.07)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ width: '48px', height: '48px', borderRadius: '13px', background: bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: '24px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 2px 0', lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-mid)', margin: '0 0 2px 0' }}>{label}</p>
        {sub && <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{sub}</p>}
      </div>
    </div>
  );
}

function ChartCard({ title, children, delay = 0 }) {
  return (
    <div style={{
      background: 'white', borderRadius: '16px', padding: '24px',
      border: '1px solid var(--border)',
      animation: `fadeUp 0.35s ease-out ${delay}s both`,
    }}>
      <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 20px 0' }}>{title}</h3>
      {children}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
        <p style={{ fontWeight: 600, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>{label}</p>
        <p style={{ color: 'var(--primary)', margin: 0, fontWeight: 700 }}>{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [projectData, setProjectData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [topWorkers, setTopWorkers] = useState([]);
  const [summary, setSummary] = useState({ totalSpent: 0, totalProjects: 0, totalWorkers: 0, avgPerProject: 0 });

  useEffect(() => {
    const run = async () => {
      const [projects, expenses, workers, payroll] = await Promise.all([
        getProjects(), getExpenses(), getWorkers(), getPayroll(),
      ]);

      const projectTotals = {};
      expenses.forEach(e => { projectTotals[e.projectId] = (projectTotals[e.projectId] || 0) + Number(e.amount); });
      payroll.forEach(p => { projectTotals[p.projectId] = (projectTotals[p.projectId] || 0) + Number(p.totalPay || 0); });
      setProjectData(projects.map(p => ({
        name: p.name.length > 20 ? p.name.slice(0, 20) + '…' : p.name,
        total: projectTotals[p.id] || 0,
      })).sort((a, b) => b.total - a.total));

      const catMap = {};
      expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + Number(e.amount); });
      const payrollTotal = payroll.reduce((sum, p) => sum + Number(p.totalPay || 0), 0);
      if (payrollTotal > 0) catMap['Labor (Payroll)'] = payrollTotal;
      setCategoryData(Object.entries(catMap).map(([name, value], i) => ({ name, value, color: COLORS[i % COLORS.length] })));

      const monthMap = {};
      [...expenses.map(e => ({ date: e.date, amount: Number(e.amount) })), ...payroll.map(p => ({ date: p.date, amount: Number(p.totalPay || 0) }))].forEach(item => {
        if (!item.date) return;
        const key = item.date.slice(0, 7);
        monthMap[key] = (monthMap[key] || 0) + item.amount;
      });
      setMonthlyData(Object.entries(monthMap).sort((a, b) => a[0].localeCompare(b[0])).map(([key, total]) => ({
        month: new Date(key + '-01').toLocaleDateString('en-PH', { month: 'short', year: '2-digit' }),
        total,
      })));

      const workerEarnings = workers.map(w => {
        const entries = payroll.filter(p => p.workerId === w.id);
        return { name: w.name, role: w.role, total: entries.reduce((s, p) => s + Number(p.totalPay || 0), 0), days: entries.reduce((s, p) => s + p.daysWorked, 0) };
      }).sort((a, b) => b.total - a.total).slice(0, 5);
      setTopWorkers(workerEarnings);

      const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
      const totalSpent = totalExpenses + payrollTotal;
      setSummary({ totalSpent, totalProjects: projects.length, totalWorkers: workers.length, avgPerProject: projects.length > 0 ? totalSpent / projects.length : 0 });
    };
    run();
  }, []);

  const emptyChart = (
    <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No data yet</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1100px', width: '100%' }}>

      {/* Header */}
      <div style={{ animation: 'fadeUp 0.3s ease-out both' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>Analytics</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Financial overview across all projects</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <StatCard icon={Wallet}     label="Total Spent"     value={formatCurrencyCompact(summary.totalSpent)}      sub="All time"        color="var(--primary)" bg="#FEF3C7" delay={0}    />
        <StatCard icon={HardHat}    label="Projects"        value={summary.totalProjects}                           sub="Total projects"  color="#4F8EF7"        bg="#EBF2FF" delay={0.05} />
        <StatCard icon={Users}      label="Workers"         value={summary.totalWorkers}                            sub="Registered"      color="#22C989"        bg="#E3FAF1" delay={0.1}  />
        <StatCard icon={TrendingUp} label="Avg per Project" value={formatCurrencyCompact(summary.avgPerProject)}   sub="Average spend"   color="#7C5CFC"        bg="#EEE9FF" delay={0.15} />
      </div>

      {/* Monthly trend */}
      <ChartCard title="Monthly Spending Trend" delay={0.1}>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="total" stroke="#F59E0B" strokeWidth={2.5} dot={{ fill: '#F59E0B', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : emptyChart}
      </ChartCard>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <ChartCard title="Spending per Project" delay={0.15}>
          {projectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={projectData} layout="vertical" barSize={20}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v / 1000).toFixed(0)}K`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-mid)' }} axisLine={false} tickLine={false} width={100} />
                <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px' }} />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {projectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : emptyChart}
        </ChartCard>

        <ChartCard title="By Category" delay={0.2}>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="45%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ fontSize: '11px', color: 'var(--text-mid)' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : emptyChart}
        </ChartCard>
      </div>

      {/* Top workers */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeUp 0.35s ease-out 0.2s both' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Top Workers by Earnings</h3>
        </div>
        {topWorkers.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>No payroll data yet</p>
          </div>
        ) : topWorkers.map((worker, i) => {
          const maxEarnings = topWorkers[0]?.total || 1;
          const pct = (worker.total / maxEarnings) * 100;
          return (
            <div key={worker.name} style={{ padding: '14px 20px', borderBottom: i < topWorkers.length - 1 ? '1px solid #F8F7F4' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `${COLORS[i % COLORS.length]}18`, border: `1px solid ${COLORS[i % COLORS.length]}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: COLORS[i % COLORS.length] }}>{i + 1}</span>
                  </div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>{worker.name}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{worker.role} · {worker.days} days</p>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-dark)' }}>{formatCurrency(worker.total)}</span>
              </div>
              <div style={{ height: '4px', background: '#F1F5F9', borderRadius: '2px' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: COLORS[i % COLORS.length], borderRadius: '2px', transition: 'width 0.8s ease' }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Category breakdown table */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeUp 0.35s ease-out 0.25s both' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Expense Breakdown</h3>
        </div>
        {categoryData.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>No expenses recorded</p>
          </div>
        ) : categoryData.sort((a, b) => b.value - a.value).map((cat, i) => {
          const total = categoryData.reduce((s, c) => s + c.value, 0);
          const pct = Math.round((cat.value / total) * 100);
          return (
            <div key={cat.name} style={{ padding: '13px 20px', borderBottom: i < categoryData.length - 1 ? '1px solid #F8F7F4' : 'none', display: 'flex', alignItems: 'center', gap: '14px', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
              onMouseLeave={e => e.currentTarget.style.background = 'white'}
            >
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark)', flex: 1 }}>{cat.name}</span>
              <div style={{ flex: 2, height: '6px', background: '#F1F5F9', borderRadius: '3px' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: cat.color, borderRadius: '3px', transition: 'width 0.6s ease' }} />
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', minWidth: '36px', textAlign: 'right' }}>{pct}%</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)', minWidth: '110px', textAlign: 'right' }}>{formatCurrency(cat.value)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
