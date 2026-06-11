// src/pages/ProjectDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  HardHat, ArrowLeft, MapPin, Calendar, ChevronRight,
  Wallet, Users, Plus, X, AlertCircle,
  Trash2, TrendingUp, Download, ChevronDown
} from 'lucide-react';
import { exportProjectPDF, exportProjectCSV } from '../utils/exportReport';
import {
  getProjectById,
  getExpensesByProject, getPayrollByProject,
  getWorkers, getCategories,
  addExpense, deleteExpense,
  addPayrollEntry, deletePayrollEntry,
} from '../services/apiService';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getCategoryColor } from '../utils/formatters';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('expenses');
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [showExport, setShowExport] = useState(false);

  const load = async () => {
    const [p, exps, pay, wrks, cats] = await Promise.all([
      getProjectById(id),
      getExpensesByProject(id),
      getPayrollByProject(id),
      getWorkers(),
      getCategories(),
    ]).catch(() => [null, [], [], [], []]);
    if (!p) { navigate('/app/dashboard'); return; }
    setProject(p);
    setExpenses(exps.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setPayroll(pay.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setWorkers(wrks);
    setCategories(cats);
  };

  useEffect(() => { load(); }, [id]);

  if (!project) return null;

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalPayroll = payroll.reduce((s, p) => s + Number(p.totalPay || 0), 0);
  const totalSpent = totalExpenses + totalPayroll;
  const statusStyle = getStatusColor(project.status);
  const budget = project.budget ? Number(project.budget) : null;
  const remaining = budget !== null ? budget - totalSpent : null;
  const budgetPct = budget ? Math.min((totalSpent / budget) * 100, 100) : null;
  const budgetBarColor = budgetPct !== null
    ? (budgetPct >= 100 ? '#EF4444' : budgetPct >= 75 ? '#F59E0B' : '#22C989')
    : null;

  const handleAddExpense = async (form) => {
    await addExpense({
      projectId: Number(id),
      categoryId: Number(form.categoryId),
      description: form.description || '-',
      quantity: 1,
      unitPrice: Number(form.unitPrice),
      date: form.date,
      note: form.note || null,
    });
    load();
  };

  const handleAddPayroll = async (form) => {
    await addPayrollEntry({ ...form, projectId: id, daysWorked: Number(form.daysWorked) });
    load();
  };

  const TABS = [
    { id: 'expenses', label: 'Expenses', count: expenses.length },
    { id: 'payroll',  label: 'Payroll',  count: payroll.length  },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%' }}>

      {/* Breadcrumb */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', animation: 'fadeUp 0.25s ease-out both' }}>
        <button onClick={() => navigate('/app/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, padding: 0, transition: 'color 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <ArrowLeft size={13} /> Dashboard
        </button>
        <ChevronRight size={12} color="var(--text-muted)" />
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark)' }}>{project.name}</span>
      </nav>

      {/* Project header — amber left-border accent strip */}
      <div style={{
        background: 'white', borderRadius: '16px',
        border: '1px solid var(--border)',
        borderLeft: '4px solid var(--primary)',
        padding: '24px',
        animation: 'fadeUp 0.3s ease-out both',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '13px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <HardHat size={24} color="var(--primary)" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '20px', fontWeight: 900, color: 'var(--text-dark)', margin: 0 }}>{project.name}</h1>
              <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}` }}>
                {getStatusLabel(project.status)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} />{project.location}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} />{formatDate(project.startDate)}{project.endDate ? ` – ${formatDate(project.endDate)}` : ''}</span>
            </div>
            {project.description && <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '8px 0 0 0' }}>{project.description}</p>}
          </div>

          {/* Export dropdown */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <button onClick={() => setShowExport(v => !v)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderRadius: '10px',
              border: '1.5px solid var(--border)', background: 'white',
              color: 'var(--text-dark)', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              transition: 'border-color 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <Download size={14} color="var(--primary)" /> Export <ChevronDown size={13} color="var(--text-muted)" />
            </button>
            {showExport && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: '6px',
                background: 'white', borderRadius: '10px', border: '1px solid var(--border)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 50, minWidth: '150px', overflow: 'hidden',
                animation: 'scaleIn 0.15s ease-out both', transformOrigin: 'top right',
              }} onMouseLeave={() => setShowExport(false)}>
                {[
                  { label: 'Download PDF', action: () => { exportProjectPDF(project, expenses, payroll, workers); setShowExport(false); } },
                  { label: 'Download CSV', action: () => { exportProjectCSV(project, expenses, payroll, workers); setShowExport(false); } },
                ].map(item => (
                  <button key={item.label} onClick={item.action} style={{
                    display: 'block', width: '100%', padding: '10px 16px',
                    background: 'none', border: 'none', textAlign: 'left',
                    fontSize: '13px', color: 'var(--text-dark)', fontWeight: 500, cursor: 'pointer',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
        {[
          ...(budget !== null ? [
            { label: 'Budget',                              value: formatCurrency(budget),                  color: '#4F8EF7', bg: '#EBF2FF', icon: Wallet    },
            { label: remaining >= 0 ? 'Remaining' : 'Over', value: formatCurrency(Math.abs(remaining)),     color: remaining >= 0 ? '#22C989' : '#EF4444', bg: remaining >= 0 ? '#E3FAF1' : '#FEF2F2', icon: TrendingUp },
          ] : []),
          { label: 'Total Spent',       value: formatCurrency(totalSpent),    color: 'var(--primary)',  bg: '#FEF3C7', icon: Wallet    },
          { label: 'Materials & Misc',  value: formatCurrency(totalExpenses), color: '#4F8EF7',        bg: '#EBF2FF', icon: Wallet    },
          { label: 'Payroll',           value: formatCurrency(totalPayroll),  color: '#22C989',        bg: '#E3FAF1', icon: Users     },
          { label: 'Expense Entries',   value: expenses.length,               color: '#7C5CFC',        bg: '#EEE9FF', icon: Wallet    },
        ].map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={{
              background: 'white', borderRadius: '14px', padding: '16px',
              border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px',
              animation: `fadeUp 0.3s ease-out ${idx * 0.05}s both`,
            }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color={s.color} />
              </div>
              <div>
                <p style={{ fontSize: '18px', fontWeight: 900, color: s.color, margin: '0 0 2px 0', lineHeight: 1 }}>{s.value}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Budget progress bar */}
      {budget !== null && (
        <div style={{ background: 'white', borderRadius: '14px', padding: '16px 20px', border: '1px solid var(--border)', animation: 'fadeUp 0.3s ease-out 0.1s both' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)' }}>Budget Used</span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: budgetBarColor }}>
              {Math.round((totalSpent / budget) * 100)}%
            </span>
          </div>
          <div style={{ height: '8px', borderRadius: '4px', background: '#F1F5F9' }}>
            <div style={{ width: `${budgetPct}%`, height: '100%', borderRadius: '4px', background: budgetBarColor, transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatCurrency(totalSpent)} spent</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatCurrency(budget)} budget</span>
          </div>
          {totalSpent > budget && (
            <div style={{ marginTop: '10px', padding: '8px 12px', borderRadius: '8px', background: '#FEF2F2', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle size={13} color="#EF4444" />
              <span style={{ fontSize: '12px', color: '#EF4444', fontWeight: 600 }}>Over budget by {formatCurrency(totalSpent - budget)}</span>
            </div>
          )}
        </div>
      )}

      {/* Pill tabs */}
      <div style={{ display: 'flex', gap: '6px', background: '#F1F5F9', borderRadius: '12px', padding: '5px', width: 'fit-content' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '8px 22px', borderRadius: '9px', border: 'none',
            background: tab === t.id ? 'white' : 'transparent',
            color: tab === t.id ? 'var(--primary)' : 'var(--text-muted)',
            fontSize: '13.5px', fontWeight: tab === t.id ? 700 : 500,
            cursor: 'pointer',
            boxShadow: tab === t.id ? `0 0 0 1.5px var(--primary), 0 2px 8px rgba(245,158,11,0.12)` : 'none',
            transition: 'all 0.15s ease',
            display: 'flex', alignItems: 'center', gap: '7px',
          }}>
            {t.label}
            <span style={{
              fontSize: '11px', fontWeight: 700,
              padding: '1px 7px', borderRadius: '99px',
              background: tab === t.id ? '#FEF3C7' : '#E2E8F0',
              color: tab === t.id ? 'var(--primary)' : 'var(--text-muted)',
            }}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Expenses tab */}
      {tab === 'expenses' && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out both' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Expenses ({expenses.length})</h3>
            <button onClick={() => setShowExpenseModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(245,158,11,0.25)' }}>
              <Plus size={13} /> Add
            </button>
          </div>
          {expenses.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center' }}>
              <Wallet size={28} color="#CBD5E1" style={{ marginBottom: '10px', display: 'block', margin: '0 auto 10px' }} />
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>No expenses yet</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>Log materials, equipment, and other project costs</p>
              <button onClick={() => setShowExpenseModal(true)} style={{ padding: '9px 18px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
                Add First Expense
              </button>
            </div>
          ) : expenses.map((e, i) => (
            <div key={e.id} style={{
              padding: '12px 20px',
              borderBottom: i < expenses.length - 1 ? '1px solid #F8F7F4' : 'none',
              display: 'flex', alignItems: 'center', gap: '12px',
              transition: 'background 0.15s',
            }}
              onMouseEnter={el => el.currentTarget.style.background = '#FAFAF8'}
              onMouseLeave={el => el.currentTarget.style.background = 'white'}
            >
              <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', background: `${getCategoryColor(e.category)}18`, color: getCategoryColor(e.category), flexShrink: 0 }}>{e.category}</span>
              <span style={{ flex: 1, fontSize: '13px', color: 'var(--text-dark)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.note || e.description || '—'}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}>{formatDate(e.date)}</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#EF4444', flexShrink: 0 }}>-{formatCurrency(e.amount)}</span>
              <button onClick={() => deleteExpense(e.id).then(load)} style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Trash2 size={11} color="#EF4444" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Payroll tab */}
      {tab === 'payroll' && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out both' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Payroll Entries ({payroll.length})</h3>
            <button onClick={() => setShowPayrollModal(true)} disabled={workers.length === 0} style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: 'none',
              background: workers.length === 0 ? '#E2E8F0' : 'linear-gradient(135deg, #22C989, #16A36C)',
              color: workers.length === 0 ? 'var(--text-muted)' : 'white',
              fontSize: '12.5px', fontWeight: 700, cursor: workers.length === 0 ? 'not-allowed' : 'pointer',
              boxShadow: workers.length === 0 ? 'none' : '0 2px 8px rgba(34,201,137,0.25)',
            }}>
              <Plus size={13} /> Add
            </button>
          </div>

          {/* Worker guard */}
          {workers.length === 0 && (
            <div style={{ margin: '16px 20px', padding: '12px 16px', borderRadius: '10px', background: '#FEF3C7', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertCircle size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 2px 0' }}>No workers registered</p>
                <p style={{ fontSize: '12px', color: 'var(--text-mid)', margin: 0 }}>Add workers before logging payroll entries.</p>
              </div>
              <button onClick={() => navigate('/app/workers')} style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white', fontSize: '12px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>
                Add Workers
              </button>
            </div>
          )}

          {payroll.length === 0 ? (
            <div style={{ padding: workers.length === 0 ? '20px 20px 32px' : '48px 20px', textAlign: 'center' }}>
              <Users size={28} color="#CBD5E1" style={{ display: 'block', margin: '0 auto 10px' }} />
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>No payroll entries yet</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Track worker payments per period</p>
            </div>
          ) : payroll.map((p, i) => {
            const worker = workers.find(w => w.id === p.workerId);
            return (
              <div key={p.id} style={{
                padding: '12px 20px',
                borderBottom: i < payroll.length - 1 ? '1px solid #F8F7F4' : 'none',
                display: 'flex', alignItems: 'center', gap: '12px',
                transition: 'background 0.15s',
              }}
                onMouseEnter={el => el.currentTarget.style.background = '#FAFAF8'}
                onMouseLeave={el => el.currentTarget.style.background = 'white'}
              >
                <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #F59E0B, #D97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: 'white' }}>{worker?.name?.charAt(0) || '?'}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark)', margin: '0 0 2px 0' }}>{worker?.name || 'Unknown'}</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                    {p.daysWorked} days · {formatCurrency(p.dailyRateSnapshot)}/day · {formatDate(p.date)}
                  </p>
                </div>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#22C989', flexShrink: 0 }}>{formatCurrency(p.totalPay || 0)}</span>
                <button onClick={() => deletePayrollEntry(p.id).then(load)} style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Trash2 size={11} color="#EF4444" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Expense modal */}
      {showExpenseModal && (
        <QuickModal title="Add Expense" onClose={() => setShowExpenseModal(false)} onSave={handleAddExpense}
          fields={[
            { key: 'categoryId', label: 'Category', type: 'select', options: categories.map(c => ({ value: c.id, label: c.name })), default: categories[0]?.id },
            { key: 'description', label: 'Description *', type: 'text', placeholder: 'e.g. Cement delivery' },
            { key: 'unitPrice', label: 'Amount (₱) *', type: 'number', placeholder: '0.00' },
            { key: 'date', label: 'Date *', type: 'date', default: new Date().toISOString().split('T')[0] },
            { key: 'note', label: 'Note', type: 'text', placeholder: 'Optional note' },
          ]}
        />
      )}

      {/* Payroll modal */}
      {showPayrollModal && (
        <QuickModal title="Add Payroll Entry" onClose={() => setShowPayrollModal(false)} onSave={handleAddPayroll}
          fields={[
            { key: 'workerId', label: 'Worker', type: 'select', options: workers.map(w => ({ value: w.id, label: `${w.name} (${formatCurrency(w.dailyRate)}/day)` })), default: workers[0]?.id },
            { key: 'periodStart', label: 'Period Start *', type: 'date', default: new Date().toISOString().split('T')[0] },
            { key: 'periodEnd',   label: 'Period End *',   type: 'date', default: new Date().toISOString().split('T')[0] },
            { key: 'daysWorked',  label: 'Days Worked *',  type: 'number', placeholder: '0' },
            { key: 'datePaid',    label: 'Date Paid *',    type: 'date', default: new Date().toISOString().split('T')[0] },
            { key: 'note',        label: 'Note',           type: 'text', placeholder: 'e.g. January 1st half' },
          ]}
        />
      )}
    </div>
  );
}

function QuickModal({ title, fields, onClose, onSave }) {
  const [form, setForm] = useState(Object.fromEntries(fields.map(f => [f.key, f.default || ''])));
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const required = fields.filter(f => f.type === 'number' || f.label.includes('*'));
    for (const f of required) {
      if (!form[f.key]) { setError(`${f.label.replace(' *', '')} is required.`); return; }
    }
    onSave(form);
    onClose();
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: '8px',
    border: '1.5px solid var(--border)', fontSize: '13.5px',
    color: 'var(--text-dark)', outline: 'none', boxSizing: 'border-box',
    background: 'white', transition: 'border-color 0.15s',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '420px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', animation: 'scaleIn 0.2s ease-out both' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="var(--text-muted)" /></button>
        </div>
        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={14} color="#EF4444" /><span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {fields.map(field => (
            <div key={field.key}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>{field.label}</label>
              {field.type === 'select' ? (
                <select value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'}>
                  {field.options.map(o => typeof o === 'string'
                    ? <option key={o} value={o}>{o}</option>
                    : <option key={o.value} value={o.value}>{o.label}</option>
                  )}
                </select>
              ) : (
                <input type={field.type} value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} placeholder={field.placeholder} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              )}
            </div>
          ))}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
