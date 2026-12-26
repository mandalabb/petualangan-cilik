# Status Alpha v0.1

1. Selesai — pemeriksaan repositori kosong dan panduan dasar. Belum ada kode untuk diuji.

2. Selesai — instalasi, konfigurasi Vite, React, TypeScript strict, Vitest, Playwright, PWA, Workers Static Assets. Typecheck dan lint konfigurasi lulus. Build dan pengujian aplikasi menunggu integrasi.

3. Selesai — komponen pembuka, profil, avatar, peta dua orientasi, lima wilayah, ikon PWA 192 dan 512 px. Typecheck dan lint lulus. Belum ada uji interaksi.

4. Selesai — engine ronde, bintang, IndexedDB, preferensi, migrasi, audio. Typecheck, lint dan 11 uji Vitest lulus termasuk transaksi bersamaan dan rollback.

5. Selesai — lima modul permainan, registry, bank materi dan contoh visual. Typecheck, lint dan 20 uji Vitest lulus termasuk dek dan bank soal acak.

6. Selesai — seluruh layar terhubung. npm run check lulus dengan 20 uji dan build PWA (52 berkas precache).

7. Selesai — Playwright awal 12/12 pada Chromium desktop, tablet dan HP. Pemeriksaan visual pembuka, profil, peta dan apel pada enam ukuran. Audio Inggris kini memakai MP3 lokal. Tombol mulai menunggu pembacaan profil.

8. Selesai — 15/15 uji Playwright setelah penambahan audio offline. Penyimpanan kini menangani pembukaan terblokir dan transaksi gagal. Safari memakai ilustrasi satwa khusus. npm ci lulus.

9. Selesai — verifikasi akhir dari instalasi bersih di checkpoint kode `d385aad`. Tugas lanjutan memeriksa ulang cabang dan hasil uji, meninjau tampilan Safari terbaru dan menyelesaikan dokumentasi.

## Hasil akhir

**Alpha v0.1 selesai dan siap ditinjau di cabang `codex/alpha-v0.1`.** Repositori semula kosong. Commit awal `4f149b9` diperlukan sebagai dasar perbandingan untuk pull request dan hanya berisi dokumentasi di `main`. Tidak ada merge atau deployment.

| Pemeriksaan | Hasil |
| --- | --- |
| npm ci | Lulus pada Node 24.22.3 dan npm 11.19.1. Ada peringatan dependensi transitif glob dari Workbox dan skrip instalasi esbuild |
| TypeScript strict dan ESLint | Lulus |
| Vitest | 20/20 lulus, termasuk migrasi, penolakan data rusak, penulisan bersamaan, reward, bank soal dan dek |
| Vite dan PWA | Build lulus. Service worker menyiapkan 65 entri dengan ukuran total sekitar 2,64 MiB |
| Playwright Chromium 156 | 21/21 lulus. Tujuh skenario pada 1440×900, 768×1024 dan 375×812 |
| Pemeriksaan visual | Pembuka, profil, peta dan apel pada enam ukuran termasuk 320×568 dan 740×360. Empat permainan lain dan ruang orang tua juga diperiksa pada 360×740 |

Skenario browser mencakup pembuatan dan perubahan profil, avatar, lima permainan, bantuan, bintang, pengaturan, jeda manual dan otomatis, backup, pembatalan pemulihan, impor berkas salah dan migrasi cadangan lama. Pengujian offline memutus jaringan setelah service worker aktif, memuat ulang halaman, membuka permainan, menyimpan hasil dan memutar ulang audio Inggris. Ketika IndexedDB diblokir, permainan dan ekspor masih berfungsi dalam sesi tersebut.

**Sedang dikerjakan** — tidak ada implementasi Alpha v0.1 yang tertunda.

**Belum diuji** — perangkat fisik, browser Safari dan Firefox, pemasangan PWA di layar utama dan penilaian materi bersama anak serta pendamping. Jeda bersifat pengingat. Data tidak disinkronkan antarperangkat. Cloudflare hanya memiliki konfigurasi aset statis dan belum diuji lewat deployment.

**Berikutnya** — setelah review, ikuti [roadmap](ROADMAP.md) jika pengembangan tahap selanjutnya diminta. Hindari mengulangi implementasi Alpha v0.1.

## Perbaikan build Cloudflare Workers

Wrangler kini memanggil `npm run build` sebelum membaca aset. Verifikasi pada salinan Git bersih tanpa `dist` menggunakan `npm ci --offline` dari cache dan Wrangler 4.177.0 dengan `deploy --dry-run` berhasil membuat `dist/index.html` dan membaca 69 berkas. Pemeriksaan tipe, lint, build, 20/20 uji unit dan 21/21 uji Playwright lulus kembali.

Konfigurasi hanya berlaku jika Cloudflare mengambil cabang dan direktori yang memuat aplikasi. Cabang `main` saat verifikasi masih berisi dokumentasi. Belum ada perubahan pengaturan Cloudflare, penggabungan ke main atau deployment produksi.

