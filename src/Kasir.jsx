import { useEffect, useMemo, useRef, useState } from 'react'
import { fmtNum, num, rp } from './lib.js'

export default function Kasir({ products, cart, setCart, onCheckout }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Semua')
  const [discount, setDiscount] = useState(0)
  const [paying, setPaying] = useState(false)
  const search = useRef(null)

  const cats = useMemo(() => ['Semua', ...new Set(products.map((p) => p.category).filter(Boolean))], [products])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return products.filter(
      (p) => (cat === 'Semua' || p.category === cat) && (!s || p.name.toLowerCase().includes(s)),
    )
  }, [products, q, cat])

  const subtotal = cart.reduce((s, l) => s + l.price * l.qty, 0)
  const disc = Math.min(discount, subtotal)
  const total = subtotal - disc

  const add = (p) => {
    if (p.stock === 0) return
    setCart((c) => {
      const line = c.find((l) => l.id === p.id)
      if (line) {
        if (p.stock != null && line.qty >= p.stock) return c
        return c.map((l) => (l.id === p.id ? { ...l, qty: l.qty + 1 } : l))
      }
      return [...c, { id: p.id, name: p.name, price: p.price, qty: 1 }]
    })
  }

  const setQty = (id, qty) => {
    const p = products.find((x) => x.id === id)
    if (p && p.stock != null) qty = Math.min(qty, p.stock)
    setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l))))
  }

  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      if (e.key === '/' && !typing) {
        e.preventDefault()
        search.current?.focus()
      }
      if (e.key === 'F2' && cart.length) {
        e.preventDefault()
        setPaying(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cart.length])

  const onSearchKey = (e) => {
    if (e.key === 'Enter' && list[0]) {
      add(list[0])
      setQ('')
    }
    if (e.key === 'Escape') setQ('')
  }

  return (
    <div className="pos">
      <section className="catalog">
        <div className="tools">
          <input
            ref={search}
            className="search"
            placeholder="Cari produk   ( / )"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onSearchKey}
          />
          <div className="chips">
            {cats.map((c) => (
              <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="empty">Tidak ada produk yang cocok.</p>
        ) : (
          <ul className="items">
            {list.map((p) => (
              <li key={p.id}>
                <button onClick={() => add(p)} disabled={p.stock === 0} style={{ '--c': p.color || '#c9c3b4' }}>
                  <span className="tag">{p.category || 'Lainnya'}</span>
                  <span className="n">{p.name}</span>
                  {p.note && <span className="note">{p.note}</span>}
                  <span className="meta">
                    <span className="price">
                      {p.was > p.price && <s className="was mono">{rp(p.was)}</s>}
                      <span className="mono now">{rp(p.price)}</span>
                    </span>
                    <span className={'stock' + (p.stock != null && p.stock <= 5 ? ' low' : '')}>
                      {p.stock == null ? '' : p.stock === 0 ? 'habis' : `stok ${p.stock}`}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="cart">
        <div className="cart-head">
          <h2>Pesanan</h2>
          {cart.length > 0 && (
            <button className="link" onClick={() => { setCart([]); setDiscount(0) }}>
              Kosongkan
            </button>
          )}
        </div>

        <div className="lines">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <svg viewBox="0 0 48 56" width="44" height="52" aria-hidden="true">
                <path d="M8 14h32l-3.5 36a3 3 0 0 1-3 2.7H14.5a3 3 0 0 1-3-2.7z" fill="#fff" stroke="#1f5f46" strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M10 26h28" stroke="#e07a2f" strokeWidth="2.2" />
                <path d="M10 27h28l-2 22a3 3 0 0 1-3 2.7H15a3 3 0 0 1-3-2.7z" fill="#e9d3b8" />
                <path d="M30 14l3-9 6-2" stroke="#1f5f46" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </svg>
              <p>Belum ada pesanan.<br />Pilih menu di sebelah kiri.</p>
            </div>
          ) : (
            cart.map((l) => (
              <div className="line" key={l.id}>
                <div className="ln">
                  <div>{l.name}</div>
                  <div className="sub mono">
                    {rp(l.price)} × {l.qty}
                  </div>
                </div>
                <div className="qty">
                  <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="Kurangi">−</button>
                  <input
                    value={l.qty}
                    inputMode="numeric"
                    onChange={(e) => setQty(l.id, num(e.target.value))}
                    aria-label="Jumlah"
                  />
                  <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="Tambah">+</button>
                </div>
                <div className="amt mono">{rp(l.price * l.qty)}</div>
              </div>
            ))
          )}
        </div>

        <div className="sum">
          <div className="row">
            <span>Subtotal</span>
            <span className="mono">{rp(subtotal)}</span>
          </div>
          <label className="row">
            <span>Diskon (Rp)</span>
            <input
              className="mono right"
              inputMode="numeric"
              placeholder="0"
              value={fmtNum(discount)}
              onChange={(e) => setDiscount(num(e.target.value))}
            />
          </label>
          <div className="row total">
            <span>Total</span>
            <span key={total} className="mono tick">{rp(total)}</span>
          </div>
          <button className="primary big" disabled={!cart.length} onClick={() => setPaying(true)}>
            Bayar <kbd>F2</kbd>
          </button>
        </div>
      </aside>

      {paying && (
        <Pay
          total={total}
          onCancel={() => setPaying(false)}
          onDone={(r) => {
            onCheckout({ discount: disc, ...r })
            setDiscount(0)
            setPaying(false)
          }}
        />
      )}
    </div>
  )
}

function Pay({ total, onCancel, onDone }) {
  const [method, setMethod] = useState('Tunai')
  const [paid, setPaid] = useState(total)
  const ref = useRef(null)
  const change = paid - total
  const ok = method !== 'Tunai' || paid >= total

  useEffect(() => {
    ref.current?.select()
    const onKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const quick = [...new Set([total, ...[20000, 50000, 100000].filter((v) => v >= total)])]

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault()
          if (ok) onDone({ method, paid })
        }}
      >
        <h2>Pembayaran</h2>
        <div className="due">
          <span>Total tagihan</span>
          <strong className="mono">{rp(total)}</strong>
        </div>

        <div className="seg">
          {['Tunai', 'QRIS'].map((m) => (
            <button type="button" key={m} className={m === method ? 'on' : ''} onClick={() => setMethod(m)}>
              {m}
            </button>
          ))}
        </div>

        {method === 'Tunai' ? (
          <>
            <label className="field">
              <span>Uang diterima</span>
              <input
                ref={ref}
                className="mono"
                inputMode="numeric"
                value={fmtNum(paid)}
                onChange={(e) => setPaid(num(e.target.value))}
              />
            </label>
            <div className="quick">
              {quick.map((v) => (
                <button type="button" key={v} onClick={() => setPaid(v)}>
                  {v === total ? 'Uang pas' : rp(v)}
                </button>
              ))}
            </div>
            <div className={'due change' + (change < 0 ? ' bad' : '')}>
              <span>{change < 0 ? 'Kurang' : 'Kembalian'}</span>
              <strong className="mono">{rp(Math.abs(change))}</strong>
            </div>
          </>
        ) : (
          <p className="hint">Tunjukkan QRIS ke pembeli, lalu selesaikan setelah pembayaran masuk.</p>
        )}

        <div className="actions">
          <button type="button" onClick={onCancel}>Batal</button>
          <button type="submit" className="primary" disabled={!ok}>Selesaikan</button>
        </div>
      </form>
    </div>
  )
}
