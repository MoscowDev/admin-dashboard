import { useEffect } from 'react';

// ─── Helpers ─────────────────────────────────────────────────────────────────
export const fmt    = (n) => `₦${Number(n || 0).toLocaleString('en-NG')}`;
export const fmtNum = (n) => Number(n || 0).toLocaleString('en-NG');
export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtTime = (d) =>
  new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// ─── Status colour map ────────────────────────────────────────────────────────
export const SC = {
  PENDING:     { bg: '#2a2000', color: '#e5a800', bdr: '#3d2e00' },
  PAID:        { bg: '#001a0d', color: '#00e5a0', bdr: '#003d20' },
  SHIPPED:     { bg: '#001428', color: '#5b9cf6', bdr: '#002040' },
  DELIVERED:   { bg: '#0e1f00', color: '#7ed321', bdr: '#1f3d00' },
  CANCELLED:   { bg: '#1f0000', color: '#e85c5c', bdr: '#3d0000' },
  REFUNDED:    { bg: '#1a0025', color: '#c77ef5', bdr: '#2d003d' },
  SUCCESS:     { bg: '#001a0d', color: '#00e5a0', bdr: '#003d20' },
  FAILED:      { bg: '#1f0000', color: '#e85c5c', bdr: '#3d0000' },
  ACTIVE:      { bg: '#001a0d', color: '#00e5a0', bdr: '#003d20' },
  INACTIVE:    { bg: '#1a1a1a', color: '#555',    bdr: '#2a2a2a' },
  LOCKED:      { bg: '#1f0000', color: '#e85c5c', bdr: '#3d0000' },
  PAYSTACK:    { bg: '#001520', color: '#00c3f7', bdr: '#002030' },
  FLUTTERWAVE: { bg: '#1a0f00', color: '#f5855c', bdr: '#301800' },
  ADMIN:       { bg: '#1e1500', color: '#f5a623', bdr: '#3d2e00' },
  CUSTOMER:    { bg: '#001428', color: '#5b9cf6', bdr: '#001e40' },
};

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ label }) {
  const c = SC[label] || { bg: '#1a1a1a', color: '#555', bdr: '#2a2a2a' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      background: c.bg, color: c.color,
      border: `1px solid ${c.bdr}`,
      padding: '2px 9px', borderRadius: 20,
      fontSize: 10, fontWeight: 600, letterSpacing: '0.05em',
      whiteSpace: 'nowrap', fontFamily: "'DM Mono', monospace",
    }}>{label}</span>
  );
}

// ─── Icon ─────────────────────────────────────────────────────────────────────
const PATHS = {
  dashboard:    'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  products:     'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  orders:       'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  transactions: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  users:        'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  search:       'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
  bell:         'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
  chevronRight: 'M9 5l7 7-7 7',
  lock:         'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  unlock:       'M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z',
  edit:         'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  trash:        'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
  plus:         'M12 4v16m8-8H4',
  warning:      'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
  x:            'M6 18L18 6M6 6l12 12',
  check:        'M5 13l4 4L19 7',
  eye:          'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
  logout:       'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  refresh:      'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  package:      'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
  dollar:       'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
};

