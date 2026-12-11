# reCAPTCHA Verification Twibbon

Aplikasi web Twibbon bergaya **Google reCAPTCHA v2** (kompatibel Mobile & PC) dengan foto contoh monyet asli, animasi loading awal khas CAPTCHA, serta pop-up link lagu/stream setelah download.

## Fitur
- **Animasi Loading Awal reCAPTCHA** (`"I'm not a robot"` spinner biru → membuka challenge card).
- **Upload Foto Sendiri** (atau pakai foto contoh monyet asli) + geser posisi & **Zoom In / Zoom Out** (`50%` – `250%`).
- **3 Versi Verifikasi:** `Proses` (`PROSES VERIFIKASI`), `Berhasil` (`VERIFIKASI BERHASIL`), `Gagal` (`VERIFIKASI TETOT`).
- **2 Pilihan Quality:** `1080p Full HD` dan `144p`.
- **Pop-Up 1 Link Utama:** Muncul otomatis setelah klik `VERIFY` & foto ter-download (bisa diarahkan ke Linktree / YouTube / Spotify).

## Cara Mengganti Link Stream / Linktree
Edit file `config.js` dan ubah nilai `streamUrl`:
```js
window.CAPTCHA_CONFIG = {
  // ...
  streamButtonLabel: "LISTEN / WATCH NOW",
  streamUrl: "https://linktr.ee/usernamekamu",
};
```
