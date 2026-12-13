# ur.chillpartner - Meja Pantai - Enhanced v1.1 (rekonstruksi)

Paket lengkap website statis. Ekstrak seluruh isi ZIP ke satu direktori, pertahankan struktur folder. Unggah seluruh isi direktori ke hosting statis yang mendukung HTML, JavaScript dan media lokal. Halaman utama: `index.html`; alternatif tanpa 3D: `lite.html`.

Untuk uji lokal, jalankan `python -m http.server 8000` dari direktori hasil ekstrak, lalu buka `http://localhost:8000/` di browser. Hindari membuka index.html langsung dari file explorer karena modul JS dan pemuatan model dapat dibatasi browser.

## Catatan versi
Paket ini direkonstruksi dari ZIP asli pengguna dan catatan pembaruan Enhanced v1.0/v1.1. Source hasil deployment sebelumnya tidak dapat diambil dari lingkungan sesi ini; paket ini bukan salinan byte-identik dan tidak mengubah deployment sebelumnya. Seluruh aset asli (model, tekstur, font, video, gambar, game) dipertahankan.

- Kartu pembuka, akses karya/kontak, posisi awal, petunjuk dan jeda animasi ambient 3D.
- Filter Klien/Demo, pencarian karya, jumlah hasil dan reset.
- Video detail proyek dan kontrol video manual, termasuk Raga dan Portal di Lite.
- Brief dengan referensi proyek, penyalinan ringkasan dan FAQ; pengunjung mengirim DM sendiri.
- Navigasi mobile, kontras, target sentuh hotspot, fallback Lite sejak loader, dan perbaikan klaim studi kasus.

## Verifikasi dan batasan
Sintaks JavaScript diperiksa dengan Node, referensi aset utama diperiksa, serta integritas ZIP diuji. Pengujian interaktif browser lokal tidak dapat diselesaikan karena akses localhost diblokir oleh lingkungan. Performa WebGL, audio, perangkat fisik, kontrol video, permainan, clipboard dan visual hasil rekonstruksi perlu diuji di browser pengguna. Jeda gerak membekukan waktu animasi ambient, bukan menghentikan seluruh rendering atau navigasi.
