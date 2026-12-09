# Liquid Glass Bio Link & E-Commerce Website

Proyek ini berisi satu folder lengkap (`bio-liquid-glass`) yang dapat langsung dibuka di **Visual Studio Code** dan dijalankan dengan **Live Server**.

## Struktur File
- `index.html` — Halaman utama Bio Link / Personal Profile.
- `destinations.html` — Halaman Destinasi Favorit dengan kartu Medan, Bandung, Pematang Siantar, dan Samosir.
- `destinations.css` dan `destinations.js` — Tampilan liquid glass dan navigasi halaman destinasi.
- `ecommerce.html` — Daftar e-commerce yang tersedia. Klik salah satu kartu untuk membuka Shop khusus e-commerce tersebut.
- `shop.html` — Halaman Shop dengan kategori, pencarian, kartu produk liquid glass, dan nama toko yang mengikuti e-commerce terpilih.
- `shop.css` dan `shop.js` — Tampilan responsif, klik produk menuju link produk, serta editor untuk menambah, mengedit, dan menghapus produk.
- `style.css` — Gaya Liquid Glass, tata letak responsif mobile & desktop, serta kustomisasi tampilan.
- `script.js` — Logika interaktif, navigasi antar halaman, live preview, edit kartu e-commerce/sosmed/profil, dan penyimpanan `localStorage`.


## Mengelola Kategori dan Produk di Halaman Shop
1. Buka salah satu e-commerce dari halaman `ecommerce.html`.
2. Pada halaman Shop, klik tombol **Edit Shop**.
3. Di bagian **Kelola Kategori**, tambahkan kategori secara terpisah. Kategori dapat diubah namanya atau dihapus.
4. Di bagian **Tambah Produk**, pilih salah satu kategori yang sudah dibuat, lalu isi nama, harga, deskripsi singkat, dan **Link produk** (URL lengkap yang diawali `https://`).
5. Tambahkan foto produk dengan menempelkan URL gambar atau memilih file gambar dari perangkat. Foto yang diunggah akan diperkecil otomatis agar lebih ringan.
6. Klik **Tambah Produk**. Kartu produk dapat diklik untuk membuka link tujuan di tab baru.
7. Gunakan tombol **Edit** atau **Hapus** pada daftar produk untuk mengelola produk. Pengelolaan kategori dan produk berada di bagian yang berbeda.

**Catatan penyimpanan:** versi ini menyimpan produk menggunakan `localStorage` pada browser/perangkat yang digunakan untuk mengedit. Perubahan belum otomatis tersinkron ke perangkat pengunjung lain. Agar perubahan admin langsung tampil untuk semua pengunjung website online, proyek perlu dihubungkan ke database/backend dan autentikasi admin. Tombol Edit Shop pada versi lokal ini bukan sistem keamanan admin.


## Mengelola Destinasi Favorit
Pada halaman `destinations.html`, klik **Kelola Destinasi** untuk menambah, mengedit, atau menghapus destinasi. Setiap destinasi memiliki nama, deskripsi, dan link Google Maps/lokasi. Perubahan disimpan di localStorage browser/perangkat yang digunakan.


## Halaman Temukan Tempat Wisata & Cafe
Klik kartu kota pada halaman Destinasi Favorit untuk membuka `city.html`. Nama kota dan singkatan provinsi ditampilkan otomatis dari data destinasi. Tambahkan/ubah nama provinsi pada menu Kelola Destinasi agar label wilayah sesuai. Halaman kota menyediakan pencarian dan filter kategori. Data tempat saat ini adalah contoh awal dan dapat dikembangkan lebih lanjut.

## Video Sosial Media pada Tempat Wisata
Pada halaman kota (`city.html`), saat menambah atau mengedit tempat wisata/cafe, Anda dapat menambahkan **lebih dari 1 link video** (YouTube, TikTok, Instagram, Facebook, atau file `.mp4`/`.webm`) dan memilih video mana yang ingin diputar langsung di dalam modal.

## Keamanan Editor Admin (Wajib untuk Hosting Publik)

Kontrol edit sekarang disembunyikan dari pengunjung dan baru ditampilkan setelah sesi Supabase diperiksa. Ini mencegah pengunjung yang membuka link website melihat tombol/panel edit. Namun, menyembunyikan tombol di browser saja bukan pengamanan data; proteksi sebenarnya wajib dilakukan oleh Row Level Security (RLS) di Supabase.

### Kunci hak edit hanya untuk pemilik website
1. Buka Supabase Dashboard → **Authentication → Users**.
2. Temukan akun admin milik Anda dan salin nilai **UID** (bukan email).
3. Buka **SQL Editor** dan jalankan `supabase-schema.sql` setelah mengganti setiap `UUID_DI_BAWAH` dengan UID akun admin tersebut.
4. Pastikan tabel `public.bio_site_state` memiliki RLS aktif dan policy SELECT publik saja untuk membaca website. Policy INSERT/UPDATE/DELETE harus dibatasi ke UID admin tersebut. Hapus policy tulis lama/duplikat yang memberi akses kepada semua role `authenticated`.
5. Buat akun admin melalui Supabase Authentication. Jangan menaruh password admin atau `service_role` key di file website. Anon/public key boleh digunakan di frontend karena akses tulis dibatasi oleh RLS.
6. Deploy ulang folder website ke Firebase Hosting.

Dengan pengaturan tersebut, pengunjung biasa tidak melihat kontrol editor dan akun Supabase lain tidak dapat menyimpan perubahan ke database. Hanya UID admin yang ditetapkan di policy yang dapat mengubah snapshot website.

**Catatan penting:** website tetap dapat dilihat publik seperti biasa. Perubahan yang admin simpan ke database akan menjadi konten publik setelah tersinkron; yang disembunyikan adalah antarmuka dan kontrol pengeditannya, bukan konten hasil edit. Fitur produk pada halaman Shop yang masih memakai `localStorage` tersimpan hanya di browser admin dan tidak tersinkron ke semua pengunjung melalui tabel ini.


## Perbaikan error `solveSimpleChallenge is not defined`

Pemeriksaan source proyek ini menunjukkan bahwa `solveSimpleChallenge` tidak dipanggil
atau didefinisikan di file HTML/JavaScript proyek. Semua file JavaScript proyek juga
lulus pemeriksaan sintaks (`node --check`). Karena itu, error tersebut kemungkinan
berasal dari script yang disisipkan browser/ekstensi atau dari salinan `index.html`
yang berbeda/versi lama, bukan dari kode aplikasi di arsip ini.

Langkah penanganan:
1. Jalankan website dari folder hasil ekstrak ZIP ini (jangan dari folder versi lama).
2. Buka melalui Live Server, lalu lakukan hard refresh (`Ctrl + Shift + R`).
3. Jika masih muncul, coba jendela Incognito atau nonaktifkan sementara ekstensi browser
   yang memodifikasi halaman/script (misalnya ekstensi keamanan, penerjemah, atau userscript).
4. Periksa kembali `index.html` baris awal. Versi proyek ini tidak memiliki atribut
   `onload` yang memanggil `solveSimpleChallenge`.

Catatan: fungsi challenge tidak dibuat sebagai fungsi kosong karena itu hanya menyembunyikan
error dan berpotensi melewati pemeriksaan keamanan tanpa mengetahui implementasi aslinya.
