# Kasir MilkyWay

Aplikasi kasir (point of sale) berbasis web untuk MilkyWay, Comterfood Indonesia. Berjalan sepenuhnya di browser, tanpa backend.

## Fitur

- Kasir: cari produk (`/`), filter kategori, keranjang, diskon, pintasan `F2` untuk bayar
- Pembayaran Tunai (uang diterima, kembalian otomatis) dan QRIS
- Struk yang bisa dicetak (lebar 72 mm, untuk printer thermal)
- Kelola produk: tambah, ubah, hapus, harga coret, stok opsional
- Riwayat transaksi, ringkasan omzet hari ini, hapus riwayat terpilih, ekspor CSV
- Pengaturan nama toko, perusahaan, alamat, dan catatan kaki struk
- Login sederhana di sisi browser

## Menjalankan

Butuh Node.js 18 atau lebih baru.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil build di dist/
npm run preview  # coba hasil build
```

## Deploy ke Vercel

1. Import repo ini di <https://vercel.com/new>.
2. Biarkan pengaturan bawaan. Vite terdeteksi otomatis (build `npm run build`, output `dist`).
3. Klik Deploy.

## Struktur

```
src/
  App.jsx      state utama, tab, proses checkout
  Kasir.jsx    layar kasir dan dialog pembayaran
  Produk.jsx   kelola produk dan pengaturan toko
  Riwayat.jsx  riwayat transaksi
  Struk.jsx    tampilan dan cetak struk
  Login.jsx    layar login
  lib.js       helper, data awal menu, hook penyimpanan
  styles.css   seluruh gaya
```

## Catatan

- Data (produk, transaksi, pengaturan) disimpan di `localStorage` per browser dan perangkat. Tidak ada sinkronisasi antar perangkat.
- Login hanya gerbang di sisi klien, bukan keamanan sungguhan. Jangan menyimpan data sensitif di sini.
- Menghapus riwayat tidak mengembalikan stok produk.
- Data awal menu ada di `SEED` pada `src/lib.js`. Setelah mengubahnya, naikkan versi kunci penyimpanan di `src/App.jsx` (`kasir.products.vN`) agar perangkat yang sudah memakai aplikasi memuat data baru.
