import { useState, useCallback } from 'react';
import { useApi, useMutation } from '../hooks/useApi';
import { orders as ordersApi } from '../lib/api';
import {
  Badge, Icon, Modal, SearchBar, DataTable, Section,
  FilterChips, ActionBtn, LoadingState, ErrorState,
  Pagination, fmt, fmtDate, fmtTime,
} from '../components/ui/index.jsx';

const STATUSES = ['ALL', 'PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const TRANSITIONS = {
  PENDING:   ['PAID', 'CANCELLED'],
  PAID:      ['SHIPPED', 'REFUNDED'],
  SHIPPED:   ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED:  [],
};

export default function OrdersPage({ toast }) {
  const [search, setSearch]     = useState('');
  const [status, setStatus]     = useState('ALL');
  const [page, setPage]         = useState(0);
  const [selected, setSelected] = useState(null);

  const { data, loading, error, refetch } = useApi(
    () => ordersApi.list({
      page, size: 15,
      ...(status !== 'ALL' ? { status } : {}),
    }),
    [page, status],
  );

  const updateMut = useMutation((id, newStatus) => ordersApi.updateStatus(id, newStatus));

  const handleStatusUpdate = async (orderId, newStatus) => {
    const res = await updateMut.mutate(orderId, newStatus);
    if (res.success) {
      toast(`Order status updated to ${newStatus}`, 'success');
      setSelected(null);
      refetch();
    } else {
      toast(res.error, 'error');
    }
  };

  const rows = data?.content || [];
  const totalPages = data?.totalPages || 0;

  // Client-side search filter on already-fetched page
  const filtered = search
    ? rows.filter(o =>
        o.reference?.toLowerCase().includes(search.toLowerCase()) ||
        o.user?.email?.toLowerCase().includes(search.toLowerCase()))
    : rows;

  const columns = [
    {
      key: 'reference', label: 'Reference', mono: true,
      render: (v) => (
        <span style={{ fontSize: 10, color: '#00e5a0', fontFamily: "'DM Mono', monospace" }}>
          {v}
        </span>
      ),
    },
    {
      key: 'user', label: 'Customer',
      render: (v) => (
        <div>
          <div style={{ color: '#eee', fontSize: 12 }}>{v?.firstName} {v?.lastName}</div>
          <div style={{ fontSize: 10, color: '#2a2a2a', fontFamily: "'DM Mono', monospace", marginTop: 2 }}>
            {v?.email}
          </div>
        </div>
      ),
    },
    { key: 'status', label: 'Status', render: (v) => <Badge label={v} /> },
    {
      key: 'total', label: 'Total',
      render: (v) => (
        <span style={{ color: '#00e5a0', fontFamily: "'DM Mono', monospace", fontSize: 12 }}>
          {fmt(v)}
        </span>
      ),
    },
    {
      key: 'items', label: 'Items',
      render: (v) => (
        <span style={{ color: '#555', fontFamily: "'DM Mono', monospace" }}>
          {Array.isArray(v) ? v.length : v}
        </span>
      ),
    },
    {
      key: 'createdAt', label: 'Date',
      render: (v) => (
        <div>
          <div style={{ fontSize: 11, color: '#888' }}>{fmtDate(v)}</div>
          <div style={{ fontSize: 10, color: '#383838', fontFamily: "'DM Mono', monospace" }}>{fmtTime(v)}</div>
        </div>
      ),
    },
    {
      key: 'id', label: 'Actions',
      render: (id, row) => (
        <ActionBtn
          icon="eye" color="#5b9cf6" title="View & update"
          onClick={() => setSelected(row)}
        />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: 'Pending',   color: '#f5a623', key: 'pending' },
          { label: 'Paid',      color: '#00e5a0', key: 'paid' },
          { label: 'Shipped',   color: '#5b9cf6', key: 'shipped' },
          { label: 'Cancelled', color: '#e85c5c', key: 'cancelled' },
        ].map(item => (
          <div
            key={item.label}
            onClick={() => { setStatus(item.label.toUpperCase()); setPage(0); }}
            style={{
              background: '#0d0d0d', border: `1px solid ${item.color}25`,
              borderRadius: 10, padding: '12px 16px', cursor: 'pointer',
              transition: 'border-color 0.15s',
            }}
          >
            <div style={{ fontSize: 10, color: `${item.color}80`, fontFamily: "'DM Mono', monospace", marginBottom: 5 }}>
              {item.label.toUpperCase()}
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: item.color, fontFamily: "'Syne', sans-serif" }}>
              {data?.content?.filter(o => o.status === item.label.toUpperCase()).length ?? '—'}
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBar
          value={search}
          onChange={v => { setSearch(v); }}
          placeholder="Search by reference or email…"
        />
        <FilterChips
          options={STATUSES}
          value={status}
          onChange={v => { setStatus(v); setPage(0); }}
        />
      </div>

      {/* Table */}
      <Section>
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <>
            <DataTable
              columns={columns}
              rows={filtered}
              emptyText="No orders found"
            />
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </>
        )}
      </Section>

      {/* Order detail modal */}
      {selected && (
        <Modal
          title={`Order — ${selected.reference}`}
          onClose={() => setSelected(null)}
          width={540}
        >
          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              ['Customer', `${selected.user?.firstName ?? ''} ${selected.user?.lastName ?? ''}`.trim() || '—'],
              ['Email',    selected.user?.email || '—'],
              ['Date',     `${fmtDate(selected.createdAt)} ${fmtTime(selected.createdAt)}`],
              ['Subtotal', fmt(selected.subtotal)],
              ['Shipping', fmt(selected.shippingFee)],
              ['Tax',      fmt(selected.tax)],
              ['Total',    fmt(selected.total)],
              ['Address',  selected.shippingAddress || '—'],
            ].map(([k, v]) => (
              <div key={k} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '9px 0', borderBottom: '1px solid #141414',
              }}>
                <span style={{ fontSize: 10, color: '#383838', fontFamily: "'DM Mono', monospace" }}>{k}</span>
                <span style={{ fontSize: 12, color: '#ccc', maxWidth: 280, textAlign: 'right' }}>{v}</span>
              </div>
            ))}

            {/* Status */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '9px 0', borderBottom: '1px solid #141414',
            }}>
              <span style={{ fontSize: 10, color: '#383838', fontFamily: "'DM Mono', monospace" }}>Status</span>
              <Badge label={selected.status} />
            </div>

            {/* Order items */}
            {selected.items?.length > 0 && (
              <div style={{ marginTop: 16, marginBottom: 4 }}>
                <div style={{ fontSize: 9, color: '#383838', letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace", marginBottom: 10 }}>
                  ORDER ITEMS
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selected.items.map((item, i) => (
                    <div key={i} style={{
                      background: '#111', border: '1px solid #1c1c1c',
                      borderRadius: 8, padding: '10px 14px',
                      display: 'flex', justifyContent: 'space-between',
                    }}>
                      <div>
                        <div style={{ fontSize: 12, color: '#ccc' }}>{item.productName}</div>
                        <div style={{ fontSize: 10, color: '#383838', fontFamily: "'DM Mono', monospace", marginTop: 2 }}>
                          qty: {item.quantity} × {fmt(item.unitPrice)}
                        </div>
                      </div>
                      <div style={{ fontSize: 13, color: '#00e5a0', fontFamily: "'DM Mono', monospace", alignSelf: 'center' }}>
                        {fmt(item.subtotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment info */}
            {selected.payment && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 9, color: '#383838', letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace", marginBottom: 8 }}>
                  PAYMENT
                </div>
                <div style={{
                  background: '#111', border: '1px solid #1c1c1c',
                  borderRadius: 8, padding: '10px 14px',
                  display: 'flex', gap: 12, alignItems: 'center',
                }}>
                  <Badge label={selected.payment.provider} />
                  <Badge label={selected.payment.status} />
                  {selected.payment.status === 'PENDING' && selected.payment.authorizationUrl && (
                    <a
                      href={selected.payment.authorizationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 10, color: '#5b9cf6', fontFamily: "'DM Mono', monospace", marginLeft: 'auto' }}
                    >
                      Payment link →
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Status update buttons */}
            {TRANSITIONS[selected.status]?.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 9, color: '#383838', letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace", marginBottom: 10 }}>
                  UPDATE STATUS
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {TRANSITIONS[selected.status].map(newStatus => (
                    <button
                      key={newStatus}
                      onClick={() => handleStatusUpdate(selected.id, newStatus)}
                      disabled={updateMut.loading}
                      style={{
                        padding: '8px 18px', borderRadius: 8, cursor: 'pointer',
                        fontSize: 11, fontFamily: "'DM Mono', monospace",
                        background: '#111', border: '1px solid #2a2a2a',
                        color: '#ccc', opacity: updateMut.loading ? 0.5 : 1,
                      }}
                    >
                      → {newStatus}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
