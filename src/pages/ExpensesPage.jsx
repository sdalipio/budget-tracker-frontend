// src/pages/ExpensesPage.jsx
import { useState, useEffect } from 'react';
import {
  Wallet, Plus, Search, X, AlertCircle,
  Pencil, Trash2, Filter, Download, ChevronDown
} from 'lucide-react';
import {
  getExpenses, addExpense, updateExpense, deleteExpense,
  getProjects, getCategories,
} from '../services/apiService';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/formatters';

function ExpenseModal({ expense, projects, categories, onClose, onSave }) {
  const [form, setForm] = useState(expense || {
    projectId: projects[0]?.id || '',
    category: categories[0]?.name || 'Materials',
    description: '',
    quantity: 1,
    unit: '',
    unitPrice: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.projectId || !form.amount || !form.date) { setError('Project, amount, and date are required.'); return; }
    if (isNaN(form.amount) || Number(form.amount) <= 0) { setError('Amount must be a valid positive number.'); return; }
    onSave({ ...form, amount: Number(form.amount) });
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '440px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1A2A4F', margin: 0 }}>{expense ? 'Edit Expense' : 'Add Expense'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="#6B7280" /></button>
        </div>

        {error && (
          <div style={{ background: '#FEE2E2', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={14} color="#EF4444" />
            <span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Project *</label>
            <select value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box', background: 'white' }}
              onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'}>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Category *</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box', background: 'white' }}
                onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'}>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
  <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Description *</label>
  <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="e.g. Cement bags"
    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
    onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
</div>

<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
  <div>
    <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Qty</label>
    <input type="number" value={form.quantity} onChange={e => {
      const qty = e.target.value;
      setForm(prev => ({ ...prev, quantity: qty, amount: qty && prev.unitPrice ? (Number(qty) * Number(prev.unitPrice)).toFixed(2) : prev.amount }));
    }} placeholder="1"
      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
      onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
  </div>
  <div>
    <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Unit</label>
    <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="bags"
      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
      onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
  </div>
  <div>
    <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Unit Price (₱)</label>
    <input type="number" value={form.unitPrice} onChange={e => {
      const price = e.target.value;
      setForm(prev => ({ ...prev, unitPrice: price, amount: price && prev.quantity ? (Number(prev.quantity) * Number(price)).toFixed(2) : prev.amount }));
    }} placeholder="0.00"
      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
      onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
  </div>
</div>

{/* Total — auto calculated */}
<div style={{ background: '#F8FAFF', borderRadius: '8px', padding: '10px 12px', border: '1.5px solid #E8EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
  <span style={{ fontSize: '12px', fontWeight: 600, color: '#6B7280' }}>Total Amount</span>
  <span style={{ fontSize: '15px', fontWeight: 800, color: '#1A2A4F' }}>
    ₱{Number(form.amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
  </span>
</div>
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Date *</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Note</label>
            <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="e.g. Cement delivery for foundation"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid #E8EAF0', background: 'white', color: '#4B5563', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>
              {expense ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = async () => {
    const [expenses, projects, categories] = await Promise.all([
      getExpenses(), getProjects(), getCategories(),
    ]);
    setExpenses(expenses.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setProjects(projects);
    setCategories(categories);
  };

  useEffect(() => { load(); }, []);

  const filtered = expenses.filter(e => {
    const matchSearch = !search || e.note?.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
    const matchProject = !filterProject || e.projectId === filterProject;
    const matchCategory = !filterCategory || e.category === filterCategory;
    return matchSearch && matchProject && matchCategory;
  });

  const totalFiltered = filtered.reduce((sum, e) => sum + Number(e.amount), 0);

  const handleSave = async (data) => {
    if (editExpense) { await updateExpense(editExpense.id, data); }
    else { await addExpense(data); }
    load(); setEditExpense(null);
  };

  const handleDelete = async (id) => { await deleteExpense(id); setDeleteConfirm(null); load(); };

  const exportCSV = () => {
    const rows = [['Date', 'Project', 'Category', 'Amount', 'Note']];
    filtered.forEach(e => {
      const project = projects.find(p => p.id === e.projectId);
      rows.push([e.date, project?.name || '', e.category, e.amount, e.note || '']);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'expenses.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1100px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 4px 0' }}>Expenses</h1>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>{expenses.length} total entries · {formatCurrency(expenses.reduce((s, e) => s + Number(e.amount), 0))} total</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={exportCSV} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '10px', border: '1.5px solid #E8EAF0', background: 'white', color: '#4B5563', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            <Download size={14} /> Export CSV
          </button>
          <button onClick={() => { setEditExpense(null); setShowModal(true); }} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(79,142,247,0.3)' }}>
            <Plus size={15} /> Add Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <Search size={14} color="#9CA3AF" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search expenses..."
            style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '10px', border: '1.5px solid #E8EAF0', fontSize: '13px', color: '#1A2A4F', outline: 'none', background: 'white', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'} />
        </div>
        <select value={filterProject} onChange={e => setFilterProject(e.target.value)}
          style={{ padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #E8EAF0', fontSize: '13px', color: '#4B5563', outline: 'none', background: 'white', minWidth: '160px' }}
          onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'}>
          <option value="">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
          style={{ padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #E8EAF0', fontSize: '13px', color: '#4B5563', outline: 'none', background: 'white', minWidth: '140px' }}
          onFocus={e => e.target.style.borderColor = '#4F8EF7'} onBlur={e => e.target.style.borderColor = '#E8EAF0'}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      {/* Summary bar */}
      {(search || filterProject || filterCategory) && (
        <div style={{ background: '#EBF2FF', borderRadius: '10px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#4F8EF7', fontWeight: 600 }}>
            {filtered.length} results · Total: {formatCurrency(totalFiltered)}
          </span>
          <button onClick={() => { setSearch(''); setFilterProject(''); setFilterCategory(''); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#4F8EF7', fontWeight: 600 }}>
            Clear filters
          </button>
        </div>
      )}

      {/* Expenses table */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', overflow: 'hidden' }}>
        {/* Table header */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 100px 100px 80px', gap: '0', padding: '12px 20px', borderBottom: '1px solid #E8EAF0', background: '#F8FAFF' }}>
          {['Description', 'Project', 'Category', 'Amount', 'Actions'].map(h => (
            <span key={h} style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center' }}>
            <Wallet size={32} color="#D1D5DB" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '14px', color: '#6B7280', margin: '0 0 16px 0' }}>
              {search || filterProject || filterCategory ? 'No expenses match your filters' : 'No expenses logged yet'}
            </p>
            {!search && !filterProject && !filterCategory && (
              <button onClick={() => setShowModal(true)} style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: '#4F8EF7', color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Log first expense
              </button>
            )}
          </div>
        ) : (
          filtered.map((expense, i) => {
            const project = projects.find(p => p.id === expense.projectId);
            const catColor = getCategoryColor(expense.category);
            return (
              <div key={expense.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 140px 100px 100px 80px',
                gap: '0', padding: '13px 20px',
                borderBottom: i < filtered.length - 1 ? '1px solid #F3F4F6' : 'none',
                alignItems: 'center',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
                onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A2A4F', margin: '0 0 2px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {expense.note || '—'}
                  </p>
                  <p style={{ fontSize: '11px', color: '#9CA3AF', margin: 0 }}>{formatDate(expense.date)}</p>
                </div>
                <span style={{ fontSize: '12px', color: '#4B5563', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {project?.name || '—'}
                </span>
                <span style={{
                  fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px',
                  background: `${catColor}18`, color: catColor,
                  display: 'inline-block', width: 'fit-content',
                }}>
                  {expense.category}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#EF4444' }}>
                  -{formatCurrency(expense.amount)}
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => { setEditExpense(expense); setShowModal(true); }}
                    style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E8EAF0', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Pencil size={12} color="#6B7280" />
                  </button>
                  <button onClick={() => setDeleteConfirm(expense.id)}
                    style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Trash2 size={12} color="#EF4444" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', maxWidth: '360px', width: '100%', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Trash2 size={20} color="#EF4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1A2A4F', margin: '0 0 8px 0' }}>Delete Expense?</h3>
            <p style={{ fontSize: '13px', color: '#6B7280', margin: '0 0 20px 0' }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1.5px solid #E8EAF0', background: 'white', color: '#4B5563', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: '#EF4444', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <ExpenseModal
          expense={editExpense}
          projects={projects}
          categories={categories}
          onClose={() => { setShowModal(false); setEditExpense(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}