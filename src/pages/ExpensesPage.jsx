// src/pages/ExpensesPage.jsx
import { useState, useEffect } from 'react';
import {
  Wallet, Plus, Search, X, AlertCircle,
  Pencil, Trash2, Download,
} from 'lucide-react';
import {
  getExpenses, addExpense, updateExpense, deleteExpense,
  getProjects, getCategories,
} from '../services/apiService';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/formatters';

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', fontSize: '13.5px',
  color: 'var(--text-dark)', outline: 'none', boxSizing: 'border-box',
  background: 'white', transition: 'border-color 0.15s',
};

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
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '480px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', animation: 'scaleIn 0.2s ease-out both' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>{expense ? 'Edit Expense' : 'Add Expense'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="var(--text-muted)" /></button>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={14} color="#EF4444" /><span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Project *</label>
            <select value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })} style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'}>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Category *</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'}>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="e.g. Cement bags" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Qty</label>
              <input type="number" value={form.quantity} onChange={e => {
                const qty = e.target.value;
                setForm(prev => ({ ...prev, quantity: qty, amount: qty && prev.unitPrice ? (Number(qty) * Number(prev.unitPrice)).toFixed(2) : prev.amount }));
              }} placeholder="1" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Unit</label>
              <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="bags" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Unit Price (₱)</label>
              <input type="number" value={form.unitPrice} onChange={e => {
                const price = e.target.value;
                setForm(prev => ({ ...prev, unitPrice: price, amount: price && prev.quantity ? (Number(prev.quantity) * Number(price)).toFixed(2) : prev.amount }));
              }} placeholder="0.00" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
          </div>

          {/* Total — auto calculated */}
          <div style={{ background: '#FAFAF8', borderRadius: '8px', padding: '10px 12px', border: '1.5px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Total Amount</span>
            <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--primary)' }}>
              ₱{Number(form.amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Date *</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Note</label>
            <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="e.g. Cement delivery for foundation" style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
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
    const [exps, projs, cats] = await Promise.all([getExpenses(), getProjects(), getCategories()]);
    setExpenses(exps.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setProjects(projs);
    setCategories(cats);
  };
  useEffect(() => { load(); }, []);

  const filtered = expenses.filter(e => {
    const matchSearch = !search || e.note?.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
    const matchProject = !filterProject || String(e.projectId) === String(filterProject);
    const matchCategory = !filterCategory || e.category === filterCategory;
    return matchSearch && matchProject && matchCategory;
  });

  const totalFiltered = filtered.reduce((sum, e) => sum + Number(e.amount), 0);
  const hasFilters = search || filterProject || filterCategory;

  const handleSave = async (data) => {
    if (editExpense) await updateExpense(editExpense.id, data);
    else await addExpense(data);
    load(); setEditExpense(null);
  };

  const handleDelete = async (id) => { await deleteExpense(id); setDeleteConfirm(null); load(); };

  const exportCSV = () => {
    const rows = [['Date', 'Project', 'Category', 'Amount', 'Note']];
    filtered.forEach(e => {
      const proj = projects.find(p => p.id === e.projectId);
      rows.push([e.date, proj?.name || '', e.category, e.amount, e.note || '']);
    });
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'expenses.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const selectStyle = {
    padding: '9px 12px', borderRadius: '10px', border: '1.5px solid var(--border)',
    fontSize: '13px', color: 'var(--text-mid)', outline: 'none',
    background: 'white', minWidth: '150px', cursor: 'pointer',
    transition: 'border-color 0.15s',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1100px', width: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', animation: 'fadeUp 0.3s ease-out both' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>Expenses</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            {expenses.length} entries · {formatCurrency(expenses.reduce((s, e) => s + Number(e.amount), 0))} total
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={exportCSV} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'border-color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <Download size={14} /> Export CSV
          </button>
          <button onClick={() => { setEditExpense(null); setShowModal(true); }} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(245,158,11,0.4)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(245,158,11,0.35)'; }}
          >
            <Plus size={15} /> Add Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', animation: 'fadeUp 0.3s ease-out 0.05s both' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search expenses..."
            style={{ ...inputStyle, padding: '9px 12px 9px 34px', borderRadius: '10px' }}
            onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </div>
        <select value={filterProject} onChange={e => setFilterProject(e.target.value)} style={selectStyle}
          onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'}>
          <option value="">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={selectStyle}
          onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      {/* Filter summary */}
      {hasFilters && (
        <div style={{ background: '#FEF3C7', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '10px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', animation: 'fadeIn 0.2s ease-out both' }}>
          <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600 }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} · Total: {formatCurrency(totalFiltered)}
          </span>
          <button onClick={() => { setSearch(''); setFilterProject(''); setFilterCategory(''); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: 'var(--primary)', fontWeight: 700 }}>
            Clear filters
          </button>
        </div>
      )}

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', animation: 'fadeUp 0.35s ease-out 0.1s both' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px 110px 110px 80px', padding: '12px 20px', borderBottom: '1px solid var(--border)', background: '#FAFAF8' }}>
          {['Description', 'Project', 'Category', 'Amount', 'Actions'].map(h => (
            <span key={h} style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '56px 20px', textAlign: 'center' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <Wallet size={24} color="var(--primary)" />
            </div>
            <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 6px 0' }}>
              {hasFilters ? 'No expenses match your filters' : 'No expenses logged yet'}
            </p>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 18px 0' }}>
              {hasFilters ? 'Try adjusting or clearing the filters' : 'Log materials, equipment, and other costs for your projects'}
            </p>
            {!hasFilters && (
              <button onClick={() => setShowModal(true)} style={{ padding: '10px 22px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
                Log First Expense
              </button>
            )}
          </div>
        ) : (
          filtered.map((expense, i) => {
            const project = projects.find(p => p.id === expense.projectId);
            const catColor = getCategoryColor(expense.category);
            return (
              <div key={expense.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 160px 110px 110px 80px',
                padding: '13px 20px',
                borderBottom: i < filtered.length - 1 ? '1px solid #F8F7F4' : 'none',
                alignItems: 'center',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
                onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark)', margin: '0 0 2px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {expense.note || expense.description || '—'}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{formatDate(expense.date)}</p>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {project?.name || '—'}
                </span>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', background: `${catColor}18`, color: catColor, display: 'inline-block', width: 'fit-content' }}>
                  {expense.category}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#EF4444' }}>
                  -{formatCurrency(expense.amount)}
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => { setEditExpense(expense); setShowModal(true); }}
                    style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}
                  >
                    <Pencil size={12} color="var(--text-muted)" />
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

        {/* Table footer total */}
        {filtered.length > 0 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', background: '#FAFAF8', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
              {hasFilters ? `${filtered.length} filtered` : `${filtered.length} total`} ·
            </span>
            <span style={{ fontSize: '14px', fontWeight: 800, color: '#EF4444' }}>
              -{formatCurrency(totalFiltered)}
            </span>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '360px', width: '100%', textAlign: 'center', animation: 'scaleIn 0.2s ease-out both' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Trash2 size={20} color="#EF4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-dark)', margin: '0 0 8px 0' }}>Delete Expense?</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px 0' }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: '#EF4444', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <ExpenseModal expense={editExpense} projects={projects} categories={categories}
          onClose={() => { setShowModal(false); setEditExpense(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
