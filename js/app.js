/**
 * app.js - Điều phối toàn bộ 4 chặng trải nghiệm:
 * 1. Cổng an ninh (mật mã 2225, gợi ý tăng dần độ dễ, Easter Egg 2522)
 * 2. Hiển thị vé hạng thương gia (Boarding Pass)
 * 3. Cào lớp nhũ vàng mở điểm đến bí mật
 * 4. Xác nhận Check-in, đóng dấu mộc, bắn pháo giấy, phát nhạc & tải ảnh vé
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.FLIGHT_CONFIG;
  if (!cfg) {
    console.error("Thiếu file js/config.js hoặc biến window.FLIGHT_CONFIG.");
    return;
  }

  // --- DOM Elements ---
  const gateScreen = document.getElementById("gate-screen");
  const ticketScreen = document.getElementById("ticket-screen");
  const passcodeCard = document.getElementById("passcode-card");
  const passcodeInput = document.getElementById("passcode-input");
  const passcodeDots = document.querySelectorAll(".passcode-dot");
  const unlockBtn = document.getElementById("unlock-btn");
  const hintBox = document.getElementById("hint-box");
  const hintText = document.getElementById("hint-text");
  const attemptBadge = document.getElementById("attempt-badge");

  const scratchWrapper = document.getElementById("scratch-wrapper");
  const scratchCanvas = document.getElementById("scratch-canvas");
  const scratchStatus = document.getElementById("scratch-status");

  const checkinBtn = document.getElementById("checkin-btn");
  const confirmedStamp = document.getElementById("confirmed-stamp");
  const checkinResult = document.getElementById("checkin-result");
  const checkinMessage = document.getElementById("checkin-message");
  const saveTicketBtn = document.getElementById("save-ticket-btn");
  const boardingPassCard = document.getElementById("boarding-pass-card");

  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const photoFrame = document.getElementById("photo-frame");
  const couplePhoto = document.getElementById("couple-photo");

  // --- Trạng thái ứng dụng ---
  const state = {
    wrongAttempts: 0,
    isUnlocked: false,
    isScratched: false,
    isCheckedIn: false,
    scratchInstance: null,
    audio: null,
    isMusicAvailable: false,
    isMusicPlaying: false
  };

  // --- 1. Đổ dữ liệu từ config.js vào giao diện qua data-field ---
  function hydrateTicketData() {
    const fieldMap = {
      airlineName: cfg.airlineName,
      cabinClass: cfg.cabinClass,
      flightCode: cfg.flightCode,
      gate: cfg.gate,
      seat: cfg.seat,
      passenger: cfg.passenger,
      captain: cfg.captain,
      flightDate: cfg.flightDate,
      boardingTime: cfg.boardingTime,
      pickupPoint: cfg.pickupPoint,
      dressCode: cfg.dressCode,
      baggage: cfg.baggage,
      destinationSecret: cfg.destinationSecret,
      destinationSubnote: cfg.destinationSubnote,
      stampTitle: cfg.checkin.stampTitle,
      stampSubtitle: cfg.checkin.stampSubtitle
    };

    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.getAttribute("data-field");
      if (fieldMap[key] !== undefined) {
        el.textContent = fieldMap[key];
      }
    });

    if (hintText) {
      hintText.textContent = cfg.security.defaultHint;
    }

    if (checkinBtn) {
      checkinBtn.disabled = true;
      checkinBtn.textContent = cfg.checkin.lockedButtonText;
    }
  }

  // --- 2. Xử lý tài nguyên tùy chọn (nhạc nền & ảnh kỷ niệm trong assets/) ---
  function initOptionalAssets() {
    // Kiểm tra ảnh kỷ niệm (ẩn khung nếu chưa thêm assets/photo.jpg)
    if (couplePhoto && cfg.assets && cfg.assets.photoPath) {
      couplePhoto.addEventListener("error", () => {
        if (photoFrame) photoFrame.style.display = "none";
      });
      couplePhoto.addEventListener("load", () => {
        if (photoFrame) photoFrame.classList.add("is-loaded");
      });
      couplePhoto.src = cfg.assets.photoPath;
    } else if (photoFrame) {
      photoFrame.style.display = "none";
    }

    // Kiểm tra nhạc nền (ẩn nút nhạc nếu chưa thêm assets/music.mp3)
    if (cfg.assets && cfg.assets.musicPath) {
      const audio = new Audio();
      audio.src = cfg.assets.musicPath;
      audio.loop = true;
      audio.volume = 0.45;
      audio.preload = "metadata";

      audio.addEventListener("canplaythrough", () => {
        state.audio = audio;
        state.isMusicAvailable = true;
        if (musicToggleBtn) {
          musicToggleBtn.hidden = false;
          musicToggleBtn.classList.add("is-available");
        }
      });

      audio.addEventListener("error", () => {
        state.isMusicAvailable = false;
        if (musicToggleBtn) {
          musicToggleBtn.hidden = true;
        }
      });

      if (musicToggleBtn) {
        musicToggleBtn.hidden = true;
        musicToggleBtn.addEventListener("click", () => {
          toggleMusic();
        });
      }
    }
  }

  function playMusicIfReady() {
    if (!state.isMusicAvailable || !state.audio || state.isMusicPlaying) return;
    state.audio
      .play()
      .then(() => {
        state.isMusicPlaying = true;
        if (musicToggleBtn) {
          musicToggleBtn.classList.add("is-playing");
          musicToggleBtn.setAttribute("aria-pressed", "true");
        }
      })
      .catch(() => {
        // Trình duyệt có thể chặn autoplay nếu chưa đủ tương tác
      });
  }

  function toggleMusic() {
    if (!state.isMusicAvailable || !state.audio) return;
    if (state.isMusicPlaying) {
      state.audio.pause();
      state.isMusicPlaying = false;
      if (musicToggleBtn) {
        musicToggleBtn.classList.remove("is-playing");
        musicToggleBtn.setAttribute("aria-pressed", "false");
      }
    } else {
      playMusicIfReady();
    }
  }

  // --- 3. Logic Chặng 1: Cổng An Ninh (Mật khẩu & Gợi ý trừu tượng) ---
  function sanitizePasscode(val) {
    return (val || "").replace(/[^0-9]/g, "").slice(0, 4);
  }

  function syncPasscodeDots(code) {
    passcodeDots.forEach((dot, idx) => {
      const char = code[idx] || "";
      dot.classList.toggle("is-filled", Boolean(char));
      if (dot.hasAttribute("data-show-digit")) {
        dot.textContent = char;
      }
    });
  }

  function triggerShake(element) {
    if (!element) return;
    element.classList.remove("is-shaking");
    void element.offsetWidth; // Force reflow để animation chạy lại mượt
    element.classList.add("is-shaking");
  }

  function showHintMessage(message, type) {
    if (!hintText || !hintBox) return;
    hintBox.classList.remove("is-error", "is-easter-egg", "is-success");
    if (type) hintBox.classList.add(type);
    hintText.textContent = message;
  }

  function verifyPasscode() {
    if (state.isUnlocked || !passcodeInput) return;
    const code = sanitizePasscode(passcodeInput.value);

    if (code.length < 4) {
      triggerShake(passcodeCard || passcodeInput);
      return;
    }

    // Trường hợp đúng mật mã: 2225
    if (code === cfg.security.passcode) {
      state.isUnlocked = true;
      showHintMessage("Mật mã chính xác. Chào mừng hành khách lên chuyến bay!", "is-success");
      playMusicIfReady();

      setTimeout(() => {
        openBoardingPass();
      }, 420);
      return;
    }

    // Trường hợp Easter Egg: nhập ngược 2522
    if (code === cfg.security.easterEggCode) {
      triggerShake(passcodeCard || passcodeInput);
      showHintMessage(cfg.security.easterEggMessage, "is-easter-egg");
      clearPasscodeInputDelayed();
      return;
    }

    // Trường hợp nhập sai thông thường -> tăng dần độ dễ của gợi ý
    state.wrongAttempts += 1;
    const hints = cfg.security.wrongHints;
    const hintIdx = Math.min(state.wrongAttempts - 1, hints.length - 1);

    triggerShake(passcodeCard || passcodeInput);
    showHintMessage(hints[hintIdx], "is-error");

    if (attemptBadge) {
      attemptBadge.hidden = false;
      attemptBadge.textContent = `Gợi ý chặng ${hintIdx + 1}/${hints.length}`;
    }

    clearPasscodeInputDelayed();
  }

  function clearPasscodeInputDelayed() {
    setTimeout(() => {
      if (!state.isUnlocked && passcodeInput) {
        passcodeInput.value = "";
        syncPasscodeDots("");
        passcodeInput.focus();
      }
    }, 520);
  }

  function bindSecurityEvents() {
    if (passcodeInput) {
      passcodeInput.addEventListener("input", () => {
        const clean = sanitizePasscode(passcodeInput.value);
        if (passcodeInput.value !== clean) {
          passcodeInput.value = clean;
        }
        syncPasscodeDots(clean);

        if (clean.length === 4) {
          setTimeout(() => verifyPasscode(), 180);
        }
      });

      passcodeInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          verifyPasscode();
        }
      });
    }

    if (unlockBtn) {
      unlockBtn.addEventListener("click", () => {
        verifyPasscode();
      });
    }

    // Hỗ trợ bàn phím số cảm ứng trên giao diện (nếu HTML có nút [data-key])
    document.querySelectorAll("[data-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!passcodeInput || state.isUnlocked) return;
        const digit = btn.getAttribute("data-key");
        const next = sanitizePasscode(passcodeInput.value + digit);
        passcodeInput.value = next;
        syncPasscodeDots(next);
        if (next.length === 4) {
          setTimeout(() => verifyPasscode(), 180);
        }
      });
    });

    const delBtn = document.querySelector('[data-action="delete"]');
    if (delBtn && passcodeInput) {
      delBtn.addEventListener("click", () => {
        if (state.isUnlocked) return;
        const next = passcodeInput.value.slice(0, -1);
        passcodeInput.value = next;
        syncPasscodeDots(next);
      });
    }
  }

  // --- 4. Chuyển sang Chặng 2 & Khởi tạo Chặng 3 (Cào thẻ mở điểm đến) ---
  function openBoardingPass() {
    if (gateScreen) {
      gateScreen.classList.add("is-exiting");
      setTimeout(() => {
        gateScreen.hidden = true;
      }, 360);
    }

    if (ticketScreen) {
      ticketScreen.hidden = false;
      requestAnimationFrame(() => {
        ticketScreen.classList.add("is-visible");
        initScratchCard();
      });
    }
  }

  function initScratchCard() {
    if (!scratchCanvas || typeof window.ScratchCard !== "function") return;
    if (state.scratchInstance) {
      state.scratchInstance.init();
      return;
    }

    state.scratchInstance = new window.ScratchCard({
      canvas: scratchCanvas,
      coverTitle: cfg.scratch.coverTitle,
      coverSubtitle: cfg.scratch.coverSubtitle,
      brushRadius: cfg.scratch.brushRadius,
      threshold: cfg.scratch.revealThreshold,
      onProgress: (ratio) => {
        if (scratchStatus && !state.isScratched) {
          const pct = Math.min(100, Math.round((ratio / cfg.scratch.revealThreshold) * 100));
          scratchStatus.textContent =
            pct < 100 ? `Đang mở khóa điểm đến... ${pct}%` : "Điểm đến đã được hé lộ ✨";
        }
      },
      onComplete: () => {
        handleScratchComplete();
      }
    });
  }

  function handleScratchComplete() {
    if (state.isScratched) return;
    state.isScratched = true;

    if (scratchWrapper) {
      scratchWrapper.classList.add("is-revealed");
    }
    if (scratchStatus) {
      scratchStatus.textContent = "Điểm đến đã mở — sẵn sàng Check-in!";
    }
    if (checkinBtn) {
      checkinBtn.disabled = false;
      checkinBtn.classList.add("is-ready");
      checkinBtn.textContent = cfg.checkin.readyButtonText;
    }

    // Hiệu ứng lấp lánh nhẹ khi vừa cào xong
    fireLuxuryConfetti(0.55);
  }

  // --- 5. Chặng 4: Xác nhận Check-in, Pháo giấy & Lưu ảnh vé ---
  function fireLuxuryConfetti(intensity) {
    if (typeof window.confetti !== "function") return;
    const colors = ["#d4af37", "#f3df9e", "#ffffff", "#1e3a5f", "#c9a227"];
    const scale = intensity || 1;

    window.confetti({
      particleCount: Math.round(70 * scale),
      spread: 68,
      origin: { y: 0.65 },
      colors
    });

    if (scale >= 1) {
      setTimeout(() => {
        window.confetti({
          particleCount: 45,
          angle: 60,
          spread: 55,
          origin: { x: 0.1, y: 0.7 },
          colors
        });
        window.confetti({
          particleCount: 45,
          angle: 120,
          spread: 55,
          origin: { x: 0.9, y: 0.7 },
          colors
        });
      }, 240);
    }
  }

  function handleCheckin() {
    if (!state.isScratched || state.isCheckedIn) return;
    state.isCheckedIn = true;

    playMusicIfReady();

    if (confirmedStamp) {
      confirmedStamp.hidden = false;
      requestAnimationFrame(() => {
        confirmedStamp.classList.add("is-stamped");
      });
    }

    if (checkinBtn) {
      checkinBtn.disabled = true;
      checkinBtn.classList.remove("is-ready");
      checkinBtn.classList.add("is-completed");
      checkinBtn.textContent = cfg.checkin.completedButtonText;
    }

    if (checkinMessage) {
      checkinMessage.textContent = cfg.checkin.successMessage;
    }

    if (checkinResult) {
      checkinResult.hidden = false;
      requestAnimationFrame(() => {
        checkinResult.classList.add("is-visible");
      });
    }

    fireLuxuryConfetti(1);
  }

  async function handleSaveTicket() {
    if (!boardingPassCard || !saveTicketBtn) return;

    const originalText = saveTicketBtn.textContent;
    saveTicketBtn.disabled = true;
    saveTicketBtn.textContent = "Đang xuất ảnh vé VIP...";

    try {
      if (typeof window.html2canvas !== "function") {
        throw new Error("html2canvas chưa sẵn sàng");
      }

      const canvas = await window.html2canvas(boardingPassCard, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
        logging: false
      });

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = cfg.checkin.saveFileName || "boarding-pass-vip.png";
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      saveTicketBtn.textContent = "Đã lưu vé! Gửi cho cơ trưởng nhé ✈️";
      setTimeout(() => {
        saveTicketBtn.disabled = false;
        saveTicketBtn.textContent = originalText;
      }, 2600);
    } catch (err) {
      console.warn("Không thể tự động tải ảnh:", err);
      saveTicketBtn.disabled = false;
      saveTicketBtn.textContent = "Hãy chụp màn hình tấm vé gửi anh nhé 📸";
    }
  }

  function bindTicketEvents() {
    if (checkinBtn) {
      checkinBtn.addEventListener("click", handleCheckin);
    }
    if (saveTicketBtn) {
      saveTicketBtn.addEventListener("click", handleSaveTicket);
    }
  }

  // --- Khởi chạy ứng dụng ---
  hydrateTicketData();
  initOptionalAssets();
  bindSecurityEvents();
  bindTicketEvents();
});
