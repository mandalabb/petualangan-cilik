# Arsitektur

App Core mengatur layar, sesi dan jeda. Profil lokal berisi nama panggilan dan avatar. World Manager memberi identitas wilayah. Game Registry memasangkan wilayah dengan komponen permainan. Game Engine mengatur awal dan akhir sesi. Learning Engine memilih soal serta menghitung kemajuan, terpisah dari Question Bank. Reward System menghitung bintang per sesi selesai.

Progress Manager memiliki akses eksklusif ke IndexedDB. Data versi lama dimigrasikan sebelum dibaca. Preferensi sederhana disimpan di localStorage. Audio Manager mengatur bunyi dan pelafalan. Parent Dashboard membaca ringkasan serta menyediakan salinan JSON. Offline Manager menyimpan berkas build tanpa koneksi ke server data.

Modul mendatang menggunakan hasil sesi sebagai masukan. Mission System mengevaluasi pencapaian, Inventory System mengelola koleksi, Worksheet Generator menggunakan bank soal secara terpisah dari layar bermain. Ketiganya di luar cakupan Alpha v0.1.
