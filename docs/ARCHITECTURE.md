# Arsitektur

App Core mengatur layar, sesi dan jeda. Profil lokal berisi nama panggilan dan avatar. World Manager memberi identitas wilayah. Game Registry memasangkan wilayah dengan komponen permainan. Game Engine mengatur awal dan akhir sesi. Learning Engine memilih soal serta menghitung kemajuan, terpisah dari Question Bank. Reward System menghitung bintang per sesi selesai.

Progress Manager memiliki akses eksklusif ke IndexedDB. Data versi lama dimigrasikan sebelum dibaca. Preferensi sederhana disimpan di localStorage. Audio Manager mengatur bunyi dan pelafalan. Parent Dashboard membaca ringkasan serta menyediakan salinan JSON. Offline Manager menyimpan berkas build tanpa koneksi ke server data.

Di Alpha v0.3, sesi tercatat berdasarkan ID transaksi. Misi serta rekomendasi tingkat memakai riwayat tersebut. Ekonomi virtual, inventaris, aksesori, dan status peliharaan ikut dicadangkan. Worksheet Generator masih direncanakan.

## Peta berkas

| Lokasi | Tanggung jawab |
| --- | --- |
| src/App.tsx | Transisi pembuka, peta, permainan, hasil dan modal. Satu operasi simpan pada satu waktu |
| src/ui/Adventure.tsx dan src/core/worlds.ts | Profil, avatar, wilayah dan pilihan kesulitan |
| src/games/registry.ts | Pemetaan bertipe dari ID ke komponen React |
| src/core/engine.ts dan src/games/bank.ts | Pengacakan, pembentukan soal, status jawaban dan pergantian ronde |
| src/games/Round.tsx | Tampilan progres, bantuan, umpan balik dan tindakan lanjutan |
| src/core/progress.ts dan storage.ts | Validasi, migrasi, bintang, penyimpanan transaksional, ekspor dan preferensi |
| src/ui/Controls.tsx | Dialog permainan, pengaturan dan dasbor orang tua |
| src/core/useBreak.ts dan audio.ts | Waktu aktif, jeda, efek bunyi serta pelafalan lokal |
| src/core/offline.ts dan vite.config.ts | Registrasi service worker dan precache Workbox pada build produksi |

## Menambahkan permainan

1. Tambahkan ID stabil dan materi wilayah di `worlds.ts`. Atur lokasi tombol di kedua orientasi `Adventure.module.css`. Jika menambah permainan kedua dalam satu wilayah pada versi mendatang, pisahkan ID wilayah dari daftar ID permainan dan tambahkan pemilih permainan. Pertahankan ID lama sebagai kunci progres.
2. Letakkan soal dan pemilih acak di modul data. Komponen menerima `GameProps` untuk level, suara, jeda, dan penyelesaian. Gunakan `useRounds` untuk tahapan berurutan atau state lokal untuk mekanisme khusus. Hentikan timer dan suara ketika dijeda.
3. Daftarkan komponen di registry. Panggil `finish` saat sesi selesai. App menyimpan hasil sebelum menampilkan penghargaan. Komponen tidak mengakses IndexedDB.
4. Pastikan jenis berkas baru tercakup precache. Uji invariannya, alur sentuh, keyboard, pengaruh pada backup lama dan pemuatan offline.

## Kontrak data

Basis data `petualangan-cilik` versi 1 memiliki object store `profiles` dan kunci `child`. Versi struktur isi JSON terpisah dari versi IndexedDB. Contoh data uji versi 2 berikut menggambarkan satu capaian dari Alpha v0.1.

```json
{
  "version": 2,
  "profile": { "name": "Ayu", "avatar": "🐸" },
  "games": { "apple": { "completed": 1, "stars": 1 } }
}
```

Versi 1 memakai `completions` berupa pasangan ID dan jumlah sesi. Migrasi diproses di memori dan ditulis saat pembaruan berikutnya. Versi asing, ID asing, avatar tidak sah dan nilai penghitung tidak valid ditolak. Impor dibatasi 100.000 byte. Transaksi baca-ubah-tulis tunggal mencegah dua penyelesaian serentak saling menimpa. Kunci `pc-settings` di localStorage berisi preferensi perangkat. Saat memperluas skema, tambahkan migrasi dan contoh data uji sebelum menaikkan versi.


Skema v3 membaca v1 dan v2 tanpa mengubah profil atau jumlah bintang lama. Riwayat baru berisi ID sesi, tingkat, durasi, percobaan, bantuan dan hasil. Hadiah disimpan dalam transaksi yang sama dengan sesi, sehingga penyelesaian yang dikirim ulang memakai ID yang sama. Koin atau XP lama tidak direka dari bintang. Panel orang tua menyimpan pengaturan dan PIN lokal melalui preferensi perangkat.

Registry memisahkan ID permainan dari wilayah. Modul permainan dimuat saat dipilih dan berkas build tetap tersedia melalui precache. Audio Manager merutekan musik dan ambience dari manifest, menjalankan efek melalui Web Audio, dan merendahkan musik saat suara pelafalan atau narasi berlangsung.
