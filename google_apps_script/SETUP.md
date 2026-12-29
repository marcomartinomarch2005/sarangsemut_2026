# Pemasangan: portal Sarang Semut

Halaman (`index.html`, `form.html`) di GitHub Pages, data di Google Sheets, server di Google Apps Script.
Selama `API_URL` di `pengaturan.js` kosong, halaman berjalan dalam mode contoh dan tidak mengirim apa pun.

## 1. Pasang Apps Script

1. Buka [script.google.com](https://script.google.com), buat proyek baru, beri nama `Sarang Semut - Server`.
2. Ganti isi `Code.gs` dengan file `google_apps_script/Code.gs`.
3. Pilih fungsi **`siapkan`**, klik **Run**, dan izinkan akses yang diminta.

`siapkan` membuat folder Drive `Sarang Semut - Data (UJI)` berisi:

| Berkas | Isi |
|---|---|
| `Sarang Semut - Permohonan (UJI)` | tab `uji_sampel`, `informasi`, `umkm`, dan `menu` |
| `Sarang Semut - Pengaduan (UJI)` | tab `pengaduan`, dipisah supaya aksesnya bisa dibatasi |
| `Foto pengaduan (UJI)` | foto yang dilampirkan pelapor |

Jangan membagikan folder atau foto lewat "Siapa saja yang memiliki link". Bagikan ke email petugas saja.

## 2. Deploy

**Deploy → New deployment → Web app**, Execute as **Me**, Who has access **Anyone**. Salin URL yang berakhiran `/exec`.

"Anyone" diperlukan supaya masyarakat bisa mengirim tanpa login. Lewat URL itu orang hanya bisa mengirim permohonan
dan membaca daftar menu; permohonan yang sudah masuk tidak bisa dibaca dari luar.

## 3. Sambungkan halaman

Isi `API_URL` di `pengaturan.js`, lalu terbitkan ke GitHub Pages.

## Perawatan

- **Permohonan baru** masuk di baris paling atas. Petugas mengisi kolom Status, Petugas, dan Catatan petugas.
- **Jangan mengubah urutan kolom** atau nama tab; server menulis menurut urutan itu. Kolom baru boleh ditambah di paling kanan.
- **Daftar di portal** diubah lewat tab `menu`. Perubahannya tampil paling lambat 5 menit kemudian.
  `kelompok` diisi `layanan`, `masukan`, `peraturan`, atau `profil`; `url` harus diawali `https://`.
- **Isian form** diperiksa di dua tempat: `form.html` dan `LAYANAN` di `Code.gs`. Ubah keduanya bersamaan.
- **Mengubah `Code.gs`**: tempel versi baru, lalu **Deploy → Manage deployments → ikon pensil → New version → Deploy**.
  Tanpa ini yang berjalan masih versi lama.

## Sebelum dibuka untuk umum

1. Putuskan siapa yang boleh membuka Sheet pengaduan dan akun mana yang memiliki datanya.
2. Hapus baris dan foto contoh, lalu hapus tulisan (UJI) dari nama berkas.
3. Ubah `UJI` menjadi `false` di `pengaturan.js`, dan hapus baris `noindex` di `index.html` dan `form.html`.
4. Tentukan cara petugas tahu ada permohonan baru. Sekarang belum ada pemberitahuan otomatis.
5. Pasang di Wix, lalu tutup Google Form lama setelah form baru terbukti menerima kiriman.

## Kalau bermasalah

| Gejala | Penyebab yang lazim |
|---|---|
| "Belum terkirim. Periksa koneksi internet" padahal internet lancar | Akses deployment belum **Anyone**, atau URL bukan yang `/exec` |
| "Server bermasalah" | Lihat **Executions** di Apps Script; biasanya nama tab berubah atau terhapus. `siapkan` membuat ulang tab yang hilang; berkas yang terhapus dipulihkan dari Sampah Drive |
| Jendela izin Google tidak muncul atau langsung batal | Pop-up diblokir. Buka proyeknya di Chrome atau Edge biasa dan izinkan pop-up untuk `script.google.com` |
| "Properti SHEET_ID belum ada" | Fungsi yang dijalankan bukan `siapkan`. Ganti pilihannya di sebelah tombol Run |
| "Sedang banyak kiriman" | Batas 20 kiriman per menit tercapai |
