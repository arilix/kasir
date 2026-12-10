import { useEffect } from 'react'
import { fmtTime, rp } from './lib.js'

export default function Struk({ tx, settings, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal receipt-modal">
        <div className="receipt" id="receipt">
          <div className="center">
            <strong>{settings.name}</strong>
            {settings.company && <div>{settings.company}</div>}
            {settings.address && <div>{settings.address}</div>}
          </div>
          <hr />
          <div className="kv"><span>No</span><span>#{String(tx.no).padStart(4, '0')}</span></div>
          <div className="kv"><span>Waktu</span><span>{fmtTime(tx.time)}</span></div>
          <hr />
          {tx.items.map((i) => (
            <div key={i.id} className="item">
              <div>{i.name}</div>
              <div className="kv">
                <span>{i.qty} × {rp(i.price)}</span>
                <span>{rp(i.qty * i.price)}</span>
              </div>
            </div>
          ))}
          <hr />
          <div className="kv"><span>Subtotal</span><span>{rp(tx.subtotal)}</span></div>
          {tx.discount > 0 && <div className="kv"><span>Diskon</span><span>−{rp(tx.discount)}</span></div>}
          <div className="kv strong"><span>Total</span><span>{rp(tx.total)}</span></div>
          <div className="kv"><span>{tx.method}</span><span>{rp(tx.paid)}</span></div>
          {tx.method === 'Tunai' && <div className="kv"><span>Kembali</span><span>{rp(tx.change)}</span></div>}
          {settings.footer && (
            <>
              <hr />
              <div className="center">{settings.footer}</div>
            </>
          )}
        </div>
        <div className="actions noprint">
          <button onClick={onClose}>Tutup</button>
          <button className="primary" onClick={() => window.print()}>Cetak</button>
        </div>
      </div>
    </div>
  )
}
