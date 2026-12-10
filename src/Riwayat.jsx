import { useState } from 'react'
import { fmtTime, isToday, rp } from './lib.js'

export default function Riwayat({ txs, onOpen, onDelete }) {
  const [sel, setSel] = useState(new Set())
  const allOn = txs.length > 0 && txs.every((t) => sel.has(t.no))
  const toggle = (no) =>
    setSel((s) => {
      const n = new Set(s)
      n.has(no) ? n.delete(no) : n.add(no)
      return n
    })
  const remove = () => {
    if (!sel.size) return
    if (confirm(`Hapus ${sel.size} transaksi terpilih dari riwayat? Tidak bisa dibatalkan.`)) {
      onDelete([...sel])
      setSel(new Set())
    }
  }

  const today = txs.filter((t) => isToday(t.time))
  const omzet = today.reduce((s, t) => s + t.total, 0)
  const terjual = today.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0)
  const byMethod = today.reduce((m, t) => ((m[t.method] = (m[t.method] || 0) + t.total), m), {})

  const exportCsv = () => {
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
    const rows = [['No', 'Waktu', 'Item', 'Subtotal', 'Diskon', 'Total', 'Metode']]
    txs.forEach((t) =>
      rows.push([
        t.no,
        t.time,
        t.items.map((i) => `${i.name} x${i.qty}`).join('; '),
        t.subtotal,
        t.discount,
        t.total,
        t.method,
      ]),
    )
    const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `transaksi-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="page">
      <div className="stats">
        <div>
          <span>Omzet hari ini</span>
          <strong className="mono">{rp(omzet)}</strong>
        </div>
        <div>
          <span>Transaksi</span>
          <strong className="mono">{today.length}</strong>
        </div>
        <div>
          <span>Item terjual</span>
          <strong className="mono">{terjual}</strong>
        </div>
        <div>
          <span>Per metode</span>
          <strong className="small">
            {Object.keys(byMethod).length
              ? Object.entries(byMethod).map(([k, v]) => `${k} ${rp(v)}`).join(' · ')
              : '—'}
          </strong>
        </div>
      </div>

      <div className="page-head">
        <h2>Semua transaksi</h2>
        <div className="head-actions">
          {sel.size > 0 && (
            <button className="danger" onClick={remove}>Hapus terpilih ({sel.size})</button>
          )}
          <button onClick={exportCsv} disabled={!txs.length}>Unduh CSV</button>
        </div>
      </div>

      {txs.length === 0 ? (
        <p className="empty">Belum ada transaksi.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th className="chk">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua"
                    checked={allOn}
                    onChange={() => setSel(allOn ? new Set() : new Set(txs.map((t) => t.no)))}
                  />
                </th>
                <th>No</th>
                <th>Waktu</th>
                <th>Item</th>
                <th>Metode</th>
                <th className="r">Total</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((t) => (
                <tr key={t.no} className={'click' + (sel.has(t.no) ? ' picked' : '')} onClick={() => onOpen(t)}>
                  <td className="chk" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" aria-label={`Pilih transaksi ${t.no}`} checked={sel.has(t.no)} onChange={() => toggle(t.no)} />
                  </td>
                  <td className="mono">#{String(t.no).padStart(4, '0')}</td>
                  <td>{fmtTime(t.time)}</td>
                  <td className="clip">{t.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
                  <td>{t.method}</td>
                  <td className="r mono">{rp(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
