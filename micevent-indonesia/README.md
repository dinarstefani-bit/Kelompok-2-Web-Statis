# MICEvent Indonesia

Website pusat informasi dan pendataan event **Meeting, Incentive, Convention, and Exhibition (MICE)** di seluruh Indonesia yang dirancang sesuai desain Figma dan mengintegrasikan prinsip **Sustainable Development Goals (SDGs)** (Ekonomi, Sosial, dan Lingkungan).

Dibangun menggunakan **HTML5, CSS3, dan JavaScript murni (vanilla)** tanpa *framework* atau *build step* sehingga ringan, mudah dipelajari, dan siap langsung di-deploy ke **GitHub Pages**.

---

## Fitur Utama

1. **Homepage** — Tampilan editorial minimalis sesuai desain Figma (responsif Desktop `1440px` & Mobile `390px`) lengkap dengan navigasi *drawer*.
2. **Search & Filter** — Pencarian nama/topik event secara *real-time* serta filter berdasarkan **Tanggal/Status**, **Lokasi**, **Jenis event**, **Skala event**, dan **Pilar SDGs**.
3. **Event Directory & Upcoming Events** — Daftar event MICE dari berbagai daerah di Indonesia (Jakarta, Bandung, Bali, Surabaya, Yogyakarta, Makassar) dengan tombol perluasan **Lihat semua event →**.
4. **Event Detail & Social Media Link** — Modal detail lengkap berisi nama acara, tanggal pelaksanaan, lokasi, harga tiket, penyelenggara, deskripsi acara, status/jenis, skala, pilar SDGs, informasi tambahan, dan tautan langsung ke media sosial resmi.
5. **Add Event / Tambah Event** — Formulir tervalidasi bagi penyelenggara untuk mendaftarkan event baru (tersimpan persisten di `localStorage` browser).
6. **Update Event** — Penyelenggara dapat memperbarui tanggal, lokasi, harga, deskripsi, atau informasi event lainnya langsung dari modal detail acara.
7. **Event News** — Daftar berita, tren industri, liputan UMKM, rekap event hijau, wawancara penyelenggara, dan highlight daerah lengkap dengan modal pembaca artikel.
8. **Dokumen Kebutuhan Satu Halaman** — Tersedia dalam format Markdown ([`docs/dokumen-kebutuhan.md`](docs/dokumen-kebutuhan.md)) maupun versi web siap-cetak ([`dokumen-kebutuhan.html`](dokumen-kebutuhan.html)).

---

## Struktur Folder

```text
micevent-indonesia/
├── index.html                  # Halaman utama MICEvent Indonesia
├── dokumen-kebutuhan.html      # Halaman Dokumen Kebutuhan Satu Halaman (siap cetak / PDF)
├── css/
│   └── style.css               # Stylesheet utama (responsif Desktop & Mobile)
├── js/
│   ├── data.js                 # Data awal event MICE Indonesia & Event News
│   └── main.js                 # Logika interaktif (Search, Filter, Add/Update Event, Modal)
├── assets/
│   └── images/                 # Aset foto lokal (siap jalan offline & di GitHub Pages)
│       ├── hero-conference.jpg
│       ├── event-mice-summit.jpg
│       ├── event-ekonomi-kreatif.jpg
│       ├── event-bali-tourism.jpg
│       ├── news-mice-2027.jpg
│       ├── news-ekonomi-lokal.jpg
│       └── news-event-hijau.jpg
├── docs/
│   └── dokumen-kebutuhan.md    # Template Dokumen Kebutuhan Satu Halaman (Poin 1–8 + Latihan)
└── README.md                   # Dokumentasi proyek & panduan deploy
```

---

## Cara Menjalankan Secara Lokal

1. Ekstrak folder `micevent-indonesia`.
2. Klik dua kali file `index.html` untuk membukanya langsung di browser, **atau** buka folder di VS Code lalu jalankan ekstensi **Live Server**.

---

## Cara Upload ke GitHub & Deploy ke GitHub Pages

### Opsi A — Upload Langsung via Web GitHub (Paling Mudah)
1. Login ke [github.com](https://github.com) lalu klik **New repository**.
2. Isi nama repository (contoh: `micevent-indonesia`), pilih **Public**, lalu klik **Create repository**.
3. Klik tautan **uploading an existing file**.
4. Tarik (*drag & drop*) **seluruh isi di dalam folder `micevent-indonesia`** (`index.html`, `dokumen-kebutuhan.html`, `README.md`, folder `css`, `js`, `assets`, `docs`) ke halaman upload, lalu klik **Commit changes**.
5. Buka tab **Settings** → menu **Pages** (di sidebar kiri).
6. Pada bagian **Build and deployment** → **Branch**, pilih `main` dan folder `/ (root)`, lalu klik **Save**.
7. Tunggu 1–2 menit, tautan website live akan muncul di bagian atas halaman Pages (format: `https://<username>.github.io/micevent-indonesia/`).

### Opsi B — Via Git Command Line
```bash
cd micevent-indonesia
git init
git add .
git commit -m "Initial commit: MICEvent Indonesia website"
git branch -M main
git remote add origin https://github.com/<username>/micevent-indonesia.git
git push -u origin main
```
Setelah itu aktifkan **GitHub Pages** pada menu **Settings → Pages → Branch: `main` (`/root`)**.
