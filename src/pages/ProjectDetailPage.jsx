// src/pages/ProjectDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  HardHat, ArrowLeft, MapPin, Calendar,
  Wallet, Users, Plus, X, AlertCircle,
  Pencil, Trash2
} from 'lucide-react';
import {
  getProjectById, updateProject, deleteProject,
  getExpensesByProject, getPayrollByProject,
  getWorkers, getCategories,
  addExpense, updateExpense, deleteExpense,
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

  const load = async () => {
    const [p, expenses, payroll, workers, categories] = await Promise.all([
      getProjectById(id),
      getExpensesByProject(id),
      getPayrollByProject(id),
      getWorkers(),
      getCategories(),
    ]).catch(() => [null, [], [], [], []]);
    if (!p) { navigate('/app/dashboard'); return; }
    setProject(p);
    setExpenses(expenses.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setPayroll(payroll.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setWorkers(workers);
    setCategories(categories);
  };

  useEffect(() => { load(); }, [id]);

  if (!project) return null;

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalPayroll = payroll.reduce((s, p) => s + Number(p.totalPay || 0), 0);
  const totalSpent = totalExpenses + totalPayroll;
  const statusStyle = getStatusColor(project.status);

  const handleAddExpense = async (form) => {
    await addExpense({ ...form, projectId: id, amount: Number(form.amount) });
    load();
  };

  const handleDeleteExpense = async (expId) => { await deleteExpense(expId); load(); };

  const handleAddPayroll = async (form) => {
    await addPayrollEntry({
      ...form,
      projectId: id,
      daysWorked: Number(form.daysWorked),
    });
    load();
  };

  const handleDeletePayroll = async (payId) => { await deletePayrollEntry(payId); load(); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px' }}>

      {/* Back */}
      <button onClick={() => navigate('/app/dashboard')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: '#4F8EF7', fontSize: '13px', fontWeight: 600, padding: 0 }}>
        <ArrowLeft size={14} /> Back to Dashboard
      </button>

      {/* Project header */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E8EAF0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '13px', background: '#EBF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <HardHat size={24} color="#4F8EF7" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '20px', fontWeight: 900, color: '#1A2A4F', margin: 0 }}>{project.name}</h1>
              <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}` }}>
                {getStatusLabel(project.status)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} />{project.location}</span>
              <span style={{ fontSize: '12px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} />{formatDate(project.startDate)}{project.endDate ? ` – ${formatDate(project.endDate)}` : ''}</span>
            </div>
            {project.description && <p style={{ fontSize: '13px', color: '#6B7280', margin: '8px 0 0 0' }}>{project.description}</p>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
        {[
          { label: 'Total Spent', value: formatCurrency(totalSpent), color: '#4F8EF7', bg: '#EBF2FF', icon: Wallet },
          { label: 'Materials & Misc', value: formatCurrency(totalExpenses), color: '#F59E0B', bg: '#FEF3C7', icon: Wallet },
          { label: 'Payroll', value: formatCurrency(totalPayroll), color: '#22C989', bg: '#E3FAF1', icon: Users },
          { label: 'Expense Entries', value: expenses.length, color: '#7C5CFC', bg: '#EEE9FF', icon: Wallet },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '16px', border: '1px solid #E8EAF0', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color={s.color} />
              </div>
              <div>
                <p style={{ fontSize: '18px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 2px 0', lineHeight: 1 }}>{s.value}</p>
                <p style={{ fontSize: '11px', color: '#6B7280', margin: 0 }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', background: '#F3F4F6', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        {[{ id: 'expenses', label: 'Expenses' }, { id: 'payroll', label: 'Payroll' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '8px 20px', borderRadius: '8px', border: 'none',
            background: tab === t.id ? 'white' : 'transparent',
            color: tab === t.id ? '#1A2A4F' : '#6B7280',
            fontSize: '13.5px', fontWeight: tab === t.id ? 700 : 500,
            cursor: 'pointer',
            boxShadow: tab === t.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Expenses tab */}
      {tab === 'expenses' && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E8EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Expenses ({expenses.length})</h3>
            <button onClick={() => setShowExpenseModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#4F8EF7', color: 'white', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
              <Plus size={13} /> Add
            </button>
          </div>
          {expenses.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center' }}><p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>No expenses yet</p></div>
          ) : expenses.map((e, i) => (
            <div key={e.id} style={{ padding: '12px 20px', borderBottom: i < expenses.length - 1 ? '1px solid #F3F4F6' : 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', background: `${getCategoryColor(e.category)}18`, color: getCategoryColor(e.category) }}>{e.category}</span>
              <span style={{ flex: 1, fontSize: '13px', color: '#1A2A4F', fontWeight: 500 }}>{e.note || '—'}</span>
              <span style={{ fontSize: '11px', color: '#9CA3AF' }}>{formatDate(e.date)}</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#EF4444' }}>-{formatCurrency(e.amount)}</span>
              <button onClick={() => handleDeleteExpense(e.id)} style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={11} color="#EF4444" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Payroll tab */}
      {tab === 'payroll' && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E8EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Payroll Entries ({payroll.length})</h3>
            <button onClick={() => setShowPayrollModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#22C989', color: 'white', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
              <Plus size={13} /> Add
            </button>
          </div>
          {payroll.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center' }}><p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>No payroll entries yet</p></div>
          ) : payroll.map((p, i) => {
            const worker = workers.find(w => w.id === p.workerId);
            const earned = Number(p.totalPay || 0);
            return (
              <div key={p.id} style={{ padding: '12px 20px', borderBottom: i < payroll.length - 1 ? '1px solid #F3F4F6' : 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: 'white' }}>{worker?.name?.charAt(0) || '?'}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A2A4F', margin: '0 0 2px 0' }}>{worker?.name || 'Unknown'}</p>
                  <p style={{ fontSize: '11px', color: '#6B7280', margin: 0 }}>{p.daysWorked} days · ₱{p.dailyRateSnapshot}/day · {formatDate(p.date)}</p>
                </div>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#22C989' }}>{formatCurrency(earned)}</span>
                <button onClick={() => handleDeletePayroll(p.id)} style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={11} color="#EF4444" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick expense modal */}
      {showExpenseModal && (
        <QuickModal title="Add Expense" onClose={() => setShowExpenseModal(false)} onSave={handleAddExpense}
          fields={[
            { key: 'category', label: 'Category', type: 'select', options: categories.map(c => c.name), default: categories[0]?.name },
            { key: 'amount', label: 'Amount (₱)', type: 'number', placeholder: '0.00' },
            { key: 'date', label: 'Date', type: 'date', default: new Date().toISOString().split('T')[0] },
            { key: 'note', label: 'Note', type: 'text', placeholder: 'e.g. Cement delivery' },
          ]}
        />
      )}

      {/* Quick payroll modal */}
      {showPayrollModal && (
  <QuickModal title="Add Payroll Entry" onClose={() => setShowPayrollModal(false)} onSave={handleAddPayroll}
    fields={[
      { key: 'workerId', label: 'Worker', type: 'select', options: workers.map(w => ({ value: w.id, label: `${w.name} (₱${w.dailyRate}/day)` })), default: workers[0]?.id },
      { key: 'periodStart', label: 'Period Start *', type: 'date', default: new Date().toISOString().split('T')[0] },
      { key: 'periodEnd', label: 'Period End *', type: 'date', default: new Date().toISOString().split('T')[0] },
      { key: 'daysWorked', label: 'Days Worked *', type: 'number', placeholder: '0' },
      { key: 'datePaid', label: 'Date Paid *', type: 'date', default: new Date().toISOString().split('T')[0] },
      { key: 'note', label: 'Note', type: 'text', placeholder: 'e.g. January 1st half' },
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
      if (!form[f.key]) { setError(`${f.label} is required.`); return; }
    }
    onSave(form);
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '400px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1A2A4F', margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="#6B7280" /></button>
        </div>
        {error && <div style={{ background: '#FEE2E2', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><AlertCircle size={14} color="#EF4444" /><span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span></div>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {fields.map(field => (
            <div key={field.key}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>{field.label}</label>
              {field.type === 'select' ? (
                <select value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box', background: 'white' }}
                  onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'}>
                  {field.options.map(o => typeof o === 'string'
                    ? <option key={o} value={o}>{o}</option>
                    : <option key={o.value} value={o.value}>{o.label}</option>
                  )}
                </select>
              ) : (
                <input type={field.type} value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} placeholder={field.placeholder}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
              )}
            </div>
          ))}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid #E8EAF0', background: 'white', color: '#4B5563', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}