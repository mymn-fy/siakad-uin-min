# SIAKAD UIN Antasari – Login & Inner Redesign

Userscript untuk memperbarui tampilan halaman login dan halaman dalam SIAKAD UIN Antasari. Script berjalan pada `https://siakad.uin-antasari.ac.id/` dan mempertahankan alur serta fungsi bawaan situs.

## Pemasangan

### Install melalui Greasy Fork

1. Pasang ekstensi userscript seperti [Tampermonkey](https://www.tampermonkey.net/) atau [Violentmonkey](https://violentmonkey.github.io/) di browser.
2. Buka halaman [SIAKAD UIN Antasari - Login & Inner Redesign di Greasy Fork](https://greasyfork.org/id/scripts/608580-siakad-uin-antasari-login-inner-redesign).
3. Pilih **Install this script** dan konfirmasi pemasangan pada ekstensi.
4. Buka atau muat ulang situs SIAKAD UIN Antasari.

### Install manual

Jika ingin memasang dari salinan repositori, buka dashboard ekstensi userscript, buat script baru, salin isi [`siakad-makeover.user.js`](./siakad-makeover.user.js), lalu simpan.

## Tampilan Dashboard

Berikut perbandingan tampilan Dashboard sebelum dan sesudah makeover:

### Sebelum makeover

![Tampilan Dashboard sebelum makeover](images/before.png)

### Sesudah makeover

![Tampilan Dashboard setelah makeover](images/after.png)

## Tampilan halaman login

![Halaman login sebelum makeover](images/login-desk-uin.png)

![Halaman login setelah makeover](images/login-desk-min.png)

## Fitur

- **Redesain login** dengan layout modern, tombol tampil/sembunyikan password, dan tampilan responsif.
- **Redesain halaman dalam SIAKAD**, termasuk Dashboard dan tampilan kartu yang lebih rapi.
- **Dashboard akademik** dengan ringkasan progres SKS, grafik Indeks Prestasi, dan nilai terbaru saat data tersedia.
- **Navigasi responsif** dengan sidebar yang dapat dibuka sebagai drawer pada perangkat mobile.
- **Pemilih tab Biodata untuk mobile** yang mengikuti tab aktif dan mengaktifkan tab asli saat pilihan diganti.
- **Perbaikan routing** untuk halaman mahasiswa yang dibuka dengan garis miring ganda, serta normalisasi tautan mahasiswa terkait.
- **Dukungan cetak**: halaman khusus cetak tetap menggunakan tampilan aslinya.

## Kustomisasi

Warna dan foto kampus pada halaman login dapat diubah pada objek `CONFIG` di fungsi `runLoginRedesign()` dalam [`siakad-makeover.user.js`](./siakad-makeover.user.js).

## Lisensi

MIT
