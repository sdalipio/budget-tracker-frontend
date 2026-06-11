// src/pages/WorkersPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Plus, Search, X, AlertCircle,
  Pencil, Trash2, Wallet, HardHat, ArrowRight,
} from 'lucide-react';
import {
  getWorkers, addWorker, updateWorker, deleteWorker,
  getProjects, getPayroll,
} from '../services/apiService';
import { formatCurrency } from '../utils/formatters';

const ROLES = ['Mason', 'Carpenter', 'Laborer', 'Electrician', 'Plumber', 'Painter', 'Welder', 'Foreman', 'Other'];

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', fontSize: '13.5px',
  color: 'var(--text-dark)', outline: 'none', boxSizing: 'border-box',
  background: 'white', transition: 'border-color 0.15s',
};

function WorkerModal({ worker, onClose, onSave }) {
  const [form, setForm] = useState(worker || { name: '', dailyRate: '', role: 'Laborer' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.dailyRate) { setError('Name and daily rate are required.'); return; }
    if (isNaN(form.dailyRate) || Number(form.dailyRate) <= 0) { setError('Daily rate must be a valid positive number.'); return; }
    onSave({ ...form, dailyRate: Number(form.dailyRate) });
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '440px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', animation: 'scaleIn 0.2s ease-out both' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>{worker ? 'Edit Worker' : 'Add Worker'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="var(--text-muted)" /></button>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={14} color="#EF4444" /><span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Full Name *</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Roberto Santos" style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Daily Rate (₱) *</label>
              <input type="number" value={form.dailyRate} onChange={e => setForm({ ...form, dailyRate: e.target.value })} placeholder="650" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
              {worker ? 'Save Changes' : 'Add Worker'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkersPage() {
  const navigate = useNavigate();
  const [workers, setWorkers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [payrollData, setPayrollData] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editWorker, setEditWorker] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = async () => {
    const [w, p, pay] = await Promise.all([getWorkers(), getProjects(), getPayroll()]);
    setWorkers(w);
    setProjects(p);
    setPayrollData(pay);
  };
  useEffect(() => { load(); }, []);

  const filtered = workers.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.role?.toLowerCase().includes(search.toLowerCase())
  );

  const getTotalEarned = (wId) => payrollData.filter(p => p.workerId === wId).reduce((s, p) => s + Number(p.totalPay || 0), 0);
  const getTotalDays  = (wId) => payrollData.filter(p => p.workerId === wId).reduce((s, p) => s + p.daysWorked, 0);

  const handleSave = async (data) => {
    if (editWorker) await updateWorker(editWorker.id, data);
    else await addWorker(data);
    load();
    setEditWorker(null);
  };

  const handleDelete = async (id) => { await deleteWorker(id); setDeleteConfirm(null); load(); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', animation: 'fadeUp 0.3s ease-out both' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>Workers</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{workers.length} worker{workers.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button onClick={() => { setEditWorker(null); setShowModal(true); }} style={{
          display: 'flex', alignItems: 'center', gap: '7px',
          padding: '10px 18px', borderRadius: '10px', border: 'none',
          background: 'linear-gradient(135deg, #F59E0B, #D97706)',
          color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(245,158,11,0.35)',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(245,158,11,0.4)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(245,158,11,0.35)'; }}
        >
          <Plus size={15} /> Add Worker
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: '360px' }}>
        <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or role..."
          style={{ ...inputStyle, padding: '9px 12px 9px 36px', borderRadius: '10px' }}
          onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
      </div>

      {/* Workers grid */}
      {filtered.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', padding: '56px 24px', textAlign: 'center', animation: 'fadeUp 0.35s ease-out 0.05s both' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Users size={26} color="var(--primary)" />
          </div>
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 6px 0' }}>
            {search ? 'No workers match your search' : 'No workers yet'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 16px 0', maxWidth: '280px', marginLeft: 'auto', marginRight: 'auto' }}>
            {search ? 'Try a different name or role' : 'Workers must be registered before you can log payroll on any project'}
          </p>
          {!search && (
            <button onClick={() => setShowModal(true)} style={{ padding: '10px 22px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
              Add your first worker
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map((worker, idx) => {
            const totalEarned = getTotalEarned(worker.id);
            const totalDays = getTotalDays(worker.id);
            const assignedProjects = projects.filter(p => worker.projectIds?.includes(p.id));

            return (
              <div key={worker.id} style={{
                background: 'white', borderRadius: '16px',
                border: '1px solid var(--border)', overflow: 'hidden',
                display: 'flex', flexDirection: 'column',
                animation: `fadeUp 0.35s ease-out ${idx * 0.05}s both`,
                transition: 'box-shadow 0.2s ease, transform 0.2s ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                {/* Dark header band */}
                <div style={{ background: 'var(--sidebar-bg)', padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #F59E0B, #D97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 8px rgba(245,158,11,0.4)' }}>
                      <span style={{ fontSize: '15px', fontWeight: 900, color: 'white' }}>{worker.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 700, color: '#F1F5F9', margin: 0, lineHeight: 1.2 }}>{worker.name}</p>
                      <p style={{ fontSize: '11px', color: '#64748B', margin: '2px 0 0 0' }}>{worker.role || 'Laborer'}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => { setEditWorker(worker); setShowModal(true); }}
                      style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                    >
                      <Pencil size={12} color="#94A3B8" />
                    </button>
                    <button onClick={() => setDeleteConfirm(worker.id)}
                      style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                    >
                      <Trash2 size={12} color="#EF4444" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                    {[
                      { label: 'Daily Rate', value: formatCurrency(worker.dailyRate), color: 'var(--primary)', bg: '#FEF3C7' },
                      { label: 'Days Worked', value: totalDays, color: '#4F8EF7', bg: '#EBF2FF' },
                      { label: 'Total Earned', value: formatCurrency(totalEarned), color: '#22C989', bg: '#E3FAF1' },
                    ].map(s => (
                      <div key={s.label} style={{ background: s.bg, borderRadius: '9px', padding: '9px 6px', textAlign: 'center' }}>
                        <p style={{ fontSize: '12px', fontWeight: 800, color: s.color, margin: '0 0 2px 0', lineHeight: 1 }}>{s.value}</p>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.3 }}>{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Assigned projects */}
                  {assignedProjects.length > 0 && (
                    <div>
                      <p style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', margin: '0 0 5px 0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Projects</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {assignedProjects.map(p => (
                          <span key={p.id} style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '99px', background: '#FEF3C7', color: 'var(--primary)', fontWeight: 600, border: '1px solid rgba(245,158,11,0.2)' }}>
                            {p.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '360px', width: '100%', textAlign: 'center', animation: 'scaleIn 0.2s ease-out both' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Trash2 size={20} color="#EF4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-dark)', margin: '0 0 8px 0' }}>Delete Worker?</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px 0' }}>This will permanently remove the worker and their payroll history.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', color: 'var(--text-mid)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: '#EF4444', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <WorkerModal worker={editWorker} onClose={() => { setShowModal(false); setEditWorker(null); }} onSave={handleSave} />
      )}
    </div>
  );
}
