# Petualangan Cilik · Alpha v0.1

Petualangan belajar berbahasa Indonesia untuk satu anak usia 6–7 tahun. Lima permainan singkat di Hutan Nusantara, dengan profil lokal, bintang, jeda dan ringkasan untuk orang tua.

Baca [status dan hasil uji](docs/STATUS.md), [arsitektur](docs/ARCHITECTURE.md), [desain](docs/GAME_DESIGN.md), [kurikulum](docs/CURRICULUM.md) dan [rencana](docs/ROADMAP.md).

![Halaman pembuka Petualangan Cilik](docs/images/pembuka.webp)

## Menjalankan aplikasi

Gunakan Node.js 24 dan npm. Dari akar repositori, jalankan perintah berikut.

```sh
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite. Ketuk **Mulai Main**, masukkan nama panggilan, pilih avatar dan buka salah satu wilayah. Untuk mengubah profil, ketuk avatar di peta. Setiap sesi yang dituntaskan dengan tombol **Selesai** memberi satu bintang. Keluar di tengah ronde tidak mengurangi bintang.

## Pengujian dan mode offline

```sh
npm run check
npx playwright install chromium
npm run e2e
npm run preview
```

- `check` menjalankan TypeScript strict, ESLint, Vitest dan build produksi. Playwright menjalankan server preview mandiri pada port 4173. Tutup preview lain di port itu dahulu.
- Pada lingkungan dengan Chromium sistem, ganti instalasi browser dan langkah E2E dengan `CHROMIUM_PATH=/usr/bin/chromium npm run e2e`.
- Untuk mencoba PWA, gunakan build produksi melalui preview di localhost atau HTTPS. Buka saat terhubung lalu tunggu service worker aktif. Putuskan koneksi dan muat ulang di alamat yang sama. Mode dev tidak memasang service worker. Dukungan pemasangan ke layar utama mengikuti browser.
- `wrangler.jsonc` menunjuk ke `dist/` untuk Cloudflare Workers Static Assets. Build hanya menyiapkan berkas lokal.

## Untuk orang tua

- Buka **Orang Tua** dari layar pembuka atau ikon keluarga di peta. Ringkasan menampilkan sesi tuntas dan bintang tiap permainan. Atur jeda otomatis dari sini atau lewat **Pengaturan**. Jeda merupakan pengingat yang dapat dilanjutkan anak. Tidak ada PIN atau batas harian.
- **Cadangkan** menghasilkan JSON berisi nama panggilan, avatar dan hasil sesi. Simpan di tempat pribadi. Untuk berpindah perangkat, pilih **Pulihkan**, cek profil serta jumlah bintang, lalu konfirmasikan. Pemulihan mengganti seluruh profil lokal. Simpan cadangan terbaru sebelum mengganti.
- Progres terikat pada browser, perangkat dan alamat aplikasi, termasuk port. Membersihkan data situs bisa menghapusnya. Bila IndexedDB tidak dapat dibuka, aplikasi memberi peringatan dan tetap mendukung ekspor selama sesi tersebut. Pengaturan suara, gerak dan jeda disimpan terpisah dari cadangan.
- Audio kosakata sintetis dibundel untuk penggunaan offline. Ketuk tombol suara jika pemutaran otomatis dibatasi. Teks tetap tersedia. Tidak ada login, iklan, analitik, atau pengiriman progres ke server.

## Aset

Ilustrasi hutan, logo, peta dan satwa Safari dibuat khusus untuk aplikasi dengan generator gambar. Gambar kecil memakai [Twemoji](https://github.com/jdecked/twemoji) berlisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Nunito dan Lilita One disajikan lokal melalui Fontsource, ikon antarmuka memakai Lucide. Lihat [kredit dan lisensi](public/credits.txt). Audio kata dibuat dengan CMU Flite dan FFmpeg.

## Cloudflare Workers Static Assets

Gunakan akar repositori yang memuat `package.json`, `package-lock.json` dan `wrangler.jsonc` dari commit yang sama. Sebelum perubahan Alpha digabungkan, cabang `main` hanya berisi dokumentasi. Periksa nama cabang dan SHA di log build jika Cloudflare tidak mendeteksi dependensi.

Aktifkan instalasi dependensi termasuk devDependencies dan gunakan Node.js 24. Kolom **Build command** dapat dikosongkan karena `build.command` di `wrangler.jsonc` sudah menjalankan `npm run build` sebelum Wrangler membaca `./dist`. Menambahkan perintah build yang sama di dasbor membuat Vite bekerja dua kali. Folder `dist` tidak perlu dikomit.

Untuk memeriksa konfigurasi dari checkout baru tanpa mengunggah aset, jalankan kedua perintah berikut.

```sh
npm ci
npx wrangler@4.177.0 deploy --dry-run
```

Pastikan log memuat `[custom build] Running: npm run build` dan jumlah berkas yang terbaca dari `dist`. Perintah produksi `npx wrangler deploy` hanya boleh dijalankan setelah persetujuan.
