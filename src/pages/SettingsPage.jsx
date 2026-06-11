// src/pages/SettingsPage.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCategories, addCategory, deleteCategory } from '../services/apiService';
import { Settings, User, Tag, Plus, Trash2, X, Check } from 'lucide-react';

export default function SettingsPage() {
  const { currentUser, updateProfile } = useAuth();
  const [profile, setProfile] = useState({ name: currentUser?.name || '', businessName: currentUser?.businessName || '' });
  const [profileSaved, setProfileSaved] = useState(false);
  const [categories, setCategories] = useState([]);
  useEffect(() => { getCategories().then(setCategories); }, []);
  const [newCat, setNewCat] = useState('');
  const [newCatColor, setNewCatColor] = useState('#4F8EF7');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profile);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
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

  const PRESET_COLORS = ['#4F8EF7', '#22C989', '#F59E0B', '#7C5CFC', '#EF4444', '#06B6D4', '#EC4899', '#84CC16'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '700px' }}>
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1A2A4F', margin: '0 0 4px 0' }}>Settings</h1>
        <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>Manage your profile and app preferences</p>
      </div>

      {/* Profile */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E8EAF0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <User size={18} color="#4F8EF7" />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Profile</h3>
        </div>
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { key: 'name', label: 'Your Name', placeholder: 'e.g. Maria Santos' },
            { key: 'businessName', label: 'Business Name', placeholder: 'e.g. Santos Construction' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>{f.label}</label>
              <input
                value={profile[f.key]}
                onChange={e => setProfile({ ...profile, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#4F8EF7'}
                onBlur={e => e.target.style.borderColor = '#E8EAF0'}
              />
            </div>
          ))}
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A2A4F', display: 'block', marginBottom: '5px' }}>Email</label>
            <input value={currentUser?.email || ''} disabled
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#9CA3AF', background: '#F9FAFB', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" style={{
            alignSelf: 'flex-start', padding: '10px 24px', borderRadius: '10px', border: 'none',
            background: profileSaved ? '#22C989' : 'linear-gradient(135deg, #4F8EF7, #7C5CFC)',
            color: 'white', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '6px', transition: 'background 0.3s',
          }}>
            {profileSaved ? <><Check size={14} /> Saved!</> : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Categories */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E8EAF0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <Tag size={18} color="#7C5CFC" />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A2A4F', margin: 0 }}>Expense Categories</h3>
        </div>

        {/* Existing */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          {categories.map(cat => (
            <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E8EAF0', background: '#F9FAFB' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 600, color: '#1A2A4F' }}>{cat.name}</span>
              {!cat.isCustom && <span style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Default</span>}
              {cat.isCustom && (
                <button onClick={() => handleDeleteCategory(cat.id)} style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={12} color="#EF4444" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add new */}
        <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '16px' }}>
          <p style={{ fontSize: '12px', fontWeight: 600, color: '#6B7280', margin: '0 0 10px 0' }}>Add Custom Category</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              value={newCat}
              onChange={e => setNewCat(e.target.value)}
              placeholder="Category name"
              onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
              style={{ flex: 1, minWidth: '160px', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #E8EAF0', fontSize: '13.5px', color: '#1A2A4F', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#7C5CFC'}
              onBlur={e => e.target.style.borderColor = '#E8EAF0'}
            />
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setNewCatColor(c)} style={{
                  width: '22px', height: '22px', borderRadius: '50%', background: c,
                  border: newCatColor === c ? '2px solid #1A2A4F' : '2px solid transparent',
                  cursor: 'pointer', padding: 0, flexShrink: 0,
                }} />
              ))}
            </div>
            <button onClick={handleAddCategory} style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', background: '#7C5CFC', color: 'white', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #FEE2E2' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#EF4444', margin: '0 0 12px 0' }}>Danger Zone</h3>
        <p style={{ fontSize: '13px', color: '#6B7280', margin: '0 0 16px 0' }}>Clear all app data and reset to default. This cannot be undone.</p>
        <button
          onClick={() => {
            if (window.confirm('Are you sure? All data will be deleted.')) {
              ['bt_projects', 'bt_workers', 'bt_expenses', 'bt_payroll', 'bt_categories'].forEach(k => localStorage.removeItem(k));
              window.location.reload();
            }
          }}
          style={{ padding: '10px 20px', borderRadius: '10px', border: '1.5px solid #EF4444', background: 'white', color: '#EF4444', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}
        >
          Clear All Data
        </button>
      </div>
    </div>
  );
}