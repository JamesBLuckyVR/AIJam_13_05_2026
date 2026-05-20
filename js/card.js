// Card rendering and 2D canvas fold/peel mechanic
const Card = (() => {
  const W = 280;
  const H = 400;

  // ── Canvas drawing helpers ──────────────────────────────────────────────

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawBack(ctx) {
    if (_cardBackImg.complete && _cardBackImg.naturalWidth > 0) {
      ctx.drawImage(_cardBackImg, 0, 0, W, H);
      return;
    }
    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1a0a2e');
    bg.addColorStop(1, '#0d1f4a');
    roundedRect(ctx, 0, 0, W, H, 14);
    ctx.fillStyle = bg;
    ctx.fill();

    // Outer gold border
    roundedRect(ctx, 3, 3, W - 6, H - 6, 11);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner decorative border
    roundedRect(ctx, 10, 10, W - 20, H - 20, 7);
    ctx.strokeStyle = 'rgba(201,162,39,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Watermark text
    ctx.save();
    ctx.font = 'bold italic 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(201,162,39,0.12)';
    ctx.fillText('Quest!', W / 2, H / 2 - 20);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = 'rgba(201,162,39,0.18)';
    ctx.fillText('by Lucky Logic', W / 2, H / 2 + 30);
    ctx.restore();

    // Diamond pattern overlay
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 0.5;
    const step = 30;
    for (let x = -H; x < W + H; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - H, H);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawFront(ctx, cardData) {
    // Parchment background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f5e9c8');
    bg.addColorStop(1, '#e4d09a');
    roundedRect(ctx, 0, 0, W, H, 14);
    ctx.fillStyle = bg;
    ctx.fill();

    // Outer border
    roundedRect(ctx, 3, 3, W - 6, H - 6, 11);
    ctx.strokeStyle = '#8b6914';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner border
    roundedRect(ctx, 10, 10, W - 20, H - 20, 7);
    ctx.strokeStyle = 'rgba(139,105,20,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // ── Type label at TOP (revealed first during peel) ──
    const labelY = 22;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    if (cardData.type === 'positive') {
      // Shadow
      ctx.fillStyle = 'rgba(0,100,0,0.2)';
      ctx.fillText(`${cardData.multiplier}×`, W / 2 + 1, labelY + 1);
      ctx.fillStyle = '#1a7a1a';
      ctx.fillText(`${cardData.multiplier}×`, W / 2, labelY);
    } else if (cardData.type === 'negative') {
      ctx.fillStyle = 'rgba(150,0,0,0.2)';
      ctx.fillText('END', W / 2 + 1, labelY + 1);
      ctx.fillStyle = '#cc0000';
      ctx.fillText('END', W / 2, labelY);
    } else if (cardData.type === 'sidequest') {
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillStyle = 'rgba(140,80,0,0.2)';
      ctx.fillText('SIDE QUEST!', W / 2 + 1, labelY + 1);
      ctx.fillStyle = '#b36800';
      ctx.fillText('SIDE QUEST!', W / 2, labelY);
    }

    // ── Sprite area (square, centered) ──
    const margin = 20;
    const spriteSize = W - margin * 2;  // 240
    const spriteX = margin;
    const spriteY = 65;

    drawSprite(ctx, cardData, spriteX, spriteY, spriteSize, spriteSize);

    // ── Card name banner below sprite ──
    const bannerPad = 8;
    const bannerH   = 52;
    const bannerX   = margin;
    const bannerY   = spriteY + spriteSize + bannerPad;
    const bannerW   = spriteSize;

    // Tannish brown fill
    roundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 6);
    ctx.fillStyle = '#c8a87e';
    ctx.fill();

    // Subtle inner border
    roundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 6);
    ctx.strokeStyle = '#8b6028';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Name text centered in banner
    ctx.font = 'italic 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3a1e00';
    ctx.fillText(cardData.name || '', W / 2, bannerY + bannerH / 2);
  }

  function drawSprite(ctx, cardData, x, y, w, h) {
    ctx.save();
    roundedRect(ctx, x, y, w, h, 8);
    ctx.clip();

    // Use real sprite image if loaded
    if (cardData.sprite) {
      const img = _spriteCache[`${cardData.type}/${cardData.sprite}`];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x, y, w, h);
        ctx.restore();
        ctx.save();
        roundedRect(ctx, x, y, w, h, 8);
        ctx.strokeStyle = '#5a3e1a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        return;
      }
    }

    if (cardData.type === 'positive') {
      // Warm golden background
      const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w / 1.5);
      grad.addColorStop(0, '#fff7d6');
      grad.addColorStop(1, '#e8b820');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      // Central icon
      ctx.font = `${Math.floor(h * 0.52)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', x + w / 2, y + h / 2 + 4);
      // Corner sparkles
      ctx.font = `${Math.floor(h * 0.14)}px serif`;
      ctx.fillStyle = 'rgba(255,200,0,0.7)';
      ctx.fillText('✦', x + w * 0.18, y + h * 0.18);
      ctx.fillText('✦', x + w * 0.82, y + h * 0.18);
      ctx.fillText('✦', x + w * 0.18, y + h * 0.82);
      ctx.fillText('✦', x + w * 0.82, y + h * 0.82);
    } else if (cardData.type === 'negative') {
      // Dark ominous background
      const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w / 1.4);
      grad.addColorStop(0, '#3a0010');
      grad.addColorStop(1, '#0a0005');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      // Eerie red glow
      ctx.fillStyle = 'rgba(180,20,20,0.25)';
      ctx.fillRect(x, y, w, h);
      // Central icon
      ctx.font = `${Math.floor(h * 0.52)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💀', x + w / 2, y + h / 2 + 4);
      // Red lightning bolts
      ctx.font = `${Math.floor(h * 0.14)}px serif`;
      ctx.fillStyle = 'rgba(220,50,50,0.6)';
      ctx.fillText('⚡', x + w * 0.18, y + h * 0.18);
      ctx.fillText('⚡', x + w * 0.82, y + h * 0.18);
    } else if (cardData.type === 'sidequest') {
      // Mystical purple background
      const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w / 1.4);
      grad.addColorStop(0, '#2a0a5e');
      grad.addColorStop(0.6, '#160a3a');
      grad.addColorStop(1, '#080015');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      // Star field
      ctx.fillStyle = 'rgba(180,140,255,0.4)';
      for (let i = 0; i < 20; i++) {
        const sx = x + (Math.sin(i * 2.3) * 0.5 + 0.5) * w;
        const sy = y + (Math.cos(i * 3.7) * 0.5 + 0.5) * h;
        ctx.fillRect(sx, sy, 2, 2);
      }
      // Central icon
      ctx.font = `${Math.floor(h * 0.52)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌀', x + w / 2, y + h / 2 + 4);
      ctx.font = `${Math.floor(h * 0.14)}px serif`;
      ctx.fillStyle = 'rgba(180,140,255,0.7)';
      ctx.fillText('★', x + w * 0.18, y + h * 0.18);
      ctx.fillText('★', x + w * 0.82, y + h * 0.18);
      ctx.fillText('★', x + w * 0.18, y + h * 0.82);
      ctx.fillText('★', x + w * 0.82, y + h * 0.82);
    }

    // Sprite border
    ctx.restore();
    ctx.save();
    roundedRect(ctx, x, y, w, h, 8);
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // ── Pre-render back and front to offscreen canvases ─────────────────────

  // Preload card back image; invalidate cached canvas when it arrives
  const _cardBackImg = new Image();
  _cardBackImg.onload = () => { _backCanvas = null; };
  _cardBackImg.src = 'assets/sprites/general/card_back_2.png';

  // Preload all card face sprites keyed as "type/filename"
  const _spriteCache = {};
  ['positive', 'negative', 'sidequest'].forEach(type => {
    (QUEST_CARDS[type] || []).forEach(def => {
      if (def.sprite) {
        const key = `${type}/${def.sprite}`;
        const img = new Image();
        img.src = `assets/sprites/${type}/${def.sprite}`;
        _spriteCache[key] = img;
      }
    });
  });

  let _backCanvas = null;

  function getBackCanvas() {
    if (_backCanvas) return _backCanvas;
    _backCanvas = document.createElement('canvas');
    _backCanvas.width = W;
    _backCanvas.height = H;
    drawBack(_backCanvas.getContext('2d'));
    return _backCanvas;
  }

  function renderFrontCanvas(cardData) {
    const oc = document.createElement('canvas');
    oc.width = W;
    oc.height = H;
    drawFront(oc.getContext('2d'), cardData);
    return oc;
  }

  // ── Peel drawing ─────────────────────────────────────────────────────────
  //
  // Physics: the player bends the card backward from one edge.
  //   - The peeled region becomes TRANSPARENT (card material is gone from there).
  //   - The bent flap appears REFLECTED across the fold line, showing the card
  //     face UPSIDE-DOWN (or mirrored for left/right), because the back of the
  //     card material is now facing up and the face is underneath pointing away.
  //   - At progress >= 1.0 the full card face is shown right-side-up (fully flipped).

  function drawPeel(ctx, frontCanvas, progress, direction) {
    ctx.clearRect(0, 0, W, H);

    if (progress >= 1.0) { ctx.drawImage(frontCanvas, 0, 0, W, H); return; }
    if (progress <= 0)   { ctx.drawImage(getBackCanvas(), 0, 0, W, H); return; }

    const back    = getBackCanvas();
    const isHoriz = direction === 'top' || direction === 'bottom';
    const dim     = isHoriz ? H : W;

    // Phase 1 (0→0.5): fold sweeps drag-edge → center (foldPx 0 → dim/2)
    // Phase 2 (0.5→1): fold retreats center → drag-edge (foldPx dim/2 → 0),
    //                  card face appears right-side-up from center outward
    const phase2 = progress > 0.5;
    const foldPx = phase2
      ? (1 - progress) * dim
      : progress * dim;

    // ── 1. Content on the far side of the fold ───────────────────────────────
    // Phase 1: card back visible beyond fold line
    // Phase 2: card face visible right-side-up beyond fold line
    ctx.save();
    ctx.beginPath();
    if (direction === 'top')    ctx.rect(0, foldPx, W, H - foldPx);
    if (direction === 'bottom') ctx.rect(0, 0,      W, H - foldPx);
    if (direction === 'left')   ctx.rect(foldPx, 0, W - foldPx, H);
    if (direction === 'right')  ctx.rect(0, 0, W - foldPx,      H);
    ctx.clip();
    ctx.drawImage(phase2 ? frontCanvas : back, 0, 0, W, H);
    if (phase2) {
      const shadowOpacity = 0.36 * (1 - progress); // 0.18 at 50%, 0 at 100%
      if (shadowOpacity > 0) {
        ctx.fillStyle = `rgba(0,0,0,${shadowOpacity.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
    ctx.restore();

    // ── 2. Bent flap — reflected face (phase 1 only) ─────────────────────────
    // The flap folds back on top of the card back, showing face upside-down.
    // foldPx is always ≤ dim/2 in phase 1, so flapLen = foldPx.
    if (!phase2 && foldPx > 0) {
      const flapLen = foldPx;

      ctx.save();
      ctx.beginPath();
      if (direction === 'top')    ctx.rect(0,      foldPx,               W,       flapLen);
      if (direction === 'bottom') ctx.rect(0,      H - foldPx - flapLen, W,       flapLen);
      if (direction === 'left')   ctx.rect(foldPx, 0,                    flapLen, H);
      if (direction === 'right')  ctx.rect(W - foldPx - flapLen, 0,      flapLen, H);
      ctx.clip();

      if (direction === 'top') {
        ctx.translate(0, 2 * foldPx - H);
      } else if (direction === 'bottom') {
        ctx.translate(0, H - 2 * foldPx);
      } else if (direction === 'left') {
        ctx.translate(2 * foldPx - W, 0);
      } else { // right
        ctx.translate(W - 2 * foldPx, 0);
      }

      ctx.drawImage(frontCanvas, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // ── 3. Fold crease ────────────────────────────────────────────────────────
    let lx1, ly1, lx2, ly2;
    if (direction === 'top')    { lx1 = 0;          ly1 = foldPx;     lx2 = W;          ly2 = foldPx;     }
    if (direction === 'bottom') { lx1 = 0;          ly1 = H - foldPx; lx2 = W;          ly2 = H - foldPx; }
    if (direction === 'left')   { lx1 = foldPx;     ly1 = 0;          lx2 = foldPx;     ly2 = H;          }
    if (direction === 'right')  { lx1 = W - foldPx; ly1 = 0;          lx2 = W - foldPx; ly2 = H;          }

    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,210,0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.stroke();
    ctx.restore();
  }

  // ── Animation helper ─────────────────────────────────────────────────────

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  function animatePeel(ctx, frontCanvas, fromProgress, toProgress, direction, durationMs, onComplete) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / durationMs, 1);
      const progress = fromProgress + (toProgress - fromProgress) * easeInOut(t);
      drawPeel(ctx, frontCanvas, progress, direction);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else if (onComplete) {
        onComplete();
      }
    }
    requestAnimationFrame(frame);
  }

  // ── Edge detection ───────────────────────────────────────────────────────

  function detectEdge(pos, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const x = (pos.x - rect.left) * scaleX;
    const y = (pos.y - rect.top) * scaleY;

    const threshold = 70; // px from edge
    const dTop    = y;
    const dBottom = H - y;
    const dLeft   = x;
    const dRight  = W - x;
    const minDist = Math.min(dTop, dBottom, dLeft, dRight);

    if (minDist > threshold) return null;
    if (minDist === dTop)    return 'top';
    if (minDist === dBottom) return 'bottom';
    if (minDist === dLeft)   return 'left';
    return 'right';
  }

  // ── Public API ───────────────────────────────────────────────────────────

  function create(cardData, onReveal, onTouched) {
    const frontCanvas = renderFrontCanvas(cardData);

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    canvas.className = 'card-canvas';
    const ctx = canvas.getContext('2d');

    const cfg = GameState.config.card;
    let isRevealed = false;
    let isDragging = false;
    let hasBeenTouched = false;
    let foldDirection = 'top';
    let dragProgress = 0;
    let dragStart = { x: 0, y: 0 };
    let cleanup = null;

    drawPeel(ctx, frontCanvas, 0, 'top');

    function getClientPos(e) {
      if (e.touches && e.touches.length) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      return { x: e.clientX, y: e.clientY };
    }

    function getDragProgress(pos) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = W / rect.width;
      const scaleY = H / rect.height;
      const cx = (pos.x - rect.left) * scaleX;
      const cy = (pos.y - rect.top) * scaleY;
      let delta = 0;
      if (foldDirection === 'top')    delta = cy - dragStart.canvasY;
      if (foldDirection === 'bottom') delta = dragStart.canvasY - cy;
      if (foldDirection === 'left')   delta = cx - dragStart.canvasX;
      if (foldDirection === 'right')  delta = dragStart.canvasX - cx;
      const dim = (foldDirection === 'top' || foldDirection === 'bottom') ? H : W;
      return Math.max(0, Math.min(1, delta / dim));
    }

    function onPointerDown(e) {
      if (isRevealed) return;
      e.preventDefault();
      const pos = getClientPos(e);
      const edge = detectEdge(pos, canvas);
      if (!edge) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = W / rect.width;
      const scaleY = H / rect.height;
      isDragging = true;
      foldDirection = edge;
      dragProgress = 0;
      dragStart = {
        x: pos.x,
        y: pos.y,
        canvasX: (pos.x - rect.left) * scaleX,
        canvasY: (pos.y - rect.top) * scaleY,
      };
      canvas.style.cursor = 'grabbing';
      if (!hasBeenTouched) {
        hasBeenTouched = true;
        if (onTouched) onTouched();
      }
    }

    function onPointerMove(e) {
      if (!isDragging || isRevealed) return;
      e.preventDefault();
      const pos = getClientPos(e);
      dragProgress = getDragProgress(pos);
      drawPeel(ctx, frontCanvas, dragProgress, foldDirection);
    }

    function onPointerUp() {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = 'grab';

      if (dragProgress >= cfg.flipThresholdPercent) {
        snapReveal(dragProgress);
      } else {
        animatePeel(ctx, frontCanvas, dragProgress, 0, foldDirection, cfg.flipAnimationMs, null);
      }
    }

    function snapReveal(fromProgress) {
      new Audio('assets/audio/card_draw_2.mp3').play().catch(() => {});
      animatePeel(ctx, frontCanvas, fromProgress, 1, foldDirection, cfg.flipAnimationMs, () => {
        isRevealed = true;
        removeListeners();
        if (onReveal) onReveal();
      });
    }

    function removeListeners() {
      canvas.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      canvas.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
    }

    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchstart', onPointerDown, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    cleanup = removeListeners;

    // Expose flip() for the Flip button and Quick Draw
    canvas._flip = function(quick) {
      if (isRevealed) return;
      new Audio('assets/audio/card_draw_2.mp3').play().catch(() => {});
      const dur = quick ? cfg.quickFlipAnimationMs : cfg.flipAnimationMs;
      foldDirection = 'top';
      animatePeel(ctx, frontCanvas, dragProgress, 1, foldDirection, dur, () => {
        isRevealed = true;
        removeListeners();
        if (onReveal) onReveal();
      });
    };

    canvas.style.cursor = 'grab';
    return canvas;
  }

  return { create, W, H };
})();
