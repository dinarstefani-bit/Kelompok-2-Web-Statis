# Dokumen Kebutuhan Satu Halaman — MICEvent Indonesia

> Disusun berdasarkan **1.4 Template dokumen kebutuhan satu halaman** (*Draf Buku Ajar • Dasar Pengembangan Web, Halaman 243*) untuk proyek website **MICEvent Indonesia**.

---

## 1. Nama Usaha dan Masalah yang Ingin Diselesaikan

- **Nama Website / Inisiatif:** **MICEvent Indonesia**
- **Masalah yang Ingin Diselesaikan:** Perkembangan industri *Meeting, Incentive, Convention, and Exhibition* (MICE) di Indonesia sangat pesat, namun informasi mengenai jadwal, lokasi, harga tiket, dan penyelenggara event masih tersebar di banyak platform media sosial dan situs terpisah. Akibatnya, masyarakat kesulitan menemukan event yang lengkap dan terkini, sementara penyelenggara (khususnya EO lokal, komunitas, dan UMKM) kesulitan mempromosikan serta memperbarui informasi acaranya secara terpusat.

---

## 2. Persona serta Dasar/Asumsi Penyusunannya

| Persona | Profil Singkat | Kebutuhan Utama | Dasar / Asumsi Penyusunan |
|---|---|---|---|
| **Persona 1 — Pencari Event (Raka, 23 tahun, Mahasiswa & Pelaku Usaha Muda di Bandung)** | Aktif mengikuti seminar, pameran kreatif, dan konferensi industri untuk memperluas jejaring serta peluang bisnis. | Mencari event MICE berdasarkan tanggal, kota, jenis, skala, dan harga tiket dalam satu tempat yang mudah diakses lewat HP maupun laptop. | Diasumsikan mayoritas pengunjung mencari event lewat ponsel dan sering melewatkan acara relevan karena informasi tersebar di banyak akun Instagram/situs. |
| **Persona 2 — Penyelenggara Event (Dina, 29 tahun, Koordinator EO Komunitas & UMKM di Jakarta)** | Mengelola pameran lokal dan forum komunitas dengan anggaran promosi terbatas serta jadwal yang kadang berubah. | Mendaftarkan event secara mandiri, mencantumkan tautan media sosial resmi, dan memperbarui detail acara (tanggal, lokasi, harga) sewaktu-waktu. | Diasumsikan penyelenggara skala kecil hingga besar membutuhkan kanal publikasi yang sederhana, cepat diisi, dan mudah diperbarui tanpa proses teknis rumit. |

---

## 3. Tujuan Website dan Tindakan Utama Pengguna

- **Tujuan Website:**
  1. Menyediakan pusat informasi dan pendataan event MICE yang terintegrasi dari Sabang sampai Merauke.
  2. Membantu promosi event berskala kecil (komunitas & UMKM), menengah, maupun besar secara setara.
  3. Mengintegrasikan prinsip *Sustainable Development Goals* (SDGs) pada aspek **Ekonomi**, **Sosial**, dan **Lingkungan**.
- **Tindakan Utama Pengguna (Primary User Actions):**
  1. **Pengunjung:** Mencari dan menyaring event berdasarkan nama/topik, tanggal, lokasi, jenis, skala, atau pilar SDGs, lalu membuka detail acara dan mengunjungi media sosial resmi penyelenggara.
  2. **Penyelenggara:** Mendaftarkan event baru melalui formulir **Add Events** dan memperbarui informasi acara melalui fitur **Update Event**.
  3. **Pembaca:** Membaca berita, rekap, dan tren industri MICE pada bagian **Event News**.

---

## 4. Tiga Kebutuhan Fungsional

