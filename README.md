# Undangan Pernikahan Digital — Bernadya & Fahmi (Vintage Jawa)

Template undangan pernikahan digital bertema **Vintage Jawa** yang responsif (khususnya untuk tampilan smartphone) dan siap di-deploy ke **GitHub Pages** tanpa backend.

## Struktur File
- `index.html` — Halaman utama undangan (Cover Gunungan Jawa, Mempelai, Countdown, Akad & Resepsi, Kisah Cinta, Galeri Foto, Amplop Digital, RSVP & Ucapan).
- `style.css` — Tema Vintage Jawa (krem perkamen, sogan cokelat, emas antik, navigasi bawah khusus smartphone).
- `script.js` — Pemutar backsong (MP3 / Gamelan Jawa), hitung mundur, salin nomor rekening, lightbox galeri, dan RSVP/Ucapan.
- `guests.txt` — Catatan daftar tamu undangan untuk memudahkan Anda membuat link personal `?to=Nama%20Tamu`.

## Cara Menambahkan Foto
Simpan foto Anda ke folder `assets/images/` dengan nama file berikut:
- `assets/images/couple-hero.jpg` (Foto utama di bagian Hero)
- `assets/images/bride.jpg` (Foto Bernadya)
- `assets/images/groom.jpg` (Foto Fahmi)
- `assets/images/gallery-1.jpg` s.d. `gallery-4.jpg` (Foto galeri)

## Cara Menggunakan Backsong MP3 Khusus
Secara default, undangan ini sudah dilengkapi **musik Gamelan Jawa (Pelog)** bawaan yang langsung berbunyi saat tamu menekan tombol **Buka Undangan**.
Jika Anda ingin memakai file lagu MP3 pilihan sendiri (misalnya *Ladrang Wilujeng* atau instrumen Jawa lainnya):
1. Siapkan file MP3 dan beri nama `backsong.mp3`.
2. Letakkan di folder yang sama dengan `index.html`.
3. Undangan akan otomatis memutar `backsong.mp3` tersebut.

## Cara Deploy ke GitHub Pages
1. Buat repository baru di GitHub (misalnya `undangan-bernadya-fahmi`).
2. Upload seluruh file (`index.html`, `style.css`, `script.js`, `guests.txt`, `backsong.mp3`, dan folder `assets/`).
3. Buka **Settings → Pages** di repository GitHub Anda.
4. Pada bagian **Source**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
5. Undangan siap dibagikan melalui domain GitHub Pages Anda, misalnya:
   `https://username.github.io/undangan-bernadya-fahmi/?to=Budi%20Santoso`
