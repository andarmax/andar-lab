# ETHICAL HACKER: ZERO TO HERO

> Game web ringan untuk latihan dasar ethical hacking lewat terminal simulasi di browser. Isinya 6 skenario lab fiktif (Recon, SQLi/XSS, Cracking, Phishing, CTF, dan API Security/IDOR) yang fokus ke cara menutup celahnya, bukan cuma eksploitasi.

<!-- TODO: Ganti link di bawah setelah repo di-deploy ke GitHub Pages dan file preview.png ditambahkan ke root repo -->
[Live Demo (Belum Di-deploy)](https://andarmax.github.io/ethical-hacker-zero-to-hero/) | [Portofolio](https://andarmax.github.io/)

![Preview Ethical Hacker Zero to Hero](./preview.png)

## Kenapa Game Ini Dibuat

ETHICAL HACKER: ZERO TO HERO adalah game simulasi cybersecurity berbasis web yang saya buat sebagai proyek latihan sekaligus portofolio. Idenya simpel: saya ingin bikin media belajar keamanan web yang interaktif tanpa perlu install VM atau setup lab Docker yang berat. Pemain diajak menyelesaikan 6 skenario audit legal di lingkungan fiktif. Mulai dari footprinting, simulasi SQLi/XSS, password cracking, identifikasi phishing, sampai CTF, lengkap dengan pembahasan cara memperbaikinya dari sisi kode.

Kebanyakan tutorial hacking cuma nunjukin cara nembus sistem, tapi lupa bahas gimana developer harus nambal bug-nya. Di proyek ini, setiap misi baru dianggap selesai kalau pemain juga paham cara mitigasinya.

## Fitur Utama

- **6 Misi Campaign Bertahap:**
  1. **LVL-01 Recon & OSINT:** `whois`, port & subdomain scanning pada `target-corp.lab`, dan analisis data OSINT karyawan.
  2. **LVL-02 Web Hacking:** Simulasi aman payload SQL Injection & XSS beserta kuis pemilihan mitigasi kode.
  3. **LVL-03 Password Cracking:** Simulasi dictionary attack terhadap hash buatan.
  4. **LVL-04 Social Engineering Defense:** Analisis 5 email masuk untuk membedakan email resmi dan phishing.
  5. **LVL-05 Final Boss CTF:** Pencarian 3 flag tersembunyi di kode sumber HTML, file log server, dan steganography gambar.
  6. **LVL-06 API Security & IDOR:** Audit endpoint `/api/profile` dengan `curl` simulasi dan mitigasi otorisasi server.
- **Terminal Virtual Interaktif:** Mendukung perintah `help`, `ls`, `cat`, `whois`, `scan`, `nmap --help`, `crack`, `stegocheck`, `whoami`, dan `clear`, lengkap dengan command history (`ArrowUp`/`ArrowDown`), quick command dinamis per level, serta pesan error edukatif.
- **Sistem Gamifikasi & Sertifikat:** Kumpulkan XP dan naikkan pangkat dari Script Kiddie hingga Master, kumpulkan koleksi Badge, pantau Leaderboard lokal (`localStorage`), gunakan tombol Hint otomatis setelah 30 detik, dan unduh **Sertifikat Kelulusan PNG** (HTML5 Canvas) setelah menamatkan LVL-05.
- **UI Cyber & Audio:** Tema gelap `#050a08` dengan aksen neon `#00ff88`, font JetBrains Mono + Inter, efek Matrix rain, toggle mode gelap/terang, serta efek suara ketikan Web Audio API dengan tombol mute.

## Keterbatasan Yang Saya Sadari

Karena proyek ini berjalan 100% di client-side tanpa backend, ada beberapa batasan teknis yang sengaja saya catat:

- **Leaderboard Lokal:** Skor dan progres hanya tersimpan di `localStorage` browser masing-masing pengguna, belum tersinkronisasi secara online antar pemain.
- **Simulasi Hash Level 3:** Perintah `crack` mencocokkan hash dummy (`lab_hash_...`) terhadap kamus JSON fiktif, bukan menjalankan komputasi hashing MD5/Argon2 asli di CPU.
- **Lingkungan Lab Fiktif:** Seluruh target, log, dan payload hanya simulasi edukasi di dalam browser, bukan alat pentest sungguhan.

## Cara Menjalankan di Lokal

Proyek ini tersedia dalam versi Single-File (`ethical-hacker-zero-to-hero.html` yang bisa langsung dibuka di browser) dan versi Multi-File (`index.html`, `game.html`, `levels.json`, `script.js`).

Untuk versi Multi-File, jalankan melalui local web server (jangan klik dua kali file HTML langsung lewat `file://`). Alasannya, `script.js` mengambil data misi dari `levels.json` lewat `fetch()`, dan browser memblokir `fetch()` ke file lokal karena kebijakan keamanan CORS.

```bash
# Opsi 1: Menggunakan Python 3
python3 -m http.server 8080
# Buka http://localhost:8080 di browser

# Opsi 2: Menggunakan Node.js
npx serve .
```

Alternatif lain: gunakan ekstensi Live Server di VS Code pada file `index.html`.

## Tech Stack

- **HTML5 & Tailwind CSS:** Struktur semantik dan styling responsif bertema cyber-terminal.
- **JavaScript (Vanilla):** Mesin terminal virtual, manajemen state, XP/Rank/Badge, dan `localStorage`.
- **HTML5 Canvas:** Animasi latar belakang Matrix rain yang otomatis pause saat tab tidak aktif.
- **Web Audio API:** Efek suara ketikan keyboard dan notifikasi tanpa file audio eksternal.

## Kode Etik & Disclaimer

> ⚠️ **Peringatan:** Game ini dibuat 100% untuk tujuan edukasi di dalam lab simulasi fiktif. Jangan pernah memindai, menguji, atau meretas sistem milik pihak lain tanpa izin tertulis (Rules of Engagement). Selalu pegang prinsip Ethical Hacking: dapatkan izin, jangan merusak data, dan laporkan temuan secara bertanggung jawab.

---

Dibuat oleh **Andar** : Security & Fullstack Web Developer
