import { Icon } from '../ui/index.jsx';

const PAGE_META = {
  dashboard:    { title: 'Dashboard',    sub: 'Overview of your store' },
  products:     { title: 'Products',     sub: 'Manage your catalogue' },
  orders:       { title: 'Orders',       sub: 'Track and manage orders' },
  transactions: { title: 'Transactions', sub: 'Payment history and monitoring' },
  users:        { title: 'Users',        sub: 'Customer and admin accounts' },
};

export default function Header({ page, onRefresh }) {
  const meta = PAGE_META[page] || {};
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
  }).toUpperCase();

  return (
    <div style={{
      borderBottom: '1px solid #111',
      padding: '16px 28px',
      background: '#060606',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexShrink: 0,
      position: 'sticky',
      top: 0,
      zIndex: 5,
    }}>
      <div>
        <div style={{
          fontSize: 18, fontWeight: 700, color: '#f0f0f0',
          fontFamily: "'Syne', sans-serif",
        }}>
          {meta.title}
        </div>
        <div style={{ fontSize: 10, color: '#2a2a2a', fontFamily: "'DM Mono', monospace", marginTop: 2 }}>
          {meta.sub}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 10, color: '#1e1e1e', fontFamily: "'DM Mono', monospace" }}>
          {today}
        </div>

        {/* Refresh button */}
        <button
          onClick={onRefresh}
          title="Refresh data"
          style={{
            background: '#0d0d0d', border: '1px solid #1c1c1c',
            borderRadius: 8, padding: '7px 9px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#2a2a2a'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#1c1c1c'}
        >
          <Icon name="refresh" size={15} color="#333" />
        </button>

        {/* Notifications */}
        <button
          style={{
            background: '#0d0d0d', border: '1px solid #1c1c1c',
            borderRadius: 8, padding: '7px 9px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}
        >
          <Icon name="bell" size={15} color="#333" />
          <div style={{
            position: 'absolute', top: 5, right: 5,
            width: 6, height: 6, borderRadius: '50%',
            background: '#e85c5c', border: '1px solid #060606',
          }} />
        </button>
      </div>
    </div>
  );
}
