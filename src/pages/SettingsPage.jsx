// src/pages/SettingsPage.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCategories, addCategory, deleteCategory } from '../services/apiService';
import { Settings, User, Tag, Plus, Trash2, Check, AlertCircle } from 'lucide-react';

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', fontSize: '13.5px',
  color: 'var(--text-dark)', outline: 'none', boxSizing: 'border-box',
  background: 'white', transition: 'border-color 0.15s',
};

const PRESET_COLORS = ['#F59E0B', '#4F8EF7', '#22C989', '#7C5CFC', '#EF4444', '#06B6D4', '#EC4899', '#84CC16'];

export default function SettingsPage() {
  const { currentUser, updateProfile } = useAuth();
  const [profile, setProfile] = useState({ name: currentUser?.name || '', businessName: currentUser?.businessName || '' });
  const [profileSaved, setProfileSaved] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [newCatColor, setNewCatColor] = useState('#F59E0B');

  useEffect(() => { getCategories().then(setCategories); }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profile);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAddCategory = async () => {
    if (!newCat.trim()) return;
    await addCategory({ name: newCat.trim(), color: newCatColor });
    setCategories(await getCategories());
    setNewCat('');
  };

  const handleDeleteCategory = async (id) => {
    await deleteCategory(id);
    setCategories(await getCategories());
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '700px', width: '100%' }}>

      <div style={{ animation: 'fadeUp 0.3s ease-out both' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>Settings</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Manage your profile and app preferences</p>
      </div>

      {/* Profile */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid var(--border)', animation: 'fadeUp 0.35s ease-out 0.05s both' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={15} color="var(--primary)" />
          </div>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Profile</h3>
        </div>

        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { key: 'name', label: 'Your Name', placeholder: 'e.g. Maria Santos' },
            { key: 'businessName', label: 'Business Name', placeholder: 'e.g. Santos Construction' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>{f.label}</label>
              <input value={profile[f.key]} onChange={e => setProfile({ ...profile, [f.key]: e.target.value })} placeholder={f.placeholder} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
          ))}
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>Email</label>
            <input value={currentUser?.email || ''} disabled style={{ ...inputStyle, color: 'var(--text-muted)', background: '#FAFAF8', cursor: 'not-allowed' }} />
          </div>

          <button type="submit" style={{
            alignSelf: 'flex-start', padding: '10px 24px', borderRadius: '10px', border: 'none',
            background: profileSaved ? '#22C989' : 'linear-gradient(135deg, #F59E0B, #D97706)',
            color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '6px',
            boxShadow: profileSaved ? '0 4px 12px rgba(34,201,137,0.3)' : '0 4px 12px rgba(245,158,11,0.3)',
            transition: 'all 0.2s ease',
          }}>
            {profileSaved ? <><Check size={14} /> Saved!</> : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Categories */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid var(--border)', animation: 'fadeUp 0.35s ease-out 0.1s both' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: '#EEE9FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tag size={15} color="#7C5CFC" />
          </div>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Expense Categories</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          {categories.map(cat => (
            <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border)', background: '#FAFAF8', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8F7F4'}
              onMouseLeave={e => e.currentTarget.style.background = '#FAFAF8'}
            >
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 600, color: 'var(--text-dark)' }}>{cat.name}</span>
              {!cat.isCustom && <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Default</span>}
              {cat.isCustom && (
                <button onClick={() => handleDeleteCategory(cat.id)} style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={12} color="#EF4444" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', margin: '0 0 10px 0' }}>Add Custom Category</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Category name" onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
              style={{ ...inputStyle, flex: 1, minWidth: '160px' }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setNewCatColor(c)} style={{
                  width: '22px', height: '22px', borderRadius: '50%', background: c,
                  border: newCatColor === c ? '2.5px solid var(--text-dark)' : '2px solid transparent',
                  cursor: 'pointer', padding: 0, flexShrink: 0, outline: 'none',
                  transition: 'transform 0.1s ease',
                }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                />
              ))}
            </div>
            <button onClick={handleAddCategory} style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: 'white', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', boxShadow: '0 2px 8px rgba(245,158,11,0.25)' }}>
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '2px solid #FEE2E2', animation: 'fadeUp 0.35s ease-out 0.15s both' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <AlertCircle size={16} color="#EF4444" />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#EF4444', margin: 0 }}>Danger Zone</h3>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>Clear all local app data and reset to defaults. This cannot be undone.</p>
        <button onClick={() => {
          if (window.confirm('Are you sure? All data will be deleted.')) {
            ['bt_projects', 'bt_workers', 'bt_expenses', 'bt_payroll', 'bt_categories'].forEach(k => localStorage.removeItem(k));
            window.location.reload();
          }
        }} style={{
          padding: '10px 20px', borderRadius: '10px', border: '1.5px solid #EF4444',
          background: 'white', color: '#EF4444', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'white'; }}
        >
          Clear All Data
        </button>
      </div>
    </div>
  );
}
