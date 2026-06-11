// src/pages/WorkersPage.jsx
import { useState, useEffect } from 'react';
import {
  Users, Plus, Search, X, AlertCircle,
  Pencil, Trash2, Wallet, HardHat
} from 'lucide-react';
import {
  getWorkers, addWorker, updateWorker, deleteWorker,
  getProjects, getPayroll,
} from '../services/apiService';
import { formatCurrency } from '../utils/formatters';

const ROLES = ['Mason', 'Carpenter', 'Laborer', 'Electrician', 'Plumber', 'Painter', 'Welder', 'Foreman', 'Other'];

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
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    }} onClick={onClose}>
      <div style={{
        background: 'white', borderRadius: '20px', padding: '28px',
        maxWidth: '440px', width: '100%',
        boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1A2A4F', margin: 0 }}>
            {worker ? 'Edit Worker' : 'Add Worker'}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} color="#6B7280" />
          </button>
        </div>

        {error && (
          <div style={{ background: '#FEE2E2', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={14} color="#EF4444" />
            <span style={{ fontSize: '13px', color: '#EF4444' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Full Name *</label>
            <input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Roberto Santos"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#4F8EF7'}
              onBlur={e => e.target.style.borderColor = '#E8EAF0'}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Daily Rate (₱) *</label>
              <input
                type="number"
                value={form.dailyRate}
                onChange={e => setForm({ ...form, dailyRate: e.target.value })}
                placeholder="650"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#4F8EF7'}
                onBlur={e => e.target.style.borderColor = '#E8EAF0'}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Role</label>
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box', background: 'white' }}
                onFocus={e => e.target.style.borderColor = '#4F8EF7'}
                onBlur={e => e.target.style.borderColor = '#E8EAF0'}
              >
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1.5px solid #E8EAF0', background: 'white', color: '#4B5563', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>
              {worker ? 'Save Changes' : 'Add Worker'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [payrollData, setPayrollData] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editWorker, setEditWorker] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = async () => {
    const [workers, projects, payroll] = await Promise.all([getWorkers(), getProjects(), getPayroll()]);
    setWorkers(workers);
    setProjects(projects);
    setPayrollData(payroll);
  };
  useEffect(() => { load(); }, []);

  const filtered = workers.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.role?.toLowerCase().includes(search.toLowerCase())
  );

  const getTotalEarned = (workerId) => {
    return payrollData
      .filter(p => p.workerId === workerId)
      .reduce((sum, p) => sum + Number(p.totalPay || 0), 0);
  };

  const getTotalDays = (workerId) => {
    return payrollData
      .filter(p => p.workerId === workerId)
      .reduce((sum, p) => sum + p.daysWorked, 0);
  };

  const handleSave = async (data) => {
    if (editWorker) { await updateWorker(editWorker.id, data); }
    else { await addWorker(data); }
    load();
    setEditWorker(null);
  };

  const handleDelete = async (id) => {
    await deleteWorker(id);
    setDeleteConfirm(null);
    load();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 4px 0' }}>Workers</h1>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>{workers.length} workers registered</p>
        </div>
        <button
          onClick={() => { setEditWorker(null); setShowModal(true); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '10px 18px', borderRadius: '10px', border: 'none',
            background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
            color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(79,142,247,0.3)',
          }}
        >
          <Plus size={15} /> Add Worker
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: '360px' }}>
        <Search size={15} color="#9CA3AF" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search workers..."
          style={{
            width: '100%', padding: '9px 12px 9px 36px',
            borderRadius: '10px', border: '1.5px solid #E8EAF0',
            fontSize: '13.5px', color: '#1A2A4F', outline: 'none',
            background: 'white', boxSizing: 'border-box',
          }}
          onFocus={e => e.target.style.borderColor = '#4F8EF7'}
          onBlur={e => e.target.style.borderColor = '#E8EAF0'}
        />
      </div>

      {/* Workers grid */}
      {filtered.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #E8EAF0', padding: '56px 24px', textAlign: 'center' }}>
          <Users size={32} color="#D1D5DB" style={{ marginBottom: '12px' }} />
          <p style={{ fontSize: '14px', color: '#6B7280', margin: '0 0 16px 0' }}>
            {search ? 'No workers match your search' : 'No workers yet'}
          </p>
          {!search && (
            <button onClick={() => setShowModal(true)} style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: '#4F8EF7', color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
              Add your first worker
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map(worker => {
            const totalEarned = getTotalEarned(worker.id);
            const totalDays = getTotalDays(worker.id);
            const assignedProjects = projects.filter(p => worker.projectIds?.includes(p.id));

            return (
              <div key={worker.id} style={{
                background: 'white', borderRadius: '16px',
                border: '1px solid #E8EAF0', padding: '20px',
                display: 'flex', flexDirection: 'column', gap: '14px',
              }}>
                {/* Worker header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '50%',
                      background: 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <span style={{ fontSize: '16px', fontWeight: 800, color: 'white' }}>
                        {worker.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>{worker.name}</p>
                      <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>{worker.role || 'Laborer'}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => { setEditWorker(worker); setShowModal(true); }}
                      style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid #E8EAF0', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Pencil size={13} color="#6B7280" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(worker.id)}
                      style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Trash2 size={13} color="#EF4444" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  {[
                    { label: 'Daily Rate', value: `₱${worker.dailyRate}` },
                    { label: 'Days Worked', value: totalDays },
                    { label: 'Total Earned', value: formatCurrency(totalEarned) },
                  ].map(s => (
                    <div key={s.label} style={{ background: '#F8FAFF', borderRadius: '8px', padding: '8px', textAlign: 'center' }}>
                      <p style={{ fontSize: '13px', fontWeight: 800, color: '#1A2A4F', margin: '0 0 2px 0' }}>{s.value}</p>
                      <p style={{ fontSize: '10px', color: '#6B7280', margin: 0 }}>{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Assigned projects */}
                {assignedProjects.length > 0 && (
                  <div>
                    <p style={{ fontSize: '11px', fontWeight: 600, color: '#9CA3AF', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Projects</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {assignedProjects.map(p => (
                        <span key={p.id} style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '99px', background: '#EBF2FF', color: '#4F8EF7', fontWeight: 500 }}>
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', maxWidth: '360px', width: '100%', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Trash2 size={20} color="#EF4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1A2A4F', margin: '0 0 8px 0' }}>Delete Worker?</h3>
            <p style={{ fontSize: '13px', color: '#6B7280', margin: '0 0 20px 0' }}>This will permanently remove the worker and their payroll history.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1.5px solid #E8EAF0', background: 'white', color: '#4B5563', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: '#EF4444', color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <WorkerModal
          worker={editWorker}
          onClose={() => { setShowModal(false); setEditWorker(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}