## Alpha v0.3

1. Baseline `f441a3f` dari cabang Alpha v0.1. Instalasi bersih, tipe, lint, 20 uji unit dan build lulus. Audit awal menemukan empat entri moderat pada rantai build PWA.
2. Mixer, efek, audio berdasarkan layar, narasi lokal jika tersedia, dan transisi dengan reduced motion. Musik pembuka orisinal terkompresi. Musik lain mengikuti ketersediaan manifest.
3. Skema v3 dan modul XP, koin, misi dan transaksi hadiah mulai terhubung. Misi harian, wilayah, permainan, kemampuan, dan dunia nyata berbasis catatan sesi atau pencatatan anak.
4. Markas dengan album, toko, inventaris, dekorasi, aksesori, ensiklopedia dan tiga jenis peliharaan. Verifikasi integrasi dilanjutkan setelah navigasi dan registry baru.
5. Registry lazy dan pemilih wilayah untuk 15 permainan. Mekanisme baru mencakup urutan, pembayaran koin, labirin, pola, ejaan dengan tap atau seret, warna dengan audio, simulasi dan pemasangan kategori. Typecheck dan lint lulus setelah integrasi.
6. Sesi mencatat jawaban pertama, percobaan, bantuan, durasi dan tingkat secara terpisah tiap permainan. Daftar rekomendasi mengikuti sesi terbaru dan dapat diganti sebelum mulai bermain.
7. Dashboard dengan statistik, riwayat, batas harian, kategori, dan PIN lokal opsional. Sesi yang ditinggalkan lewat peta tetap mencatat waktu tanpa memberi hadiah.
8. PWA menampilkan status siap offline dan pilihan untuk memuat versi baru. Lazy loading menggunakan berkas yang dipra-cache saat pemasangan.
9. Uji unit progres, XP, klaim, inventaris, rekomendasi dan pembentukan soal ditambahkan. Audit bersih dengan override `glob@14.0.9` terbatas pada Workbox. Firefox dan WebKit tidak terpasang karena CDN merespons HTTP 403. Suite Chromium lengkap dicatat di bawah.

### Verifikasi akhir Alpha v0.3

| Pemeriksaan | Hasil |
| --- | --- |
| Node.js dan instalasi | Node.js 24.22.3. `npm ci` lulus dari lockfile versi baru |
| Pemeriksaan tipe dan lint | Lulus |
| Vitest | 29/29 lulus |
| Playwright Chromium 156 | 33/33 lulus pada desktop 1440×900, tablet 768×1024, dan HP 375×812 |
| Audit dependensi | 0 kerentanan yang dilaporkan setelah override Workbox |
| Build Vite dan PWA | `dist` sekitar 3,73 MiB. Workbox menyiapkan 94 entri sebesar 3.787,35 KiB. JS awal 269,34 kB atau 86,54 kB gzip |
| Aset audio | Sekitar 1,03 MiB untuk musik, ambience, dan kosakata Inggris |
| Cloudflare | Wrangler 4.177.0 dry-run dari salinan bersih berhasil membuat build dan membaca 99 berkas |

Suite menguji penyelesaian 15 permainan, hadiah sesi, Markas dan adopsi, pembelian dan pemasangan aksesori, klaim misi, preferensi suara, serta progres dan audio offline. Pemeriksaan tambahan Chromium memverifikasi batas harian setelah reload dan pembatasan wilayah. Peta, Markas, serta Labirin diperiksa pada tiga ukuran layar. Simulasi pembaruan dari build Alpha v0.1 ke v0.3 pada origin yang sama mempertahankan profil dan bintang di IndexedDB. Tombol pembaruan PWA berhasil mengaktifkan service worker baru dan memuat ulang aplikasi.

Firefox dan WebKit masih belum terverifikasi karena CDN Playwright menolak unduhan dengan HTTP 403. Narasi Indonesia bergantung pada suara lokal browser. Petunjuk dan motivasi selalu tersedia dalam teks. Durasi ronde dapat hilang bila tab ditutup paksa sebelum sesi tercatat. Batas dan PIN perangkat juga mengikuti penyimpanan lokal.

Draft PR #2 menargetkan cabang Alpha v0.1 sebagai baseline review. Build produksi aktif menunggu persetujuan pemilik.

## Alpha v0.3.1

