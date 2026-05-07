# SIAKAD UIN Antasari – UI Redesign 🎓

Sebuah **UserScript** untuk merombak ulang (redesign) tampilan halaman login Sistem Informasi Akademik (SIAKAD) UIN Antasari Banjarmasin menjadi lebih modern, responsif, dan elegan tanpa mengubah atau merusak sistem keamanan bawaan dari website aslinya.

---

## 📸 Perbandingan Tampilan (Before & After)

Berikut adalah perbandingan tampilan halaman login sebelum dan sesudah dipasangi script ini:

### Sebelum

![Tampilan Lama](images/login-desk-uin.png)

### Sesudah

![Tampilan Baru](images/login-desk-min.png)

---

## ✨ Fitur Utama

- **Desain Split Layout Modern**: Membagi layar menjadi 2 bagian (foto kampus dan form login) yang estetik.
- **Toggle Password**: Menambahkan tombol untuk menampilkan/menyembunyikan kata sandi (Show/Hide Password).
- **Aman (Proxy Submit)**: Form baru hanya bertindak sebagai antarmuka pengguna (UI). Data tetap dikirim melalui form asli website secara _background_ sehingga sistem keamanan seperti reCAPTCHA atau CSRF Token tidak rusak.
- **Mendukung Pop-up Bawaan**: Pop-up error (seperti SweetAlert/Toastr) dari website asli akan tetap muncul di atas desain baru ini.
- **Responsif**: Tampilan akan otomatis menyesuaikan menjadi satu kolom (hanya form) jika diakses melalui layar kecil/HP.

---

## 🚀 Cara Pemasangan (Instalasi)

Karena ini adalah _UserScript_, Anda memerlukan ekstensi browser (seperti Tampermonkey atau Violentmonkey) agar script ini bisa berjalan secara otomatis saat Anda membuka web SIAKAD.

### Langkah 1: Install Ekstensi Manager Script

Pilih dan pasang salah satu ekstensi berikut di browser Anda:

- **Google Chrome / Edge / Brave:** Install Tampermonkey atau Violentmonkey.
- **Mozilla Firefox:** Install Tampermonkey atau Violentmonkey.

### Langkah 2: Install Script Redesign

1. Buka dashboard Tampermonkey/Violentmonkey Anda dan klik tombol **"Create a new script"** (Buat skrip baru).
2. Hapus semua kode bawaan yang ada di editor.
3. _Copy_ seluruh isi dari file `siakad-redesign-min.user.js` yang ada di repositori ini, lalu _Paste_ ke dalam editor tersebut.
4. Simpan script (klik menu **File > Save** atau tekan `Ctrl + S`).

### Langkah 3: Selesai! 🎉

Buka https://siakad.uin-antasari.ac.id/ dan nikmati tampilan login yang baru!

---

## 🛠️ Kustomisasi

Anda dapat mengubah warna utama dan foto kampus dengan mudah dengan mengedit bagian `CONFIG` pada baris atas di dalam script:

```javascript
const CONFIG = {
  campusImage: "URL_FOTO_KAMPUS_ANDA_DI_SINI",
  primaryColor: "#1a4fd6", // Warna tombol masuk
  accentColor: "#84cc16", // Warna garis kecil di atas judul
};
```

## 📜 Lisensi

Proyek ini bebas digunakan dan dimodifikasi untuk tujuan pembelajaran dan kustomisasi pribadi.