export function Icon({ name, size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke={color} strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name] || ''} />
    </svg>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 20, color = '#00e5a0' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      style={{ animation: 'spin 0.8s linear infinite' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0110 10" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ─── Toast stack ──────────────────────────────────────────────────────────────
const TOAST_COLORS = { success: '#00e5a0', error: '#e85c5c', info: '#5b9cf6', warning: '#f5a623' };

export function ToastStack({ toasts, dismiss }) {
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24,
      display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9999,
    }}>
      {toasts.map(t => (
        <div key={t.id} onClick={() => dismiss(t.id)} style={{
          background: '#111', border: `1px solid ${TOAST_COLORS[t.type] || '#333'}40`,
          borderRadius: 10, padding: '11px 16px',
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 12, fontFamily: "'DM Mono', monospace", color: '#d0d0d0',
          boxShadow: `0 4px 20px ${TOAST_COLORS[t.type] || '#333'}20`,
          cursor: 'pointer', animation: 'slideUp 0.25s ease',
          minWidth: 240,
        }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: TOAST_COLORS[t.type] || '#555', flexShrink: 0,
          }} />
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = 520 }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, backdropFilter: 'blur(3px)',
    }} onClick={onClose}>
      <div style={{
        background: '#0f0f0f', border: '1px solid #222', borderRadius: 18,
        padding: '28px 28px 24px', width, maxWidth: 'calc(100vw - 48px)',
        maxHeight: '85vh', overflowY: 'auto',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: '#f0f0f0', fontFamily: "'Syne', sans-serif" }}>
            {title}
          </span>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#444', padding: '2px 4px', lineHeight: 1,
          }}>
            <Icon name="x" size={17} color="#555" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Form field helpers ───────────────────────────────────────────────────────
export function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{
        display: 'block', fontSize: 9, color: '#444',
        letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace",
        marginBottom: 5, textTransform: 'uppercase',
      }}>{label}</label>
      {children}
    </div>
  );
}

const inputBase = {
  width: '100%', background: '#0d0d0d', border: '1px solid #222',
  borderRadius: 8, padding: '9px 12px', color: '#ccc', fontSize: 13,
  outline: 'none', fontFamily: "'DM Mono', monospace", boxSizing: 'border-box',
};

export function Input({ value, onChange, placeholder, type = 'text', disabled }) {
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      disabled={disabled}
      style={{ ...inputBase, opacity: disabled ? 0.5 : 1 }} />
  );
}

