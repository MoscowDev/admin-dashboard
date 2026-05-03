import { Icon } from '../ui/index.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',    icon: 'dashboard' },
  { id: 'products',     label: 'Products',     icon: 'products' },
  { id: 'orders',       label: 'Orders',       icon: 'orders' },
  { id: 'transactions', label: 'Transactions', icon: 'transactions' },
  { id: 'users',        label: 'Users',        icon: 'users' },
];

export default function Sidebar({ active, onNav, collapsed, setCollapsed }) {
  const { user, logout } = useAuth();

  return (
    <div style={{
      width: collapsed ? 62 : 218,
      background: '#060606',
      borderRight: '1px solid #111',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      height: '100vh',
      position: 'sticky',
      top: 0,
      transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1)',
      zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? '20px 0' : '20px 18px',
        borderBottom: '1px solid #111',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        gap: 10,
        minHeight: 64,
      }}>
        {!collapsed && (
          <div>
            <div style={{
              fontSize: 14, fontWeight: 800, fontFamily: "'Syne', sans-serif",
              color: '#00e5a0', letterSpacing: '-0.01em',
            }}>
              ELEC<span style={{ color: '#f0f0f0' }}>STORE</span>
            </div>
            <div style={{ fontSize: 9, color: '#1e1e1e', letterSpacing: '0.15em', marginTop: 2, fontFamily: "'DM Mono', monospace" }}>
              ADMIN CONSOLE
            </div>
          </div>
        )}

        {collapsed && (
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: '#00e5a012', border: '1px solid #00e5a025',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00e5a0' }} />
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#222', padding: 4, lineHeight: 0,
            transform: collapsed ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.22s',
          }}
        >
          <Icon name="chevronRight" size={15} color="#2a2a2a" />
        </button>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '10px 0', overflowY: 'auto' }}>
        {NAV_ITEMS.map(item => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              title={collapsed ? item.label : undefined}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: collapsed ? '11px 0' : '10px 18px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                background: isActive ? '#00120a' : 'transparent',
                border: 'none',
                borderLeft: `2px solid ${isActive ? '#00e5a0' : 'transparent'}`,
                cursor: 'pointer',
                color: isActive ? '#00e5a0' : '#333',
                fontSize: 12,
                fontFamily: "'DM Mono', monospace",
                fontWeight: isActive ? 500 : 400,
                transition: 'all 0.12s',
                textAlign: 'left',
                letterSpacing: '0.02em',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = '#555'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = '#333'; }}
            >
              <Icon
                name={item.icon}
                size={16}
                color={isActive ? '#00e5a0' : '#2a2a2a'}
              />
              {!collapsed && item.label}
            </button>
          );
        })}
      </nav>

      {/* Footer — user info + logout */}
      <div style={{
        padding: collapsed ? '14px 0' : '14px 16px',
        borderTop: '1px solid #111',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        gap: 10,
        minHeight: 60,
      }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: '#1a1a1a', border: '1px solid #222',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12,
              color: '#f5a623', flexShrink: 0,
            }}>
              {(user?.firstName || 'A').charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11, color: '#bbb', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div style={{ fontSize: 9, color: '#1e1e1e', letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace" }}>
                ADMINISTRATOR
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          title="Sign out"
          style={{
            background: 'none', border: '1px solid #1a1a1a',
            borderRadius: 7, padding: '6px 8px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#e85c5c30'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#1a1a1a'}
        >
          <Icon name="logout" size={14} color="#333" />
        </button>
      </div>
    </div>
  );
}
