import { useState } from 'react'
import { SEED, useStored } from './lib.js'
import Kasir from './Kasir.jsx'
import Produk from './Produk.jsx'
import Riwayat from './Riwayat.jsx'
import Struk from './Struk.jsx'
import Login from './Login.jsx'

const TABS = [
  ['kasir', 'Kasir'],
  ['produk', 'Produk'],
  ['riwayat', 'Riwayat'],
]

export default function App() {
  const [tab, setTab] = useState('kasir')
  const [products, setProducts] = useStored('kasir.products.v6', SEED)
  const [txs, setTxs] = useStored('kasir.txs.v6', [])
  const [settings, setSettings] = useStored('kasir.settings.v6', {
    name: 'MilkyWay',
    company: 'Comterfood Indonesia',
    address: 'IG @milkyway.eclipse · 0823-3359-1350',
    footer: 'Terima kasih',
  })
  const [authed, setAuthed] = useStored('kasir.auth', false)
  const [cart, setCart] = useState([])
  const [receipt, setReceipt] = useState(null)

  const checkout = ({ discount, method, paid }) => {
    const subtotal = cart.reduce((s, l) => s + l.price * l.qty, 0)
    const total = Math.max(0, subtotal - discount)
    const no = txs.reduce((m, t) => Math.max(m, t.no), 0) + 1
    const tx = {
      no,
      time: new Date().toISOString(),
      items: cart.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      subtotal,
      discount,
      total,
      method,
      paid: method === 'Tunai' ? paid : total,
      change: method === 'Tunai' ? paid - total : 0,
    }
    setTxs([tx, ...txs])
    setProducts(
      products.map((p) => {
        const l = cart.find((c) => c.id === p.id)
        return l && p.stock != null ? { ...p, stock: Math.max(0, p.stock - l.qty) } : p
      }),
    )
    setCart([])
    setReceipt(tx)
  }

  if (!authed) return <Login onLogin={() => setAuthed(true)} />

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">{settings.name}{settings.company && <span className="muted"> · {settings.company}</span>}</div>
        <nav>
          {TABS.map(([k, label]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {label}
              {k === 'kasir' && cart.length > 0 && <span key={cart.length} className="count">{cart.length}</span>}
            </button>
          ))}
        </nav>
        <button className="logout" onClick={() => confirm('Keluar dari kasir?') && setAuthed(false)}>Keluar</button>
      </header>

      <main>
        {tab === 'kasir' && (
          <Kasir products={products} cart={cart} setCart={setCart} onCheckout={checkout} />
        )}
        {tab === 'produk' && (
          <Produk
            products={products}
            setProducts={setProducts}
            settings={settings}
            setSettings={setSettings}
            onReset={() => {
              setProducts(SEED)
              setTxs([])
              setCart([])
            }}
          />
        )}
        {tab === 'riwayat' && <Riwayat txs={txs} onOpen={setReceipt} onDelete={(nos) => setTxs(txs.filter((t) => !nos.includes(t.no)))} />}
      </main>

      {receipt && <Struk tx={receipt} settings={settings} onClose={() => setReceipt(null)} />}
    </div>
  )
}
