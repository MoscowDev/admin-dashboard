import { useState } from 'react';
import { useApi, useMutation } from '../hooks/useApi';
import { users as usersApi } from '../lib/api';
import {
  Badge, StatCard, SearchBar, DataTable, Section,
  FilterChips, ActionBtn, LoadingState, ErrorState,
  Pagination, fmtDate, Icon,
} from '../components/ui/index.jsx';

const FILTERS = ['ALL', 'ACTIVE', 'INACTIVE', 'LOCKED', 'ADMIN'];

export default function UsersPage({ toast }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [page,   setPage]   = useState(0);

  const { data, loading, error, refetch } = useApi(
    () => usersApi.list({ page, size: 15 }),
    [page],
  );

  const lockMut   = useMutation((id) => usersApi.toggleLock(id));
  const enableMut = useMutation((id) => usersApi.enable(id));

  const handleToggleLock = async (user) => {
    const res = await lockMut.mutate(user.id);
    if (res.success) {
      toast(`User ${user.locked ? 'unlocked' : 'locked'}`, user.locked ? 'success' : 'info');
      refetch();
    } else {
      toast(res.error, 'error');
    }
  };

  const handleEnable = async (user) => {
    const res = await enableMut.mutate(user.id);
    if (res.success) {
      toast(`${user.email} account enabled`, 'success');
      refetch();
    } else {
      toast(res.error, 'error');
    }
  };

  const allRows    = data?.content || [];
  const totalPages = data?.totalPages || 0;

  // Client-side filter + search on current page
  const filtered = allRows.filter(u => {
    const matchSearch = !search ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === 'ALL'      ? true :
      filter === 'ACTIVE'   ? u.enabled && !u.locked :
      filter === 'INACTIVE' ? !u.enabled :
      filter === 'LOCKED'   ? u.locked :
      filter === 'ADMIN'    ? u.roles?.includes('ADMIN') :
      true;

    return matchSearch && matchFilter;
  });

  // Summary counts from current page
  const activeCount   = allRows.filter(u => u.enabled && !u.locked).length;
  const lockedCount   = allRows.filter(u => u.locked).length;
  const inactiveCount = allRows.filter(u => !u.enabled).length;
  const adminCount    = allRows.filter(u => u.roles?.includes('ADMIN')).length;

  const columns = [
    {
      key: 'firstName', label: 'User',
      render: (v, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Avatar */}
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: '#1a1a1a', border: '1px solid #222',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13,
            color: '#00e5a0', flexShrink: 0,
          }}>
            {(v || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ color: '#eee', fontSize: 12, fontWeight: 500 }}>
              {v} {row.lastName}
            </div>
            <div style={{ fontSize: 10, color: '#2a2a2a', fontFamily: "'DM Mono', monospace", marginTop: 2 }}>
              {row.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'phoneNumber', label: 'Phone', mono: true,
      render: (v) => (
        <span style={{ fontSize: 11, color: '#555', fontFamily: "'DM Mono', monospace" }}>
          {v || '—'}
        </span>
      ),
    },
    {
      key: 'roles', label: 'Role',
      render: (v) => {
        const role = Array.isArray(v) ? (v.includes('ADMIN') ? 'ADMIN' : 'CUSTOMER') : (v || 'CUSTOMER');
        return <Badge label={role} />;
      },
    },
    {
      key: 'enabled', label: 'Status',
      render: (v, row) => (
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <Badge label={v ? 'ACTIVE' : 'INACTIVE'} />
          {row.locked && <Badge label="LOCKED" />}
        </div>
      ),
    },
    {
      key: 'createdAt', label: 'Joined',
      render: (v) => (
        <span style={{ fontSize: 11, color: '#555' }}>
          {v ? fmtDate(v) : '—'}
        </span>
      ),
    },
    {
      key: 'id', label: 'Actions',
      render: (id, row) => (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {/* Enable button — only shown for disabled users */}
          {!row.enabled && (
            <ActionBtn
              icon="check"
              color="#00e5a0"
              title="Enable account"
              onClick={() => handleEnable(row)}
            />
          )}

          {/* Lock / Unlock */}
          <button
            title={row.locked ? 'Unlock account' : 'Lock account'}
            onClick={() => handleToggleLock(row)}
            style={{
              background: row.locked ? '#001a0d' : '#1f0000',
              border: `1px solid ${row.locked ? '#00e5a025' : '#e85c5c25'}`,
              borderRadius: 7, padding: '5px 7px', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center',
            }}
          >
            <Icon
              name={row.locked ? 'unlock' : 'lock'}
              size={13}
              color={row.locked ? '#00e5a0' : '#e85c5c'}
            />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <StatCard label="Active"   value={activeCount}   icon="check"   color="#00e5a0" />
        <StatCard label="Inactive" value={inactiveCount} icon="users"   color="#f5a623" />
        <StatCard label="Locked"   value={lockedCount}   icon="lock"    color="#e85c5c" />
        <StatCard label="Admins"   value={adminCount}    icon="warning" color="#f5a623" />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name or email…"
        />
        <FilterChips
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
      </div>

      {/* Table */}
      <Section>
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <>
            <DataTable
              columns={columns}
              rows={filtered}
              emptyText="No users found"
            />
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </>
        )}
      </Section>

      {/* Locked users callout */}
      {lockedCount > 0 && !loading && (
        <div style={{
          background: '#160808', border: '1px solid #2a1010',
          borderRadius: 10, padding: '13px 18px',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <Icon name="lock" size={15} color="#e85c5c" />
          <span style={{ fontSize: 12, color: '#7a3030', fontFamily: "'DM Mono', monospace" }}>
            {lockedCount} account{lockedCount > 1 ? 's' : ''} locked on this page —
            click the unlock button to restore access.
          </span>
        </div>
      )}
    </div>
  );
}