1. **Pencarian & Filter Multi-Kriteria (Search & Filter):** Pengguna dapat mencari event berdasarkan kata kunci nama/topik serta menyaring daftar event berdasarkan **tanggal/status**, **lokasi**, **jenis event** (MICE), **skala event** (kecil, menengah, besar), dan **pilar SDGs** (Ekonomi, Sosial, Lingkungan) secara *real-time*.
2. **Direktori & Detail Event Lengkap (Event Directory, Event Detail & Social Media Link):** Sistem menampilkan kartu ringkasan event dan modal detail yang memuat nama acara, tanggal pelaksanaan, lokasi, harga tiket, penyelenggara, deskripsi, status/jenis, skala, informasi tambahan, serta tautan langsung menuju akun media sosial resmi penyelenggara.
3. **Pendataan & Pembaruan Event Mandiri (Add Event & Update Event):** Penyelenggara dapat menambahkan event baru melalui formulir tervalidasi dan memperbarui data event yang sudah terdaftar (tanggal, lokasi, harga, deskripsi, dll.), dengan perubahan tersimpan secara persisten di `localStorage` browser serta langsung tampil pada direktori.

---

## 5. Tiga Kebutuhan Nonfungsional

1. **Responsivitas & Keterbacaan Lintas Perangkat:** Tata letak website harus beradaptasi rapi pada layar desktop (`1440px`), tablet (`≤1024px`), dan mobile (`390px`) tanpa *horizontal scroll*, dengan kontras warna teks terhadap latar belakang memenuhi standar keterbacaan (WCAG AA).
2. **Kecepatan Muat & Kemudahan Deploy Statis:** Website dibangun menggunakan HTML5, CSS3, dan JavaScript murni (*vanilla*) tanpa ketergantungan *build tool* atau *backend*, sehingga halaman utama dapat dimuat dalam waktu `< 2 detik` dan langsung siap di-deploy ke GitHub Pages.
3. **Kemudahan Penggunaan & Aksesibilitas Dasar (Usability & Accessibility):** Seluruh input formulir memiliki label yang jelas, pesan validasi muncul bila kolom wajib kosong, tombol dan modal dapat ditutup dengan tombol `Esc`, serta elemen interaktif memiliki *focus indicator* yang terlihat jelas.

---

## 6. Daftar Teks, Gambar, dan Kontak yang Diperlukan

- **Teks:**
  - *Hero copy*: Eyebrow (`JELAJAHI EVENT DI INDONESIA`), judul (`Temukan event, perluas kesempatan.`), subjudul, serta label 4 dropdown filter.
  - Data minimal 6 event MICE Indonesia (mencakup Jakarta, Bandung, Bali, Surabaya, Yogyakarta, Makassar) beserta 9 atribut detail event.
  - Minimal 3–6 artikel **Event News** (tren industri, liputan UMKM, event hijau, wawancara penyelenggara, highlight daerah).
  - Deskripsi 3 pilar **SDGs** (Ekonomi, Sosial, Lingkungan), label formulir **Add Events**, serta informasi footer (*Tentang kami, Kebijakan privasi, Syarat dan ketentuan*).
- **Gambar (tersimpan lokal di `assets/images/`):**
  - 1 foto *hero* ruang konferensi MICE (`hero-conference.jpg`).
  - 3 foto utama kartu *Upcoming Events* (`event-mice-summit.jpg`, `event-ekonomi-kreatif.jpg`, `event-bali-tourism.jpg`).
  - 3 foto utama kartu *Event News* (`news-mice-2027.jpg`, `news-ekonomi-lokal.jpg`, `news-event-hijau.jpg`).
- **Kontak Resmi:**
  - Email: `halo@micevent.id`
  - Telepon: `+62 21 5550 1234`
  - Alamat: `Jakarta, Indonesia`
  - Media sosial: Instagram, LinkedIn, YouTube

---

## 7. Ruang Lingkup dan Fitur yang Tidak Dikerjakan

- **Dalam Ruang Lingkup (In-Scope):**
  - Halaman utama terpadu (*Homepage*, *Search & Filter*, *Event Directory*, *Event Detail*, *Add Event*, *Update Event*, *Social Media Link*, *Event News*, *SDGs*, *Footer*).
  - Penyimpanan data event baru dan hasil edit pada sisi klien (`localStorage`).
  - Halaman khusus *Dokumen Kebutuhan Satu Halaman* siap cetak (`dokumen-kebutuhan.html`).
