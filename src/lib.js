import { useCallback, useEffect, useState } from 'react'

export const rp = (n) => 'Rp' + Math.round(n || 0).toLocaleString('id-ID')

export const num = (s) => Number(String(s).replace(/\D/g, '')) || 0

export const fmtNum = (n) => (n ? Number(n).toLocaleString('id-ID') : '')

export const fmtTime = (iso) =>
  new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString()

export const uid = () => Math.random().toString(36).slice(2, 9)

export function useStored(key, initial) {
  const read = () => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  }
  const [box, setBox] = useState(() => ({ key, value: read() }))
  let cur = box
  if (box.key !== key) {
    // kunci berganti (mis. saat hot-reload): baca ulang, jangan tulis data lama ke kunci baru
    cur = { key, value: read() }
    setBox(cur)
  }
  const setValue = useCallback(
    (v) => setBox((b) => ({ key: b.key, value: typeof v === 'function' ? v(b.value) : v })),
    [],
  )
  useEffect(() => {
    localStorage.setItem(cur.key, JSON.stringify(cur.value))
  }, [cur.key, cur.value])
  return [cur.value, setValue]
}

const MILK = '#d6b08a', PANDAN = '#7fb069', MATCHA = '#a9c47a', CHOCO = '#7a4a35'

export const SEED = [
  { id: 'c1', name: 'Orbit Original Cup', note: 'Cup', price: 8000, stock: null, category: 'Cup', color: MILK },
  { id: 'c2', name: 'Pandan Eclipse Cup', note: 'Cup', price: 10000, stock: null, category: 'Cup', color: PANDAN },
  { id: 'c3', name: 'Matcha Mars Cup', note: 'Cup', price: 10000, stock: null, category: 'Cup', color: MATCHA },
  { id: 'c4', name: 'Choconova Cup', note: 'Cup', price: 10000, stock: null, category: 'Cup', color: CHOCO },
  { id: 'k1', name: 'Orbit Original Botol', note: 'Botol 350ml', price: 10000, stock: null, category: 'Botol 350ml', color: MILK },
  { id: 'k2', name: 'Pandan Eclipse Botol', note: 'Botol 350ml', price: 12000, stock: null, category: 'Botol 350ml', color: PANDAN },
  { id: 'k3', name: 'Matcha Mars Botol', note: 'Botol 350ml', price: 12000, stock: null, category: 'Botol 350ml', color: MATCHA },
  { id: 'k4', name: 'Choconova Botol', note: 'Botol 350ml', price: 12000, stock: null, category: 'Botol 350ml', color: CHOCO },
  { id: 'b1', name: 'Bundling Milk Tea', note: 'Orbit Original cup + Cosmic Platter', price: 20000, was: 23000, stock: null, category: 'Bundling', color: MILK },
  { id: 'b2', name: 'Bundling Pandan', note: 'Pandan Eclipse cup + Cosmic Platter', price: 22000, was: 25000, stock: null, category: 'Bundling', color: PANDAN },
  { id: 'b3', name: 'Bundling Matcha', note: 'Matcha Mars cup + Cosmic Platter', price: 22000, was: 25000, stock: null, category: 'Bundling', color: MATCHA },
  { id: 'b4', name: 'Bundling Choconova', note: 'Choconova cup + Cosmic Platter', price: 22000, was: 25000, stock: null, category: 'Bundling', color: CHOCO },
]
