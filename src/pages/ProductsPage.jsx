import { useState, useCallback } from 'react';
import { useApi, useMutation } from '../hooks/useApi';
import { products as prodApi, categories as catApi, brands as brandApi } from '../lib/api';
import {
  Badge, Icon, Modal, Field, Input, Select, SearchBar, DataTable,
  Section, FilterChips, ActionBtn, LoadingState, ErrorState,
  Pagination, fmt, fmtDate,
} from '../components/ui/index.jsx';

const EMPTY_FORM = {
  name: '', description: '', price: '', discountPrice: '',
  sku: '', categoryId: '', brandId: '', active: true, featured: false,
};

export default function ProductsPage({ toast }) {
  const [search, setSearch]         = useState('');
  const [page, setPage]             = useState(0);
  const [modal, setModal]           = useState(null); // null | 'new' | product object
  const [form, setForm]             = useState(EMPTY_FORM);
  const [restockModal, setRestock]  = useState(null);
  const [restockQty, setRestockQty] = useState('');

  const { data, loading, error, refetch } = useApi(
    () => prodApi.list({ page, size: 15, query: search || undefined }),
    [page, search],
  );

  const { data: cats } = useApi(() => catApi.list(), []);
  const { data: brnds } = useApi(() => brandApi.list(), []);

  const saveMut    = useMutation(modal?.id
    ? (body) => prodApi.update(modal.id, body)
    : (body) => prodApi.create(body));
  const deleteMut  = useMutation((id) => prodApi.delete(id));
  const restockMut = useMutation((id, qty) => prodApi.restock(id, qty));

  const openNew = () => { setForm(EMPTY_FORM); setModal('new'); };
  const openEdit = (p) => {
    setForm({
      name: p.name, description: p.description || '',
      price: p.price, discountPrice: p.discountPrice || '',
      sku: p.sku || '', categoryId: p.category?.id || '',
      brandId: p.brand?.id || '',
      active: p.active, featured: p.featured,
    });
    setModal(p);
  };

  const handleSave = async () => {
    const body = {
      ...form,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
      categoryId: Number(form.categoryId),
      brandId: form.brandId ? Number(form.brandId) : null,
    };
    const res = await saveMut.mutate(body);
    if (res.success) {
      toast(modal === 'new' ? 'Product created' : 'Product updated', 'success');
      setModal(null); refetch();
    } else {
      toast(res.error, 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Deactivate "${name}"?`)) return;
    const res = await deleteMut.mutate(id);
    if (res.success) { toast('Product deactivated', 'info'); refetch(); }
    else toast(res.error, 'error');
  };

  const handleRestock = async () => {
    const qty = parseInt(restockQty, 10);
    if (!qty || qty < 1) { toast('Enter a valid quantity', 'error'); return; }
    const res = await restockMut.mutate(restockModal.id, qty);
    if (res.success) {
      toast(`Restocked ${restockModal.name} with ${qty} units`, 'success');
      setRestock(null); setRestockQty(''); refetch();
    } else toast(res.error, 'error');
  };

  const setF = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const catOptions  = [{ value: '', label: '— Category —' }, ...(cats || []).map(c => ({ value: c.id, label: c.name }))];
  const brandOptions = [{ value: '', label: '— Brand —' }, ...(brnds || []).map(b => ({ value: b.id, label: b.name }))];

  const rows = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const columns = [
    { key: 'name', label: 'Product', render: (v, row) => (
      <div>
        <div style={{ color: '#eee', fontSize: 12, fontWeight: 500 }}>{v}</div>
        <div style={{ fontSize: 9, color: '#2a2a2a', fontFamily: "'DM Mono', monospace", marginTop: 2 }}>{row.sku}</div>
      </div>
    )},
    { key: 'category', label: 'Category', render: (v) => <span style={{ color: '#555', fontSize: 11 }}>{v?.name || '—'}</span> },
    { key: 'brand',    label: 'Brand',    render: (v) => <span style={{ color: '#555', fontSize: 11 }}>{v?.name || '—'}</span> },
    { key: 'price',    label: 'Price',    mono: true,
      render: (v, row) => (
        <div>
          <div style={{ color: '#00e5a0', fontSize: 12 }}>{fmt(row.effectivePrice ?? v)}</div>
          {row.discountPrice && <div style={{ fontSize: 9, color: '#383838', textDecoration: 'line-through' }}>{fmt(v)}</div>}
        </div>
      )},
    { key: 'inventory', label: 'Stock', render: (v) => {
        const avail = v?.available ?? 0;
        const color = avail === 0 ? '#e85c5c' : v?.lowStock ? '#f5a623' : '#36c96a';
        return <span style={{ color, fontFamily: "'DM Mono', monospace", fontWeight: 600, fontSize: 12 }}>
          {avail === 0 ? 'OUT' : avail}
        </span>;
      }},
    { key: 'active',   label: 'Status',  render: (v) => <Badge label={v ? 'ACTIVE' : 'INACTIVE'} /> },
    { key: 'featured', label: 'Featured', render: (v) => v
        ? <span style={{ fontSize: 10, color: '#f5a623', fontFamily: "'DM Mono', monospace" }}>★ YES</span>
        : <span style={{ color: '#2a2a2a', fontSize: 10 }}>—</span> },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div style={{ display: 'flex', gap: 5 }}>
        <ActionBtn icon="package" color="#5b9cf6" title="Restock"
          onClick={() => { setRestock(row); setRestockQty(''); }} />
        <ActionBtn icon="edit"    color="#5b9cf6" title="Edit"
          onClick={() => openEdit(row)} />
        <ActionBtn icon="trash"   color="#e85c5c" title="Deactivate"
          onClick={() => handleDelete(id, row.name)} />
      </div>
    )},
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={v => { setSearch(v); setPage(0); }}
          placeholder="Search products, SKU, brand…" />
        <button onClick={openNew} style={{
          background: '#001a12', border: '1px solid #00e5a040', color: '#00e5a0',
          borderRadius: 9, padding: '8px 16px', cursor: 'pointer',
          fontSize: 12, fontFamily: "'DM Mono', monospace",
          display: 'flex', alignItems: 'center', gap: 7,
        }}>
          <Icon name="plus" size={14} color="#00e5a0" /> Add Product
        </button>
      </div>

      <Section>
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <>
            <DataTable columns={columns} rows={rows} emptyText="No products found" />
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </>
        )}
      </Section>

      {/* Create / Edit Modal */}
      {modal !== null && (
        <Modal title={modal === 'new' ? 'Add Product' : `Edit — ${modal.name}`} onClose={() => setModal(null)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Product Name"><Input value={form.name} onChange={setF('name')} placeholder="e.g. iPhone 15 Pro Max" /></Field>
            </div>
            <Field label="Price (₦)"><Input value={form.price} onChange={setF('price')} placeholder="850000" type="number" /></Field>
            <Field label="Discount Price (₦)"><Input value={form.discountPrice} onChange={setF('discountPrice')} placeholder="Optional" type="number" /></Field>
            <Field label="SKU"><Input value={form.sku} onChange={setF('sku')} placeholder="APL-IP15PM" /></Field>
            <Field label="Category"><Select value={form.categoryId} onChange={setF('categoryId')} options={catOptions} /></Field>
            <Field label="Brand"><Select value={form.brandId} onChange={setF('brandId')} options={brandOptions} /></Field>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 14, gridColumn: '1 / -1' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: '#888' }}>
                <input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} /> Active
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: '#888' }}>
                <input type="checkbox" checked={form.featured} onChange={e => setForm(p => ({ ...p, featured: e.target.checked }))} /> Featured
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Description">
                <textarea value={form.description} onChange={setF('description')} rows={3}
                  style={{ width: '100%', background: '#0d0d0d', border: '1px solid #222', borderRadius: 8, padding: '9px 12px', color: '#ccc', fontSize: 12, outline: 'none', resize: 'vertical', fontFamily: "'DM Mono', monospace", boxSizing: 'border-box' }} />
              </Field>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button onClick={() => setModal(null)} style={{ flex: 1, background: '#1a1a1a', border: '1px solid #2a2a2a', color: '#666', borderRadius: 8, padding: 10, fontSize: 12, fontFamily: "'DM Mono', monospace", cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSave} disabled={saveMut.loading} style={{ flex: 1, background: '#001a12', border: '1px solid #00e5a040', color: '#00e5a0', borderRadius: 8, padding: 10, fontSize: 12, fontFamily: "'DM Mono', monospace", cursor: saveMut.loading ? 'not-allowed' : 'pointer', opacity: saveMut.loading ? 0.7 : 1 }}>
              {saveMut.loading ? 'Saving…' : 'Save Product'}
            </button>
          </div>
        </Modal>
      )}

      {/* Restock Modal */}
      {restockModal && (
        <Modal title={`Restock — ${restockModal.name}`} onClose={() => setRestock(null)} width={380}>
          <div style={{ marginBottom: 6, fontSize: 11, color: '#555' }}>
            Current stock: <strong style={{ color: '#f5a623' }}>{restockModal.inventory?.available ?? 0} units</strong>
          </div>
          <Field label="Units to Add">
            <Input value={restockQty} onChange={e => setRestockQty(e.target.value)} placeholder="e.g. 50" type="number" />
          </Field>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setRestock(null)} style={{ flex: 1, background: '#1a1a1a', border: '1px solid #2a2a2a', color: '#666', borderRadius: 8, padding: 10, fontSize: 12, fontFamily: "'DM Mono', monospace", cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleRestock} disabled={restockMut.loading} style={{ flex: 1, background: '#001a12', border: '1px solid #00e5a040', color: '#00e5a0', borderRadius: 8, padding: 10, fontSize: 12, fontFamily: "'DM Mono', monospace", cursor: restockMut.loading ? 'not-allowed' : 'pointer' }}>
              {restockMut.loading ? 'Restocking…' : 'Confirm Restock'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
