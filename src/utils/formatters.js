// src/utils/formatters.js

// ─── Currency ────────────────────────────────────────────────
export const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    return `₱${num.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };
  
  export const formatCurrencyCompact = (amount) => {
    const num = Number(amount) || 0;
    if (num >= 1_000_000) return `₱${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `₱${(num / 1_000).toFixed(1)}K`;
    return `₱${num.toFixed(0)}`;
  };
  
  // ─── Dates ───────────────────────────────────────────────────
  export const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  export const formatDateShort = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
    });
  };
  
  export const formatMonthYear = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'long',
    });
  };
  
  export const getMonthLabel = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-PH', { month: 'short' });
  };
  
  // ─── Numbers ─────────────────────────────────────────────────
  export const formatNumber = (num) =>
    Number(num || 0).toLocaleString('en-PH');
  
  export const formatPercent = (value, total) => {
    if (!total || total === 0) return '0%';
    return `${Math.round((value / total) * 100)}%`;
  };
  
  // ─── Status ──────────────────────────────────────────────────
  export const getStatusColor = (status) => {
    switch (status) {
      case 'active': return { color: '#22C989', bg: '#E3FAF1', border: 'rgba(34,201,137,0.2)' };
      case 'completed': return { color: '#4F8EF7', bg: '#EBF2FF', border: 'rgba(79,142,247,0.2)' };
      case 'on-hold': return { color: '#F59E0B', bg: '#FEF3C7', border: 'rgba(245,158,11,0.2)' };
      case 'cancelled': return { color: '#EF4444', bg: '#FEE2E2', border: 'rgba(239,68,68,0.2)' };
      default: return { color: '#6B7280', bg: '#F3F4F6', border: 'rgba(107,114,128,0.2)' };
    }
  };
  
  export const getStatusLabel = (status) => {
    switch (status) {
      case 'active': return 'Active';
      case 'completed': return 'Completed';
      case 'on-hold': return 'On Hold';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };
  
  // ─── Category Colors ─────────────────────────────────────────
  export const getCategoryColor = (categoryName) => {
    const colors = {
      'Materials': '#4F8EF7',
      'Labor': '#22C989',
      'Equipment': '#F59E0B',
      'Miscellaneous': '#7C5CFC',
    };
    return colors[categoryName] || '#6B7280';
  };
  
  // ─── Date helpers ────────────────────────────────────────────
  export const toInputDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().split('T')[0];
  };
  
  export const getDaysAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };