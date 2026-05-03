import { useApi } from '../hooks/useApi';
import { dashboard as dashApi } from '../lib/api';
import {
  StatCard, BarChart, Section, LoadingState, ErrorState, Icon, fmt,
} from '../components/ui/index.jsx';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DashboardPage() {
  const { data, loading, error, refetch } = useApi(() => dashApi.get());

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;
  if (!data)   return null;

  const { revenue, orders, users, inventory } = data;

  // Build chart data from monthly revenue breakdown if available
  const now = new Date();
  const revChart = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { month: MONTHS[d.getMonth()], value: 0 };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        <StatCard label="Total Revenue"   value={fmt(revenue.total)}   sub={`Month: ${fmt(revenue.month)}`} icon="dollar"       color="#00e5a0" />
        <StatCard label="Today's Revenue" value={fmt(revenue.today)}   sub="Last 24 hours"                  icon="transactions"  color="#5b9cf6" />
        <StatCard label="Total Users"     value={fmtNum(users.total)}  sub={`${users.enabled} active`}      icon="users"         color="#f5855c" />
        <StatCard label="Pending Orders"  value={orders.pending}       sub={`${orders.today} new today`}    icon="orders"        color="#f5a623" />
      </div>

      {/* Order pipeline */}
      <Section title="Order Pipeline">
        <div style={{ display: 'flex', gap: 12, padding: '16px 18px' }}>
          {[
            { label: 'Pending',   val: orders.pending,   color: '#f5a623' },
            { label: 'Paid',      val: orders.paid,      color: '#00e5a0' },
            { label: 'Shipped',   val: orders.shipped,   color: '#5b9cf6' },
            { label: 'Cancelled', val: orders.cancelled, color: '#e85c5c' },
          ].map(item => (
            <div key={item.label} style={{
              flex: 1, background: '#111',
              border: `1px solid ${item.color}25`, borderRadius: 10, padding: '14px 16px',
            }}>
              <div style={{ fontSize: 10, color: `${item.color}80`, fontFamily: "'DM Mono', monospace", marginBottom: 6 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: item.color, fontFamily: "'Syne', sans-serif" }}>
                {item.val ?? 0}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Section title="Revenue — 6 Months (₦M)">
          <div style={{ padding: '12px 18px 16px' }}>
            <BarChart
              data={revChart} labelKey="month" valueKey="value"
              color="#00e5a0" height={130}
              formatVal={v => v > 999999 ? `${(v/1000000).toFixed(0)}M` : v}
            />
          </div>
        </Section>
        <Section title="Inventory Status">
          <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Low Stock',    val: inventory.lowStockCount,    color: '#f5a623' },
              { label: 'Out of Stock', val: inventory.outOfStockCount,  color: '#e85c5c' },
            ].map(item => (
              <div key={item.label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#111', border: `1px solid ${item.color}20`,
                borderRadius: 9, padding: '12px 16px',
              }}>
                <span style={{ fontSize: 12, color: '#888' }}>{item.label}</span>
                <span style={{ fontSize: 18, fontWeight: 700, color: item.color, fontFamily: "'Syne', sans-serif" }}>
                  {item.val ?? 0}
                </span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Low stock alert */}
      {inventory.lowStockItems?.length > 0 && (
        <div style={{ background: '#110e00', border: '1px solid #2a2400', borderRadius: 14, padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Icon name="warning" size={16} color="#c8960a" />
            <span style={{ fontSize: 10, color: '#c8960a', fontFamily: "'DM Mono', monospace", letterSpacing: '0.1em' }}>
              LOW STOCK ALERT — {inventory.lowStockCount} PRODUCTS
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {inventory.lowStockItems.map(item => (
              <div key={item.productId} style={{
                background: '#0d0d0d', border: '1px solid #1e1800',
                borderRadius: 8, padding: '10px 14px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontSize: 12, color: '#ccc' }}>{item.productName}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 10, color: '#383838', fontFamily: "'DM Mono', monospace" }}>
                    threshold: {item.threshold}
                  </span>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: '#e5a800',
                    background: '#1e1600', padding: '3px 10px', borderRadius: 7,
                    fontFamily: "'DM Mono', monospace",
                  }}>
                    {item.available} left
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function fmtNum(n) { return Number(n || 0).toLocaleString('en-NG'); }
