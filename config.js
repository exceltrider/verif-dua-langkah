/**
 * KONFIGURASI CAPCHA TWIBBON & INFO RILIS LAGU
 * Jika `streamUrl` dikosongkan (""), tombol akan menampilkan pesan `releaseSoonText`.
 * Nanti saat lagu sudah rilis, cukup isi `streamUrl` dengan link lagu kamu.
 */
window.CAPTCHA_CONFIG = {
  // Hint halus di atas & bawah kartu CAPTCHA
  authTopHint: "VERIF 2 LANGKAH • exceltrider, aureliibluee, Billy W",
  footerProtectedHint: "Protected by VERIF 2 LANGKAH",

  // Teks Header Biru CAPTCHA Utama
  headerSmall: "Select verification status for",
  headerTitle: "VERIF 2 LANGKAH",
  headerHint: "Upload photo, then click VERIFY",

  // Pop-up setelah foto selesai di-download
  popupTitle: "VERIF 2 LANGKAH",
  popupArtists: "exceltrider, aureliibluee, Billy W",
  popupDescription: "Foto berhasil didownload.",
  streamButtonLabel: "VERIF 2 LANGKAH",
  releaseSoonText: "VERIF 2 LANGKAH release soon.",
  streamUrl: "",
};