- Color Adventure memakai swatch dari bank soal. Uji computed style memeriksa warna sRGB, perbedaan antar pilihan, serta `background-image: none` sebelum dan sesudah jawaban.
- Ilmuwan Cilik memakai enam ilustrasi WebP lokal untuk benda yang didefinisikan secara spesifik. Benda tampak sebelum uji, bergerak dengan transform, dan mencapai permukaan atau dasar sesuai hasil. Penjelasan tersedia juga setelah tebakan yang keliru.
- Dua puluh satu MP3 Indonesia mencakup 15 petunjuk permainan, jawaban tepat, ajakan mencoba lagi, tiga motivasi, dan penyelesaian misi. Rekaman sintetis lokal memakai eSpeak NG. Volume narasi, mute, ducking dan fallback teks tetap tersedia.
- Audit Chromium memeriksa tangkapan layar kelima wilayah dan 15 permainan. Ilustrasi kecil di pola, ejaan, labirin, belanja, tubuh, pilah sampah dan habitat memakai berkas lokal. Kontrol hasil permainan muat tanpa gulir pada 375×812 dan 320×640.
- Latar permainan dan hasil diburamkan ketika aset dibuat. Seimbang memakai WebP berskala kecil, bayangan sederhana dan konfeti terbatas. Lite memakai latar polos dan gerakan dekoratif minimal. Kualitas Tinggi mempertahankan bayangan dan dekorasi tambahan. Pilihan mode tersimpan di perangkat.
- Tombol layar penuh pada beranda, peta, dan permainan mengikuti status Fullscreen API. Mode fokus merapatkan tata letak saat browser menolak atau tidak mendukung API. Perubahan mode tidak memuat ulang permainan.
- Audio Manager memakai maksimal dua pemutar loop dan satu pemutar MP3 narasi yang digunakan ulang. Listener narasi dilepas saat klip berakhir atau diganti. Loop dan konteks efek dijeda saat halaman disembunyikan.
- `wrangler.jsonc` mempertahankan konfigurasi Preview dari `a11f483`. Format IndexedDB, backup, dan ID permainan tetap sama.

### Pengujian gabungan

- `npm run check` lulus untuk TypeScript, ESLint, 30 uji unit dan build produksi. Build sekitar 4,24 MiB. Service worker memuat 143 entri precache.
- Playwright Chromium desktop, tablet, dan mobile mencakup 46 skenario yang berlaku. Suite awal meluluskan 44 dan menemukan dua pengujian yang membaca gerbong sebelum komponen lazy tampil. Pengujian ulang setelah memperbaiki penantian meluluskan keduanya, serta skenario grafis dan fullscreen di build terakhir. Dua uji fullscreen native khusus desktop dilewati pada proyek tablet dan mobile. Mode fokus diuji di ketiga ukuran.
- Tangkapan layar build gabungan mencakup semua 15 permainan pada 1440×900 dan 375×812, keadaan sebelum/sesudah uji benda, serta layar hasil. Pemeriksaan akhir pada 320×640 memastikan tombol peta, lencana wilayah, dan tombol hasil terlihat.
- Kelima kategori narasi benar-benar memutar MP3 setelah jaringan diputus. Pengujian reguler juga memeriksa bahwa mute menghentikan audio dan musik kembali ke volume awal setelah narasi.
- Simulasi pembaruan Alpha v0.3 ke v0.3.1 pada origin yang sama mempertahankan profil dan bintang. Service worker baru dapat diaktifkan melalui tombol pembaruan. Alamat Preview yang berbeda memiliki penyimpanan browser terpisah.
- Delapan siklus ulang membuka petunjuk, permainan, lalu kembali ke peta. Setelah pengumpulan sampah, jumlah pemutar Audio Manager tetap 3, node DOM tetap 138, dan tidak ada listener pemutaran yang tersisa pada ketiga pemutar di peta. Semua media berhenti ketika halaman ditandai tersembunyi. Ini pemeriksaan terarah, tanpa pengukuran penggunaan memori jangka panjang.

### Profil performa

Playwright dan Chrome DevTools Protocol, Chromium headless, viewport 375×812, DPR 2, throttling CPU 4×, audio dibisukan dan cache jaringan tidak diukur. Setiap variasi menjalankan 20 percobaan Ilmuwan Cilik dengan tebakan keliru yang sama, setelah satu percobaan pemanasan. Berikut median dari tiga pengukuran per variasi. Baseline memakai perbaikan permainan yang sama sebelum optimasi performa.

| Metrik per pengukuran | Baseline | Hanya blur dilepas | Build akhir Seimbang |
| --- | ---: | ---: | ---: |
| p95 waktu antar-frame | 33,4 ms | 33,4 ms | 16,8 ms |
| Frame lebih lama dari 24 ms | 44 | 27 | 8 |
| Paint pada trace | 358 | 396 | 40 |
| Layout pada trace | 180 | 198 | 20 |
| Total waktu RasterTask | 202,3 ms | 266,0 ms | 6,7 ms |
| Total waktu tugas main thread | 2.508,2 ms | 3.291,7 ms | 2.097,8 ms |

Melepas blur saja mengurangi jumlah frame lambat pada sampel ini, sementara p95 tetap dan waktu raster bervariasi. Penurunan utama terlihat setelah latar statis, animasi transform dan penyederhanaan efek berjalan bersama. Hasil ini membandingkan satu skenario pada mesin cloud. Performa perangkat fisik, iOS, dan penggunaan jangka panjang masih perlu divalidasi.