export function Select({ value, onChange, options, disabled }) {
  return (
    <select value={value} onChange={onChange} disabled={disabled}
      style={{ ...inputBase, appearance: 'none', cursor: 'pointer', opacity: disabled ? 0.5 : 1 }}>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

// ─── Search bar ───────────────────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
      <div style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}>
        <Icon name="search" size={14} color="#383838" />
      </div>
      <input value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ ...inputBase, paddingLeft: 32 }} />
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, icon, color = '#00e5a0' }) {
  return (
    <div style={{
      background: '#0d0d0d', border: '1px solid #1c1c1c',
      borderRadius: 12, padding: '16px 18px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 80, height: 80,
        background: `radial-gradient(circle at 100% 0%, ${color}18 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 9, color: '#383838', letterSpacing: '0.1em', marginBottom: 8, fontFamily: "'DM Mono', monospace" }}>
            {label.toUpperCase()}
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#f0f0f0', fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
            {value}
          </div>
          {sub && <div style={{ fontSize: 10, color: '#383838', marginTop: 5, fontFamily: "'DM Mono', monospace" }}>{sub}</div>}
        </div>
        {icon && (
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `${color}15`, border: `1px solid ${color}25`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Icon name={icon} size={17} color={color} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Bar chart ────────────────────────────────────────────────────────────────
export function BarChart({ data, labelKey, valueKey, color = '#00e5a0', height = 130, formatVal }) {
  const max = Math.max(...data.map(d => d[valueKey]), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height, paddingTop: 16 }}>
      {data.map((d, i) => {
        const pct = Math.max((d[valueKey] / max) * 100, 2);
        const val = d[valueKey];
        const label = formatVal ? formatVal(val) : val;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
            <div style={{ fontSize: 9, color: '#383838', fontFamily: "'DM Mono', monospace" }}>{label}</div>
            <div style={{
              width: '100%', height: `${pct}%`, minHeight: 3,
              background: `${color}55`,
              border: `1px solid ${color}30`,
              borderRadius: '3px 3px 0 0',
            }} />
            <div style={{ fontSize: 9, color: '#383838', fontFamily: "'DM Mono', monospace" }}>{d[labelKey]}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Data table ───────────────────────────────────────────────────────────────
export function DataTable({ columns, rows, emptyText = 'No records found' }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{
                textAlign: 'left', padding: '8px 16px',
                fontSize: 9, color: '#2a2a2a', letterSpacing: '0.1em',
                fontFamily: "'DM Mono', monospace", borderBottom: '1px solid #141414',
                whiteSpace: 'nowrap', fontWeight: 600,
              }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{
                padding: '32px 16px', textAlign: 'center',
                color: '#2a2a2a', fontFamily: "'DM Mono', monospace", fontSize: 12,
              }}>{emptyText}</td>
            </tr>
          ) : rows.map((row, ri) => (
            <tr key={ri}
              style={{ borderBottom: '1px solid #111', transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#0a0a0a'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {columns.map(col => (
                <td key={col.key} style={{
                  padding: '11px 16px', color: '#999',
                  fontFamily: col.mono ? "'DM Mono', monospace" : 'inherit',
                  fontSize: col.mono ? 11 : 12, whiteSpace: 'nowrap',
                }}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, padding: '14px 0' }}>
      {Array.from({ length: totalPages }, (_, i) => (
        <button key={i} onClick={() => onPage(i)} style={{
          width: 30, height: 30, borderRadius: 7,
          background: i === page ? '#001a12' : 'transparent',
          border: `1px solid ${i === page ? '#00e5a040' : '#1c1c1c'}`,
          color: i === page ? '#00e5a0' : '#444',
          fontSize: 12, cursor: 'pointer', fontFamily: "'DM Mono', monospace",
        }}>{i + 1}</button>
      ))}
    </div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
export function Section({ title, action, children }) {
  return (
    <div style={{ background: '#0d0d0d', border: '1px solid #1c1c1c', borderRadius: 14, overflow: 'hidden', marginBottom: 16 }}>
      {title && (
        <div style={{
          padding: '13px 18px 11px', borderBottom: '1px solid #141414',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 9, color: '#383838', letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace" }}>
            {title.toUpperCase()}
          </span>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// ─── Filter chips ─────────────────────────────────────────────────────────────
export function FilterChips({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
      {options.map(opt => (
        <button key={opt} onClick={() => onChange(opt)} style={{
          background: value === opt ? '#001a12' : '#0d0d0d',
          border: `1px solid ${value === opt ? '#00e5a040' : '#1c1c1c'}`,
          color: value === opt ? '#00e5a0' : '#444',
          borderRadius: 7, padding: '5px 12px', cursor: 'pointer',
          fontSize: 10, fontFamily: "'DM Mono', monospace", letterSpacing: '0.05em',
        }}>{opt}</button>
      ))}
    </div>
  );
}

// ─── Action button ────────────────────────────────────────────────────────────
export function ActionBtn({ icon, color, onClick, title }) {
  const c = SC[color] || { bg: '#111', color: color || '#555' };
  return (
    <button title={title} onClick={onClick} style={{
      background: `${c.color}10`,
      border: `1px solid ${c.color}25`,
      borderRadius: 7, padding: '5px 7px', cursor: 'pointer',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <Icon name={icon} size={13} color={c.color} />
    </button>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
export function ErrorState({ message, onRetry }) {
  return (
    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ color: '#e85c5c', marginBottom: 12 }}>
        <Icon name="warning" size={32} color="#e85c5c" />
      </div>
      <div style={{ color: '#666', fontFamily: "'DM Mono', monospace", fontSize: 13, marginBottom: 16 }}>
        {message}
      </div>
      {onRetry && (
        <button onClick={onRetry} style={{
          background: '#0d0d0d', border: '1px solid #1c1c1c', color: '#666',
          borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontSize: 12,
          fontFamily: "'DM Mono', monospace", display: 'inline-flex', alignItems: 'center', gap: 6,
        }}>
          <Icon name="refresh" size={14} color="#666" /> Retry
        </button>
      )}
    </div>
  );
}

export function LoadingState() {
  return (
    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
      <Spinner size={28} />
      <div style={{ color: '#2a2a2a', fontFamily: "'DM Mono', monospace", fontSize: 11, marginTop: 12 }}>
        Loading…
      </div>
    </div>
  );
}
