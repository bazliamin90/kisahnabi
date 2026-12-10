# Kisah Para Nabi – Aplikasi Ulang Kaji (Bahasa Melayu)

Laman web statik (HTML/CSS/JS sahaja, tanpa pelayan dan tanpa langkah *build*) berdasarkan kitab *Kisah Para Nabi* karya Ibnu Katsir.

## Struktur folder
```
index.html        ← halaman utama (jangan diubah setiap batch)
css/style.css     ← reka bentuk
js/app.js         ← logik aplikasi
js/icons.js       ← ikon seni piksel asli (SVG)
data/manifest.js  ← senarai semua bab (satu-satunya fail yang dikemas kini setiap batch)
data/NN-nama.js   ← satu fail data bagi setiap bab/bahagian
js/pasang.js      ← butang pasang ke peranti & kembali ke atas
img/              ← favicon, ikon aplikasi (PNG) & corak geometri piksel (SVG)
manifest.webmanifest, sw.js ← supaya aplikasi boleh dipasang dan dibuka tanpa Internet
plan.md           ← pelan batch (✓ = siap)
```

## Cuba di komputer
Buka `index.html` terus dalam pelayar (Chrome/Edge/Firefox/Safari). Peta (Leaflet + OpenStreetMap) dan fon Google memerlukan Internet. Bahagian lain berfungsi tanpa Internet.

## Muat naik ke GitHub Pages
1. Log masuk ke GitHub dan klik **New repository**. Beri nama, contohnya `kisah-para-nabi`, pilih **Public**, kemudian klik **Create repository**.
2. Dalam repositori baharu, klik **Add file → Upload files**.
3. Ekstrak fail zip di komputer anda, kemudian seret **semua kandungan** folder `kisah-para-nabi` (index.html, css, js, data, img, plan.md, README.md) ke halaman muat naik. Klik **Commit changes**.
4. Pergi ke **Settings → Pages**. Di bawah *Build and deployment*, pilih **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, kemudian klik **Save**.
5. Tunggu 1–2 minit. Laman anda akan tersedia di `https://NAMA-PENGGUNA.github.io/kisah-para-nabi/`.

### Kemas kini selepas setiap batch
Muat naik semula folder `data/` (fail bab baharu + `manifest.js`) dan `plan.md`. Jika `css/`, `js/`, `img/` atau `index.html` berubah, nota batch akan menyatakannya (contohnya Batch 2 menukar reka bentuk kepada seni piksel, jadi muat naik semula semua fail).

## Pasang ke peranti
Selepas laman dibuka melalui GitHub Pages (alamat `https://…`), tekan butang **pasang** (ikon anak panah ke bawah) di bar atas.
- **Android / komputer (Chrome, Edge):** tetingkap pemasangan akan muncul.
- **iPhone / iPad (Safari):** butang itu memaparkan panduan: Kongsi → Tambah ke Skrin Utama.
Selepas dipasang, bab yang pernah dibuka boleh dibaca tanpa Internet. Pemasangan tidak berfungsi jika `index.html` dibuka terus sebagai fail.

**Mulai Batch 6:** muat naik semula *semua* fail sekali (terdapat fail baharu `manifest.webmanifest`, `sw.js`, `js/pasang.js` dan ikon PNG).

## Data yang disimpan
Kemajuan "sudah baca", skor kuiz dan pilihan mod (cerah ialah lalai) disimpan dalam `localStorage` pelayar pengguna sahaja.
