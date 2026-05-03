import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { payments as paymentsApi } from '../lib/api';
import {
  Badge, StatCard, SearchBar, DataTable, Section,
  FilterChips, LoadingState, ErrorState,
  Pagination, fmt, fmtDate, fmtTime,
} from '../components/ui/index.jsx';

const FILTERS    = ['ALL', 'SUCCESS', 'FAILED', 'PENDING'];
const PROVIDERS  = ['ALL', 'PAYSTACK', 'FLUTTERWAVE'];

export default function TransactionsPage() {
  const [search,   setSearch]   = useState('');
  const [status,   setStatus]   = useState('ALL');
  const [provider, setProvider] = useState('ALL');
  const [page,     setPage]     = useState(0);

  const { data, loading, error, refetch } = useApi(
    () => paymentsApi.list({
      page, size: 15,
      ...(status   !== 'ALL' ? { status }   : {}),
    }),
    [page, status],
  );

  const allRows = data?.content || [];
  const totalPages = data?.totalPages || 0;

  // Client-side provider + search filter on current page
  const filtered = allRows.filter(t => {
    const matchProvider = provider === 'ALL' || t.provider === provider;
    const matchSearch   = !search ||
      t.internalReference?.toLowerCase().includes(search.toLowerCase()) ||
      t.orderReference?.toLowerCase().includes(search.toLowerCase()) ||
      t.userEmail?.toLowerCase().includes(search.toLowerCase());
    return matchProvider && matchSearch;
  });

  // Summary stats from current page
  const successTotal = allRows
    .filter(t => t.status === 'SUCCESS')
    .reduce((a, t) => a + (t.amount || 0), 0);
  const failedCount    = allRows.filter(t => t.status === 'FAILED').length;
  const paystackCount  = allRows.filter(t => t.provider === 'PAYSTACK').length;
  const flutterwaveCount = allRows.filter(t => t.provider === 'FLUTTERWAVE').length;

  const columns = [
    {
      key: 'internalReference', label: 'Reference', mono: true,
      render: (v) => (
        <span style={{ fontSize: 10, color: '#5b9cf6', fontFamily: "'DM Mono', monospace" }}>
          {v}
        </span>
      ),
    },
    {
      key: 'orderReference', label: 'Order', mono: true,
      render: (v) => (
        <span style={{ fontSize: 10, color: '#383838', fontFamily: "'DM Mono', monospace" }}>
          {v ? v.substring(0, 20) + (v.length > 20 ? '…' : '') : '—'}
        </span>
      ),
    },
    {
      key: 'userEmail', label: 'User',
      render: (v) => (
        <span style={{ fontSize: 11, color: '#666', fontFamily: "'DM Mono', monospace" }}>
          {v || '—'}
        </span>
      ),
    },
    { key: 'provider', label: 'Provider', render: (v) => <Badge label={v} /> },
    { key: 'status',   label: 'Status',   render: (v) => <Badge label={v} /> },
    {
      key: 'amount', label: 'Amount',
      render: (v) => (
        <span style={{ color: '#00e5a0', fontFamily: "'DM Mono', monospace", fontSize: 12 }}>
          {fmt(v)}
        </span>
      ),
    },
    {
      key: 'createdAt', label: 'Date',
      render: (v) => (
        <div style={{ fontSize: 10, color: '#555', fontFamily: "'DM Mono', monospace" }}>
          {fmtDate(v)} {fmtTime(v)}
        </div>
      ),
    },
    {
      key: 'paidAt', label: 'Paid At',
      render: (v) => v ? (
        <div style={{ fontSize: 10, color: '#00e5a0', fontFamily: "'DM Mono', monospace" }}>
          {fmtDate(v)} {fmtTime(v)}
        </div>
      ) : <span style={{ color: '#2a2a2a' }}>—</span>,
    },
    {
      key: 'failureReason', label: 'Failure Reason',
      render: (v) => v ? (
        <span style={{ fontSize: 10, color: '#e85c5c', fontFamily: "'DM Mono', monospace" }}>
          {v}
        </span>
      ) : <span style={{ color: '#2a2a2a' }}>—</span>,
    },
    {
      key: 'retryCount', label: 'Retries', mono: true,
      render: (v) => (
        <span style={{ color: v > 0 ? '#f5a623' : '#2a2a2a', fontFamily: "'DM Mono', monospace", fontSize: 11 }}>
          {v}
        </span>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <StatCard
          label="Collected (this page)"
          value={fmt(successTotal)}
          icon="dollar"
          color="#00e5a0"
        />
        <StatCard
          label="Paystack"
          value={paystackCount}
          sub="transactions"
          icon="transactions"
          color="#00c3f7"
        />
        <StatCard
          label="Flutterwave"
          value={flutterwaveCount}
          sub="transactions"
          icon="transactions"
          color="#f5855c"
        />
        <StatCard
          label="Failed"
          value={failedCount}
          sub="require attention"
          icon="warning"
          color="#e85c5c"
        />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by reference or email…"
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <FilterChips
            options={FILTERS}
            value={status}
            onChange={v => { setStatus(v); setPage(0); }}
          />
          <FilterChips
            options={PROVIDERS}
            value={provider}
            onChange={setProvider}
          />
        </div>
      </div>

      {/* Table */}
      <Section>
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <>
            <DataTable
              columns={columns}
              rows={filtered}
              emptyText="No transactions found"
            />
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </>
        )}
      </Section>

      {/* Failed payments callout */}
      {failedCount > 0 && !loading && (
        <div style={{
          background: '#1f0000', border: '1px solid #3d0000',
          borderRadius: 12, padding: '16px 20px',
          display: 'flex', alignItems: 'flex-start', gap: 12,
        }}>
          <div style={{ flexShrink: 0, marginTop: 1 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e85c5c" strokeWidth="1.8">
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#e85c5c', fontWeight: 600, fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>
              {failedCount} failed payment{failedCount > 1 ? 's' : ''} on this page
            </div>
            <div style={{ fontSize: 11, color: '#5a2020' }}>
              Review failure reasons above. Customers may need to retry via the payment link on their order.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
