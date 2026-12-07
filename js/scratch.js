/**
 * ScratchCard - Xử lý lớp phủ nhũ vàng hạng thương gia bằng HTML5 Canvas
 * Hỗ trợ mượt mà cả cảm ứng điện thoại (Pointer Events) và chuột máy tính.
 */
(function (global) {
  class ScratchCard {
    constructor(options) {
      this.canvas = options.canvas;
      this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
      this.coverTitle = options.coverTitle || "CÀO NHẸ ĐỂ MỞ ĐIỂM ĐẾN";
      this.coverSubtitle = options.coverSubtitle || "Chà nhẹ ngón tay lên đây ✨";
      this.brushRadius = options.brushRadius || 24;
      this.threshold = options.threshold || 0.52;
      this.onProgress = options.onProgress || function () {};
      this.onComplete = options.onComplete || function () {};

      this.isDrawing = false;
      this.isCompleted = false;
      this.lastPoint = null;
      this.lastCheckTime = 0;
      this.cssWidth = 0;
      this.cssHeight = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this._bindEvents();
      this.init();
    }

    init() {
      if (!this.canvas || this.isCompleted) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      this.cssWidth = Math.round(rect.width);
      this.cssHeight = Math.round(rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.round(this.cssWidth * this.dpr);
      this.canvas.height = Math.round(this.cssHeight * this.dpr);
      this.canvas.style.width = this.cssWidth + "px";
      this.canvas.style.height = this.cssHeight + "px";
      this.canvas.style.touchAction = "none";
      this.canvas.style.opacity = "1";
      this.canvas.style.pointerEvents = "auto";

      this._drawGoldFoil();
    }

    _drawGoldFoil() {
      const ctx = this.ctx;
      const w = this.cssWidth;
      const h = this.cssHeight;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      // 1. Nền kim loại Champagne Gold sang trọng
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#b8903b");
      grad.addColorStop(0.28, "#e8cf86");
      grad.addColorStop(0.5, "#d4af37");
      grad.addColorStop(0.75, "#f3df9e");
      grad.addColorStop(1, "#a67c24");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 2. Đường vân ánh kim chéo tinh tế (brushed metallic foil)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1;
      for (let i = -h; i < w + h; i += 10) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
      }

      // 3. Viền khung mảnh bên trong
      ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      // 4. Hạt lấp lánh nhẹ
      ctx.fillStyle = "rgba(255, 250, 230, 0.45)";
      const seedCount = 24;
      for (let i = 0; i < seedCount; i++) {
        const px = ((i * 73 + 19) % 97) / 97 * (w - 28) + 14;
        const py = ((i * 41 + 11) % 89) / 89 * (h - 28) + 14;
        const r = (i % 3 === 0) ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Chữ hướng dẫn giữa thẻ cào
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillStyle = "#16213e";
      ctx.font = "700 13px 'Montserrat', 'Be Vietnam Pro', system-ui, sans-serif";
      ctx.fillText(this.coverTitle, w / 2, h / 2 - 9);

      ctx.fillStyle = "rgba(22, 33, 62, 0.78)";
      ctx.font = "500 11.5px 'Be Vietnam Pro', system-ui, sans-serif";
      ctx.fillText(this.coverSubtitle, w / 2, h / 2 + 12);

      ctx.restore();
    }

    _getPointerPos(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    _scratchTo(point) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = this.brushRadius * 2;

      if (this.lastPoint) {
        ctx.beginPath();
        ctx.moveTo(this.lastPoint.x, this.lastPoint.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(point.x, point.y, this.brushRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this.lastPoint = point;
    }

    _checkProgress(force) {
      if (this.isCompleted) return;
      const now = Date.now();
      if (!force && now - this.lastCheckTime < 140) return;
      this.lastCheckTime = now;

      const w = this.canvas.width;
      const h = this.canvas.height;
      if (!w || !h) return;

      const imageData = this.ctx.getImageData(0, 0, w, h).data;
      let cleared = 0;
      let total = 0;
      // Lấy mẫu bước nhảy để đảm bảo 60fps trên mọi điện thoại
      const step = 16;

      for (let i = 3; i < imageData.length; i += 4 * step) {
        total++;
        if (imageData[i] < 90) {
          cleared++;
        }
      }

      const ratio = total > 0 ? cleared / total : 0;
      this.onProgress(ratio);

      if (ratio >= this.threshold) {
        this.complete();
      }
    }

    complete() {
      if (this.isCompleted) return;
      this.isCompleted = true;
      this.isDrawing = false;

      this.canvas.style.transition = "opacity 0.55s ease";
      this.canvas.style.opacity = "0";
      this.canvas.style.pointerEvents = "none";

      setTimeout(() => {
        if (this.ctx) {
          this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
      }, 560);

      this.onProgress(1);
      this.onComplete();
    }

    _bindEvents() {
      const onDown = (e) => {
        if (this.isCompleted) return;
        e.preventDefault();
        this.isDrawing = true;
        if (this.canvas.setPointerCapture) {
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
        const pt = this._getPointerPos(e);
        this.lastPoint = pt;
        this._scratchTo(pt);
        this._checkProgress(false);
      };

      const onMove = (e) => {
        if (!this.isDrawing || this.isCompleted) return;
        e.preventDefault();
        const pt = this._getPointerPos(e);
        this._scratchTo(pt);
        this._checkProgress(false);
      };

      const onUp = () => {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        this.lastPoint = null;
        this._checkProgress(true);
      };

      this.canvas.addEventListener("pointerdown", onDown);
      this.canvas.addEventListener("pointermove", onMove);
      this.canvas.addEventListener("pointerup", onUp);
      this.canvas.addEventListener("pointercancel", onUp);

      // Tự căn chỉnh lại kích thước khi khung vé mới hiện ra hoặc xoay màn hình
      if (typeof ResizeObserver !== "undefined" && this.canvas.parentElement) {
        this.resizeObserver = new ResizeObserver(() => {
          if (this.isCompleted) return;
          const rect = this.canvas.parentElement.getBoundingClientRect();
          const newW = Math.round(rect.width);
          const newH = Math.round(rect.height);
          if (newW > 10 && newH > 10 && (Math.abs(newW - this.cssWidth) > 4 || Math.abs(newH - this.cssHeight) > 4)) {
            this.init();
          }
        });
        this.resizeObserver.observe(this.canvas.parentElement);
      }
    }
  }

  global.ScratchCard = ScratchCard;
})(window);
