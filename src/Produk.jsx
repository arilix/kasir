import { useState } from 'react'
import { fmtNum, num, rp, uid } from './lib.js'

const EMPTY = { name: '', price: 0, stock: '', category: '' }

export default function Produk({ products, setProducts, settings, setSettings, onReset }) {
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState(null)

  const submit = (e) => {
    e.preventDefault()
    const item = {
      name: form.name.trim(),
      price: num(form.price),
      stock: String(form.stock).trim() === '' ? null : num(form.stock),
      category: form.category.trim(),
    }
    if (!item.name) return
    if (editing) setProducts(products.map((p) => (p.id === editing ? { ...p, ...item } : p)))
    else setProducts([...products, { id: uid(), ...item }])
    setForm(EMPTY)
    setEditing(null)
  }

  const edit = (p) => {
    setEditing(p.id)
    setForm({ name: p.name, price: p.price, stock: p.stock ?? '', category: p.category })
    window.scrollTo({ top: 0 })
  }

  const remove = (p) => {
    if (confirm(`Hapus "${p.name}"?`)) setProducts(products.filter((x) => x.id !== p.id))
  }

  return (
    <div className="page">
      <div className="page-head">
        <h2>{editing ? 'Ubah produk' : 'Tambah produk'}</h2>
      </div>
      <form className="pform" onSubmit={submit}>
        <label className="field grow">
          <span>Nama</span>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="field">
          <span>Harga (Rp)</span>
          <input
            className="mono"
            inputMode="numeric"
            required
            value={fmtNum(form.price)}
            onChange={(e) => setForm({ ...form, price: num(e.target.value) })}
          />
        </label>
        <label className="field">
          <span>Stok</span>
          <input
            className="mono"
            inputMode="numeric"
            placeholder="tanpa batas"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value.replace(/\D/g, '') })}
          />
        </label>
        <label className="field">
          <span>Kategori</span>
          <input
            list="cats"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
          <datalist id="cats">
            {[...new Set(products.map((p) => p.category).filter(Boolean))].map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <div className="actions">
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm(EMPTY) }}>
              Batal
            </button>
          )}
          <button className="primary">{editing ? 'Simpan' : 'Tambah'}</button>
        </div>
      </form>

      <div className="page-head">
        <h2>Daftar produk <span className="muted">({products.length})</span></h2>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Kategori</th>
              <th className="r">Harga</th>
              <th className="r">Stok</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category || '—'}</td>
                <td className="r mono">{rp(p.price)}</td>
                <td className="r mono">{p.stock == null ? '∞' : p.stock}</td>
                <td className="r">
                  <button className="link" onClick={() => edit(p)}>Ubah</button>
                  <button className="link danger" onClick={() => remove(p)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="page-head">
        <h2>Toko &amp; struk</h2>
      </div>
      <div className="pform">
        <label className="field grow">
          <span>Nama toko</span>
          <input value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} />
        </label>
        <label className="field grow">
          <span>Nama perusahaan</span>
          <input value={settings.company || ''} onChange={(e) => setSettings({ ...settings, company: e.target.value })} />
        </label>
        <label className="field grow">
          <span>Alamat</span>
          <input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
        </label>
        <label className="field grow">
          <span>Catatan kaki struk</span>
          <input value={settings.footer} onChange={(e) => setSettings({ ...settings, footer: e.target.value })} />
        </label>
      </div>

      <div className="danger-zone">
        <span>Data tersimpan di browser ini saja.</span>
        <button
          className="danger"
          onClick={() => confirm('Reset semua produk dan riwayat transaksi ke data awal?') && onReset()}
        >
          Reset data
        </button>
      </div>
    </div>
  )
}
