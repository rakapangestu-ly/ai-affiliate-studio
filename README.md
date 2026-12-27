# AI Affiliate Studio

Generator paket konten affiliate yang jalan **100% lokal di browser** — gratis, tanpa API key, tanpa server, tanpa biaya. Data produk dan link affiliate hanya tersimpan di `localStorage` browser kamu sendiri.

## Fitur

- **Beranda** dengan menu Product Hunter, Analisis, Ide Konten, Database (navigasi bawah di HP)
- **Product Hunter**: cari + filter kategori/komisi/harga, urutkan skor/komisi/harga/terjual
- **Detail & Analisis Produk**: skor peluang 0–100 dari rating, penjualan, komisi, harga, persaingan + alasannya
- **Ide Konten** Video/Foto/Live per produk, klik untuk mengisi generator
- **Database**: simpan produk, favorit, tambah produk aslimu, export/import JSON
- **Pengaturan**: workspace & platform utama, backup, bagikan, bantuan, reset data
- **5 hook** untuk 3 detik pertama video
- **Script per adegan** dengan timestamp (30 / 45 / 60 detik): hook → masalah → demo → kekurangan jujur → CTA
- **Caption per platform**: Facebook Reel, TikTok, YouTube Shorts, Instagram Reel, Threads
- **Komentar tersemat** berisi link affiliate + **teks thumbnail**
- **Kalkulator estimasi komisi**: views → klik (CTR) → order (CVR) → komisi
- **Skor kesiapan campaign** dari kelengkapan bahan (bukan prediksi viral)
- **Library campaign** per workspace/channel (pisahkan akun supaya tidak tercampur), cari, buka lagi, export **JSON / CSV**
- **Checklist posting & verifikasi**: kelayakan program, tes 1 produk dulu, jalur Monetisasi → Kemitraan afiliasi untuk Reel Facebook baru, permukaan link yang bisa diklik, label AI, verifikasi kartu produk + dashboard komisi setelah tayang
- **Prompt AI lanjutan** siap salin untuk memoles paket ini di AI favoritmu

## Cara pakai

1. Buka `index.html` di browser (atau versi GitHub Pages bila sudah diaktifkan), atau tekan **Isi contoh** untuk lihat hasil dalam 5 detik.
2. Isi nama produk, harga, komisi, link, target penonton, masalah, manfaat, dan bukti/demo.
3. Tekan **Buat paket konten**, salin bagian yang dibutuhkan, simpan ke library.

Jalankan lokal dengan server statis apa pun, misalnya:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Tes

```bash
node --test tests/core.test.js
```

## Catatan jujur

- Katalog bawaan adalah **data contoh untuk latihan**, bukan data live Shopee/TikTok (tidak ada API gratis resminya). Tambahkan produk aslimu di Database dan cek harga/komisi terakhir di platform.
- Generator ini berbasis template pintar lokal, bukan model AI berbayar — itu sebabnya gratis dan datamu tidak keluar dari browser. Gunakan tombol **Salin prompt AI lanjutan** bila ingin hasil dipoles AI eksternal.
- Estimasi komisi adalah hitungan kasar untuk membandingkan produk, **bukan janji penghasilan**.
- Selalu cek kelayakan program affiliate akunmu dan verifikasi produk/link benar-benar tampil serta tercatat di dashboard komisi setelah konten tayang.

## Lisensi

MIT — bebas dipakai dan dimodifikasi.
