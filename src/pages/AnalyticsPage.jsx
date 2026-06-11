// src/pages/AnalyticsPage.jsx
import { useState, useEffect } from 'react';
import { TrendingUp, Wallet, HardHat, Users } from 'lucide-react';
import {
  getExpenses, getProjects, getWorkers, getPayroll,
} from '../services/apiService';
import { formatCurrency, formatCurrencyCompact, getStatusColor } from '../utils/formatters';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from 'recharts';

const COLORS = ['#4F8EF7', '#22C989', '#F59E0B', '#7C5CFC', '#EF4444', '#06B6D4'];

function SummaryCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <div style={{ background: 'white', border: '1px solid #E8EAF0', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '13px', background: bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: '22px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 2px 0', lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#4B5563', margin: '0 0 2px 0' }}>{label}</p>
        {sub && <p style={{ fontSize: '11px', color: '#9CA3AF', margin: 0 }}>{sub}</p>}
      </div>
    </div>
  );
}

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

      // Per-project totals
      const projectTotals = {};
      expenses.forEach(e => { projectTotals[e.projectId] = (projectTotals[e.projectId] || 0) + Number(e.amount); });
      payroll.forEach(p => { projectTotals[p.projectId] = (projectTotals[p.projectId] || 0) + Number(p.totalPay || 0); });
      const projData = projects.map(p => ({
        name: p.name.length > 20 ? p.name.slice(0, 20) + '…' : p.name,
        total: projectTotals[p.id] || 0,
        status: p.status,
      })).sort((a, b) => b.total - a.total);
      setProjectData(projData);

      // Category breakdown
      const catMap = {};
      expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + Number(e.amount); });
      const payrollTotal = payroll.reduce((sum, p) => sum + Number(p.totalPay || 0), 0);
      if (payrollTotal > 0) catMap['Labor (Payroll)'] = payrollTotal;
      setCategoryData(Object.entries(catMap).map(([name, value], i) => ({ name, value, color: COLORS[i % COLORS.length] })));

      // Monthly trend
      const monthMap = {};
      [
        ...expenses.map(e => ({ date: e.date, amount: Number(e.amount) })),
        ...payroll.map(p => ({ date: p.date, amount: Number(p.totalPay || 0) })),
      ].forEach(item => {
        if (!item.date) return;
        const key = item.date.slice(0, 7);
        monthMap[key] = (monthMap[key] || 0) + item.amount;
      });
      const sorted = Object.entries(monthMap).sort((a, b) => a[0].localeCompare(b[0]));
      setMonthlyData(sorted.map(([key, total]) => ({
        month: new Date(key + '-01').toLocaleDateString('en-PH', { month: 'short', year: '2-digit' }),
        total,
      })));

      // Top workers by earnings (use captured totalPay from payroll entries)
      const workerEarnings = workers.map(w => {
        const entries = payroll.filter(p => p.workerId === w.id);
        const total = entries.reduce((sum, p) => sum + Number(p.totalPay || 0), 0);
        const days = entries.reduce((sum, p) => sum + p.daysWorked, 0);
        return { name: w.name, role: w.role, total, days };
      }).sort((a, b) => b.total - a.total).slice(0, 5);
      setTopWorkers(workerEarnings);

      // Summary
      const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
      const totalSpent = totalExpenses + payrollTotal;
      setSummary({
        totalSpent,
        totalProjects: projects.length,
        totalWorkers: workers.length,
        avgPerProject: projects.length > 0 ? totalSpent / projects.length : 0,
      });
    };
    run();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'white', border: '1px solid #E8EAF0', borderRadius: '8px', padding: '10px 14px', fontSize: '12px' }}>
          <p style={{ fontWeight: 600, color: '#1A2A4F', margin: '0 0 4px 0' }}>{label}</p>
          <p style={{ color: '#4F8EF7', margin: 0 }}>{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1100px' }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 4px 0' }}>Analytics</h1>
        <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>Financial overview across all projects</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <SummaryCard icon={Wallet} label="Total Spent" value={formatCurrencyCompact(summary.totalSpent)} sub="All time" color="#4F8EF7" bg="#EBF2FF" />
        <SummaryCard icon={HardHat} label="Projects" value={summary.totalProjects} sub="Total projects" color="#22C989" bg="#E3FAF1" />
        <SummaryCard icon={Users} label="Workers" value={summary.totalWorkers} sub="Registered" color="#F59E0B" bg="#FEF3C7" />
        <SummaryCard icon={TrendingUp} label="Avg per Project" value={formatCurrencyCompact(summary.avgPerProject)} sub="Average spend" color="#7C5CFC" bg="#EEE9FF" />
      </div>

      {/* Monthly trend */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E8EAF0' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: '0 0 20px 0' }}>Monthly Spending Trend</h3>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="total" stroke="#4F8EF7" strokeWidth={2.5} dot={{ fill: '#4F8EF7', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#9CA3AF', fontSize: '13px' }}>No data available</p>
          </div>
        )}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

        {/* Per-project bar */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E8EAF0' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: '0 0 20px 0' }}>Spending per Project</h3>
          {projectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={projectData} layout="vertical" barSize={20}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v / 1000).toFixed(0)}K`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#4B5563' }} axisLine={false} tickLine={false} width={100} />
                <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid #E8EAF0', fontSize: '12px' }} />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {projectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: '#9CA3AF', fontSize: '13px' }}>No data available</p>
            </div>
          )}
        </div>

        {/* Category donut */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E8EAF0' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: '0 0 20px 0' }}>By Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="45%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid #E8EAF0', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ fontSize: '11px', color: '#4B5563' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: '#9CA3AF', fontSize: '13px' }}>No data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Top workers */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E8EAF0' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Top Workers by Earnings</h3>
        </div>
        {topWorkers.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>No payroll data yet</p>
          </div>
        ) : (
          topWorkers.map((worker, i) => {
            const maxEarnings = topWorkers[0]?.total || 1;
            const pct = (worker.total / maxEarnings) * 100;
            return (
              <div key={worker.name} style={{
                padding: '14px 20px',
                borderBottom: i < topWorkers.length - 1 ? '1px solid #F3F4F6' : 'none',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: `${COLORS[i % COLORS.length]}18`,
                      border: `1px solid ${COLORS[i % COLORS.length]}33`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: COLORS[i % COLORS.length] }}>{i + 1}</span>
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>{worker.name}</p>
                      <p style={{ fontSize: '11px', color: '#6B7280', margin: 0 }}>{worker.role} · {worker.days} days</p>
                    </div>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#1A2A4F' }}>{formatCurrency(worker.total)}</span>
                </div>
                <div style={{ height: '4px', background: '#F3F4F6', borderRadius: '2px' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: COLORS[i % COLORS.length], borderRadius: '2px', transition: 'width 0.8s ease' }} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Category breakdown table */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E8EAF0' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Expense Breakdown</h3>
        </div>
        {categoryData.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>No expenses recorded</p>
          </div>
        ) : (
          categoryData.sort((a, b) => b.value - a.value).map((cat, i) => {
            const total = categoryData.reduce((s, c) => s + c.value, 0);
            const pct = Math.round((cat.value / total) * 100);
            return (
              <div key={cat.name} style={{
                padding: '13px 20px',
                borderBottom: i < categoryData.length - 1 ? '1px solid #F3F4F6' : 'none',
                display: 'flex', alignItems: 'center', gap: '14px',
              }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#1A2A4F', flex: 1 }}>{cat.name}</span>
                <div style={{ flex: 2, height: '6px', background: '#F3F4F6', borderRadius: '3px' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: cat.color, borderRadius: '3px' }} />
                </div>
                <span style={{ fontSize: '12px', color: '#6B7280', minWidth: '36px', textAlign: 'right' }}>{pct}%</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#1A2A4F', minWidth: '100px', textAlign: 'right' }}>{formatCurrency(cat.value)}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}