- **Di Luar Ruang Lingkup / Tidak Dikerjakan pada Tahap Ini (Out-of-Scope):**
  - Sistem pembelian tiket dan integrasi *payment gateway* (pembayaran langsung diarahkan melalui media sosial/kanal resmi penyelenggara).
  - Sistem autentikasi akun pengguna/admin (*login*, *register*, *role management*) berbasis *backend* dan *database server*.
  - Unggah gambar kustom ke *cloud storage* serta moderasi *approval* berbasis server.

---

## 8. Kriteria Penerimaan (Acceptance Criteria)

1. Pengunjung membuka `index.html` di desktop (`1440px`) dan mobile (`390px`), seluruh 7 bagian (*Navbar, Hero & Filter, Upcoming Events, Event News, SDGs, Add Events, Footer*) tampil sesuai desain Figma tanpa elemen terpotong atau *horizontal overflow*.
2. Ketika pengguna mengetik kata kunci di kotak pencarian atau memilih kombinasi filter (*Tanggal, Lokasi, Jenis, Skala, atau kartu SDGs*), daftar event otomatis tersaring dan menampilkan jumlah hasil yang akurat beserta tombol `Reset filter`.
3. Ketika pengguna mengklik tombol `Lihat detail` pada kartu event mana pun, modal detail terbuka menampilkan seluruh 9 informasi wajib serta tautan media sosial yang dapat diklik.
4. Ketika penyelenggara mengisi seluruh 6 kolom wajib pada formulir `Add Events` dan menekan `Kirim event`, event baru langsung tersimpan di `localStorage`, muncul di bagian *Upcoming Events*, dan tetap bertahan setelah halaman di-*refresh*.
5. Ketika penyelenggara mengklik `Update Event` di dalam modal detail, mengubah tanggal/lokasi/harga, dan menekan `Simpan Perubahan`, data pada kartu dan modal langsung terbarui serta bertahan setelah halaman di-*refresh*.
6. Ketika pengguna mengklik `Baca selengkapnya →` pada kartu *Event News*, modal artikel terbuka menampilkan berita lengkap.

---

## Latihan Kelompok: Mengubah Kebutuhan "Website Harus Bagus" Menjadi Kebutuhan yang Dapat Diuji

Pernyataan **"website harus bagus"** bersifat subjektif dan tidak bisa diverifikasi secara objektif. Berikut hasil perubahannya menjadi kebutuhan yang spesifik, terukur, dan dapat diuji (*testable requirements*) untuk **MICEvent Indonesia**:

| Aspek | Versi Subjektif | Versi Kebutuhan yang Dapat Diuji (Testable) | Cara Pengujian |
|---|---|---|---|
| **Tampilan & Tata Letak** | Website harus rapi dan enak dilihat. | Seluruh halaman menggunakan palet warna konsisten (`#F7F6F2` latar, `#FFFFFF` kartu, `#131D2B` aksen), grid 3 kolom di desktop (`≥1025px`), 1 kolom di mobile (`390px`), dan memiliki `0px` *horizontal scroll*. | Uji di Chrome DevTools pada viewport `1440×900` dan `390×844`; cek `document.documentElement.scrollWidth <= window.innerWidth`. |
| **Keterbacaan & Kontras** | Tulisan harus jelas dibaca. | Rasio kontras warna teks utama (`#131D2B`) terhadap latar putih/krem mencapai minimal `4.5:1` (WCAG AA) dan ukuran font isi minimal `14px–16px`. | Audit dengan Lighthouse Accessibility / Contrast Checker. |
| **Performa Muat** | Website harus cepat. | Halaman utama (`index.html`) menyelesaikan muat konten utama (*Largest Contentful Paint*) di bawah `2,5 detik` pada koneksi standar dan tidak menghasilkan error `404` atau error JavaScript di Console. | Uji tab Network & Console di Browser DevTools. |
| **Kemudahan Alur Pengguna** | Website harus gampang dipakai. | Pengunjung baru dapat menemukan event tertentu berdasarkan lokasi & jenis dalam maksimal `3 kali klik`, serta menambahkan 1 event baru melalui formulir dalam waktu `< 1 menit` dengan umpan balik notifikasi (*toast*) yang jelas. | Uji skenario pengguna (*usability testing*) terhadap 3–5 responden mahasiswa. |
