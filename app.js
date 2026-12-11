/**
 * PURE GOOGLE reCAPTCHA v2 MEME VERIFICATION TWIBBON ENGINE
 * - Animated reCAPTCHA loading intro -> Challenge card
 * - Real attached monkey default photo + Custom photo upload
 * - 3 Verification versions: Proses, Berhasil, Gagal (Tetot)
 * - 2 Quality options: 1080p Full HD, 144p
 * - Zoom in / Zoom out + Drag / Pinch pan
 * - Animated VERIFY download -> Single-link promo popup
 */

(function () {
  "use strict";

  const cfg = window.CAPTCHA_CONFIG || {};
  const CANVAS_SIZE = 1080;

  const canvas = document.getElementById("memeCanvas");
  const ctx = canvas.getContext("2d");

  // Offscreen buffers for uniform alpha symbol compositing & 144p downscale
  const workCanvas = document.createElement("canvas");
  workCanvas.width = CANVAS_SIZE;
  workCanvas.height = CANVAS_SIZE;
  const workCtx = workCanvas.getContext("2d");

  const symbolCanvas = document.createElement("canvas");
  symbolCanvas.width = CANVAS_SIZE;
  symbolCanvas.height = CANVAS_SIZE;
  const symbolCtx = symbolCanvas.getContext("2d");

  const lowResCanvas = document.createElement("canvas");
  const lowResCtx = lowResCanvas.getContext("2d");

  const state = {
    mode: "berhasil", // 'proses' | 'berhasil' | 'gagal'
    quality: "1080p", // '1080p' | '144p'
    zoom: 1.0,
    offsetX: 0,
    offsetY: 0,
    userImage: null,
    sampleImage: null,
    challengeOpened: false,
    isVerifying: false,
  };

  // ==========================================================================
  // 1. APPLY CONFIG TEXTS & SINGLE STREAM LINK
  // ==========================================================================
  function initConfigUI() {
    if (cfg.authTopHint) {
      document.getElementById("rcAuthTopText").textContent = cfg.authTopHint;
    }
    if (cfg.footerProtectedHint) {
      document.getElementById("rcFooterProtectedText").textContent =
        cfg.footerProtectedHint;
    }
    if (cfg.headerSmall) {
      document.getElementById("rcHeaderSmall").textContent = cfg.headerSmall;
    }
    if (cfg.headerTitle) {
      document.getElementById("rcHeaderTitle").textContent = cfg.headerTitle;
    }
    if (cfg.headerHint) {
      document.getElementById("rcHeaderHint").textContent = cfg.headerHint;
    }
    if (cfg.popupTitle) {
      document.getElementById("promoModalTitle").textContent = cfg.popupTitle;
    }
    if (cfg.popupArtists) {
      document.getElementById("promoModalArtists").textContent = cfg.popupArtists;
    }
    if (cfg.popupDescription) {
      document.getElementById("promoModalDesc").textContent = cfg.popupDescription;
    }
    if (cfg.streamButtonLabel) {
      document.getElementById("streamBtnLabel").textContent = cfg.streamButtonLabel;
    }
    if (cfg.releaseSoonText) {
      document.getElementById("releaseSoonText").textContent = cfg.releaseSoonText;
    }
  }

  // ==========================================================================
  // 2. ANIMATED INITIAL reCAPTCHA LOADING -> OPEN CHALLENGE CARD
  // ==========================================================================
  const rcAnchorBox = document.getElementById("rcAnchorBox");
  const rcCheckboxWrap = document.getElementById("rcCheckboxWrap");
  const rcAnchorLabel = document.getElementById("rcAnchorLabel");
  const rcChallengeCard = document.getElementById("rcChallengeCard");

  let introTimerA = null;
  let introTimerB = null;

  function startIntroAnimation() {
    rcAnchorLabel.textContent = "I'm not a robot";

    // Brief pause on checkbox, then automatically trigger CAPTCHA blue spinning loader
    introTimerA = setTimeout(() => {
      triggerChallengeLoading();
    }, 360);
  }

  function triggerChallengeLoading() {
    if (state.challengeOpened) return;
    clearTimeout(introTimerA);
    rcCheckboxWrap.classList.remove("is-verified");
    rcCheckboxWrap.classList.add("is-loading");
    rcAnchorLabel.textContent = "Verifying...";

    introTimerB = setTimeout(() => {
      state.challengeOpened = true;
      rcAnchorBox.classList.add("is-compact");
      rcAnchorLabel.textContent = "I'm not a robot";
      rcChallengeCard.hidden = false;
      document.getElementById("rcMicroHint").hidden = false;
      renderMemeCanvas();
    }, 950);
  }

  rcAnchorBox.addEventListener("click", () => {
    if (!state.challengeOpened) {
      triggerChallengeLoading();
    }
  });

  // ==========================================================================
  // 3. LOAD REAL ATTACHED MONKEY PHOTO AS DEFAULT SAMPLE
  // ==========================================================================
  function loadDefaultMonkeySample() {
    const img = new Image();
    img.onload = () => {
      state.sampleImage = img;
      renderMemeCanvas();
    };
    if (window.MONKEY_SAMPLE_SRC) {
      img.src = window.MONKEY_SAMPLE_SRC;
    } else {
      img.crossOrigin = "anonymous";
      img.src = "./assets/monkey-sample.jpg";
    }
  }

  // ==========================================================================
  // 4. MEME OVERLAY & CAPTION RENDERER (1080p Full HD vs 144p)
  // ==========================================================================
  function getCaptionLines() {
    if (state.mode === "proses") return ["PROSES", "VERIFIKASI"];
    if (state.mode === "berhasil") return ["VERIFIKASI", "BERHASIL"];
    return ["VERIFIKASI", "TETOT"];
  }

  function drawVerificationGraphic(g) {
    g.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const cx = CANVAS_SIZE * 0.5;
    const cy = CANVAS_SIZE * 0.465;
    const R = 334;

    if (state.mode === "berhasil") {
      // Single-layer green circle + flat-ended checkmark
      g.strokeStyle = "#33ad3d";
      g.lineWidth = 86;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();

      g.beginPath();
      g.lineWidth = 96;
      g.lineCap = "butt";
      g.lineJoin = "miter";
      g.miterLimit = 4;
      g.moveTo(cx - R * 0.53, cy + R * 0.03);
      g.lineTo(cx - R * 0.11, cy + R * 0.44);
      g.lineTo(cx + R * 0.56, cy - R * 0.27);
      g.stroke();
    } else if (state.mode === "proses") {
      // Green loading ring with curved mint spinner arc & left accent segment
      g.lineCap = "round";

      g.strokeStyle = "#22962e";
      g.lineWidth = 114;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();

      g.strokeStyle = "#7cf27e";
      g.lineWidth = 82;
      g.beginPath();
      g.arc(cx, cy, R, -1.26, 0.84, false);
      g.stroke();

      g.strokeStyle = "#106e1b";
      g.lineWidth = 74;
      g.beginPath();
      g.arc(cx, cy, R, 2.52, 3.46, false);
      g.stroke();

      const dotAngle = 2.38;
      g.fillStyle = "#78ee7b";
      g.beginPath();
      g.arc(
        cx + Math.cos(dotAngle) * R,
        cy + Math.sin(dotAngle) * R,
        36,
        0,
        Math.PI * 2
      );
      g.fill();
    } else {
      // Red failure ring + bold centered red X
      if (state.quality === "144p") {
        g.strokeStyle = "rgba(42, 138, 48, 0.5)";
        g.lineWidth = 98;
        g.beginPath();
        g.arc(cx, cy, R + 2, 0, Math.PI * 2);
        g.stroke();
      }

      g.strokeStyle = "#ef2317";
      g.lineWidth = 88;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();

      const arm = R * 0.41;
      g.lineWidth = 88;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(cx - arm, cy - arm);
      g.lineTo(cx + arm, cy + arm);
      g.moveTo(cx + arm, cy - arm);
      g.lineTo(cx - arm, cy + arm);
      g.stroke();
    }
  }

  function drawMemeCaption(g, lines) {
    const [line1, line2] = lines;
    const baseSize = 122;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
    g.miterLimit = 2;

    const drawLine = (text, y) => {
      if (!text) return;
      g.font = `900 ${baseSize}px Impact, 'Anton', 'Arial Black', sans-serif`;
      g.lineWidth = 18;
      g.strokeStyle = "#000000";
      g.strokeText(text, CANVAS_SIZE / 2, y);
      g.fillStyle = "#ffffff";
      g.fillText(text, CANVAS_SIZE / 2, y);
    };

    drawLine(line1, 902);
    drawLine(line2, 1026);
  }

  function renderMemeCanvas() {
    workCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    workCtx.fillStyle = "#ffffff";
    workCtx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const activeImg = state.userImage || state.sampleImage;
    if (activeImg) {
      const iw = activeImg.naturalWidth || activeImg.width;
      const ih = activeImg.naturalHeight || activeImg.height;
      const baseScale = Math.max(CANVAS_SIZE / iw, CANVAS_SIZE / ih);
      const finalScale = baseScale * state.zoom;
      const drawW = iw * finalScale;
      const drawH = ih * finalScale;

      workCtx.save();
      workCtx.translate(
        CANVAS_SIZE / 2 + state.offsetX,
        CANVAS_SIZE / 2 + state.offsetY
      );
      workCtx.drawImage(activeImg, -drawW / 2, -drawH / 2, drawW, drawH);
      workCtx.restore();
    }

    // Composite uniform translucent verification symbol layer
    drawVerificationGraphic(symbolCtx);
    workCtx.save();
    workCtx.globalAlpha = state.mode === "gagal" ? 0.84 : 0.75;
    workCtx.drawImage(symbolCanvas, 0, 0);
    workCtx.restore();

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    if (state.quality === "144p") {
      // Authentic 144p low-resolution rasterization
      const targetRes = 144;
      lowResCanvas.width = targetRes;
      lowResCanvas.height = targetRes;
      lowResCtx.imageSmoothingEnabled = true;
      lowResCtx.drawImage(workCanvas, 0, 0, targetRes, targetRes);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "low";
      ctx.filter = "contrast(1.1) saturate(1.12)";
      ctx.drawImage(lowResCanvas, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.restore();

      // Soften Impact caption slightly to match 144p compression
      symbolCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      drawMemeCaption(symbolCtx, getCaptionLines());
      const textRes = 380;
      lowResCanvas.width = textRes;
      lowResCanvas.height = textRes;
      lowResCtx.clearRect(0, 0, textRes, textRes);
      lowResCtx.drawImage(symbolCanvas, 0, 0, textRes, textRes);
      ctx.drawImage(lowResCanvas, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
    } else {
      // 1080p Full HD
      ctx.drawImage(workCanvas, 0, 0);
      drawMemeCaption(ctx, getCaptionLines());
    }
  }

  function pulseCanvasRefresh() {
    canvas.classList.add("is-fading");
    setTimeout(() => {
      renderMemeCanvas();
      canvas.classList.remove("is-fading");
    }, 90);
  }

  // ==========================================================================
  // 5. CONTROLS: UPLOAD PHOTO, 3 MODES, 2 QUALITIES, ZOOM & DRAG
  // ==========================================================================
  const photoUploadInput = document.getElementById("photoUploadInput");
  const rcCanvasLoading = document.getElementById("rcCanvasLoading");

  function handleFileUpload(file) {
    if (!file || !file.type.startsWith("image/")) return;
    rcCanvasLoading.hidden = false;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        setTimeout(() => {
          state.userImage = img;
          state.offsetX = 0;
          state.offsetY = 0;
          setZoom(1.0);
          document.getElementById("uploadBtnLabel").textContent = "Change Photo";
          rcCanvasLoading.hidden = true;
          renderMemeCanvas();
        }, 260);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  photoUploadInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      handleFileUpload(file);
      photoUploadInput.value = "";
    }
  });

  document.getElementById("btnUploadIcon").addEventListener("click", () => {
    photoUploadInput.click();
  });

  // 3 Verification Modes
  const modeButtons = document.querySelectorAll("[data-mode]");
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.mode === btn.dataset.mode) return;
      state.mode = btn.dataset.mode;
      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-checked", active ? "true" : "false");
      });
      pulseCanvasRefresh();
    });
  });

  // 2 Quality Modes (1080p Full HD vs 144p)
  const qualityButtons = document.querySelectorAll("[data-quality]");
  qualityButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.quality === btn.dataset.quality) return;
      state.quality = btn.dataset.quality;
      qualityButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-checked", active ? "true" : "false");
      });
      renderMemeCanvas();
    });
  });

  // Zoom Slider & +/- Step Buttons
  const zoomSlider = document.getElementById("zoomSlider");
  const zoomVal = document.getElementById("zoomVal");

  function setZoom(z) {
    const clamped = Math.min(2.5, Math.max(0.5, z));
    state.zoom = clamped;
    const pct = Math.round(clamped * 100);
    zoomSlider.value = String(pct);
    zoomVal.textContent = `${pct}%`;
    renderMemeCanvas();
  }

  zoomSlider.addEventListener("input", (e) => {
    setZoom(Number(e.target.value) / 100);
  });

  document.getElementById("btnZoomOut").addEventListener("click", () => {
    setZoom(state.zoom - 0.1);
  });

  document.getElementById("btnZoomIn").addEventListener("click", () => {
    setZoom(state.zoom + 0.1);
  });

  // Drag / Pinch-to-Zoom / Wheel Zoom on Canvas
  const viewport = document.getElementById("canvasViewport");
  const pointers = new Map();
  let lastX = 0;
  let lastY = 0;
  let lastPinch = null;

  viewport.addEventListener("pointerdown", (e) => {
    viewport.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinch && lastPinch > 10) {
        setZoom(state.zoom * (dist / lastPinch));
      }
      lastPinch = dist;
      return;
    }

    if (pointers.size === 1) {
      const rect = viewport.getBoundingClientRect();
      const scale = CANVAS_SIZE / Math.max(1, rect.width);
      state.offsetX += (e.clientX - lastX) * scale;
      state.offsetY += (e.clientY - lastY) * scale;
      lastX = e.clientX;
      lastY = e.clientY;
      renderMemeCanvas();
    }
  });

  function releasePointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = null;
  }

  viewport.addEventListener("pointerup", releasePointer);
  viewport.addEventListener("pointercancel", releasePointer);

  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      setZoom(state.zoom + (e.deltaY < 0 ? 0.08 : -0.08));
    },
    { passive: false }
  );

  viewport.addEventListener("dragover", (e) => e.preventDefault());
  viewport.addEventListener("drop", (e) => {
    e.preventDefault();
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  });

  // Reload / Reset Icon
  document.getElementById("btnReset").addEventListener("click", () => {
    const isTransformed =
      Math.abs(state.zoom - 1.0) > 0.01 ||
      Math.abs(state.offsetX) > 1 ||
      Math.abs(state.offsetY) > 1;

    if (isTransformed) {
      state.offsetX = 0;
      state.offsetY = 0;
      setZoom(1.0);
    } else if (state.userImage) {
      // Second tap when already centered resets back to original monkey sample
      state.userImage = null;
      document.getElementById("uploadBtnLabel").textContent = "Upload Photo";
      pulseCanvasRefresh();
    } else {
      pulseCanvasRefresh();
    }
  });

  // ==========================================================================
  // 6. ANIMATED VERIFY -> DOWNLOAD PNG -> SINGLE-LINK CAPTCHA POPUP
  // ==========================================================================
  const btnVerifyDownload = document.getElementById("btnVerifyDownload");
  const verifyBtnText = document.getElementById("verifyBtnText");
  const verifyBtnLoader = document.getElementById("verifyBtnLoader");
  const promoModalBackdrop = document.getElementById("promoModalBackdrop");
  const promoModalDesc = document.getElementById("promoModalDesc");

  function openPromoPopup(wasDownloaded) {
    const statusBox = document.getElementById("modalDownloadStatus");
    if (statusBox) {
      statusBox.hidden = !wasDownloaded;
    }
    const releaseSoonNotice = document.getElementById("releaseSoonNotice");
    if (releaseSoonNotice) {
      releaseSoonNotice.hidden = true;
    }
    promoModalDesc.textContent =
      cfg.popupDescription || "Foto berhasil didownload.";
    promoModalBackdrop.hidden = false;
  }

  document.getElementById("btnSingleStreamLink").addEventListener("click", () => {
    const targetUrl = (cfg.streamUrl || "").trim();
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const releaseSoonNotice = document.getElementById("releaseSoonNotice");
    if (releaseSoonNotice) {
      releaseSoonNotice.hidden = false;
    }
  });

  function closePromoPopup() {
    promoModalBackdrop.hidden = true;
  }

  btnVerifyDownload.addEventListener("click", () => {
    if (state.isVerifying) return;
    state.isVerifying = true;

    // Authentic CAPTCHA verifying animation before downloading & opening popup
    btnVerifyDownload.disabled = true;
    verifyBtnText.textContent = "VERIFYING";
    verifyBtnLoader.hidden = false;
    rcCanvasLoading.hidden = false;
    rcCheckboxWrap.classList.remove("is-verified");
    rcCheckboxWrap.classList.add("is-loading");
    rcAnchorLabel.textContent = "Verifying...";

    setTimeout(() => {
      renderMemeCanvas();
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.download = `verifikasi-${state.mode}-${state.quality}.png`;
      a.href = dataUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Update CAPTCHA anchor to green checkmark Verified!
      rcCheckboxWrap.classList.remove("is-loading");
      rcCheckboxWrap.classList.add("is-verified");
      rcAnchorLabel.textContent = "I'm not a robot";

      // Restore button & show Single-Link Promo Popup
      rcCanvasLoading.hidden = true;
      verifyBtnLoader.hidden = true;
      verifyBtnText.textContent = "VERIFY";
      btnVerifyDownload.disabled = false;
      state.isVerifying = false;

      openPromoPopup(true);
    }, 620);
  });

  document.getElementById("btnInfoPopup").addEventListener("click", () => {
    openPromoPopup(false);
  });
  document.getElementById("btnFooterHintOpen").addEventListener("click", () => {
    openPromoPopup(false);
  });

  document.getElementById("btnCloseModal").addEventListener("click", closePromoPopup);
  promoModalBackdrop.addEventListener("click", (e) => {
    if (e.target === promoModalBackdrop) closePromoPopup();
  });

  // ==========================================================================
  // 7. BOOTSTRAP
  // ==========================================================================
  initConfigUI();
  loadDefaultMonkeySample();
  startIntroAnimation();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderMemeCanvas();
    });
  }
})();
