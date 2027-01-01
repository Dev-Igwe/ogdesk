const STORAGE_KEY = 'ogdesk_studio_v3';

const PALETTES = {
  iris: {
    name: 'Iris', isLight: false, bg: '#09090B', surface: '#13131A',
    border: 'rgba(255,255,255,0.12)', text: '#FAFAFA', muted: '#A1A1AA',
    dim: '#71717A', accent: '#818CF8', accent2: '#C084FC',
    pillBg: 'rgba(129,140,248,0.18)', pillText: '#C7D2FE', hex: '#6366F1',
  },
  sunset: {
    name: 'Sunset', isLight: false, bg: '#0D090B', surface: '#181115',
    border: 'rgba(255,255,255,0.12)', text: '#FFF7ED', muted: '#C4B5B0',
    dim: '#8A7A76', accent: '#FB923C', accent2: '#F472B6',
    pillBg: 'rgba(251,146,60,0.18)', pillText: '#FED7AA', hex: '#F97316',
  },
  slate: {
    name: 'Cobalt', isLight: false, bg: '#070A12', surface: '#101624',
    border: 'rgba(255,255,255,0.12)', text: '#F1F5F9', muted: '#94A3B8',
    dim: '#64748B', accent: '#38BDF8', accent2: '#818CF8',
    pillBg: 'rgba(56,189,248,0.16)', pillText: '#BAE6FD', hex: '#0EA5E9',
  },
  sage: {
    name: 'Sage', isLight: false, bg: '#080C0B', surface: '#101916',
    border: 'rgba(255,255,255,0.12)', text: '#ECFDF5', muted: '#9AB8AE',
    dim: '#67847A', accent: '#34D399', accent2: '#2DD4BF',
    pillBg: 'rgba(52,211,153,0.16)', pillText: '#A7F3D0', hex: '#10B981',
  },
  arctic: {
    name: 'Arctic', isLight: true, bg: '#F4F6FB', surface: '#FFFFFF',
    border: 'rgba(15,23,42,0.10)', text: '#0F172A', muted: '#475569',
    dim: '#64748B', accent: '#2563EB', accent2: '#06B6D4',
    pillBg: 'rgba(37,99,235,0.10)', pillText: '#1D4ED8', hex: '#2563EB',
  },
  paper: {
    name: 'Paper', isLight: true, bg: '#F6F2EA', surface: '#FFFDF9',
    border: 'rgba(28,25,23,0.12)', text: '#1C1917', muted: '#57534E',
    dim: '#78716C', accent: '#B45309', accent2: '#EA580C',
    pillBg: 'rgba(180,83,9,0.10)', pillText: '#92400E', hex: '#D97706',
  },
};

const PRESETS = {
  launch: {
    template: 'aura', palette: 'iris', font: 'sans', bgStyle: 'orbs',
    brand: 'OGDesk', badge: 'NOW LIVE',
    headline: 'Design link previews that actually stand out.',
    subtitle: 'Generate crisp 1200×630 cards and HTML meta tags directly from your phone.',
    author: 'by Igwe', cta: 'Try Studio →',
    metricLabel: 'FORMAT', metricValue: '1200×630',
    url: 'https://ogdesk.vercel.app', imgName: 'og-image.png',
  },
  article: {
    template: 'editorial', palette: 'paper', font: 'serif', bgStyle: 'dots',
    brand: 'Field Notes', badge: 'ESSAY',
    headline: 'Why tiny single-purpose tools outlast bloated platforms.',
    subtitle: 'Notes on shipping fast, keeping interfaces quiet, and designing for real thumbs.',
    author: 'Igwe · 6 min read', cta: 'Read Essay',
    metricLabel: 'READ TIME', metricValue: '6 min',
    url: 'https://example.com/essay', imgName: 'og-essay.png',
  },
  portfolio: {
    template: 'split', palette: 'arctic', font: 'sans', bgStyle: 'grid',
    brand: 'Studio Archive', badge: 'PORTFOLIO',
    headline: 'Interfaces built with restraint and intent.',
    subtitle: 'Product design, frontend engineering, and mobile-first systems.',
    author: 'Victor Nwaezeigwe', cta: 'View Work →',
    metricLabel: 'SELECTED', metricValue: '12+ Builds',
    url: 'https://example.com', imgName: 'og-portfolio.png',
  },
  changelog: {
    template: 'frame', palette: 'slate', font: 'mono', bgStyle: 'orbs',
    brand: 'Changelog', badge: 'RELEASE',
    headline: 'Faster previews, cleaner exports, zero server round-trips.',
    subtitle: 'Live X, WhatsApp, and Discord checks with instant PNG/JPG sizing.',
    author: 'Engineering', cta: 'Read Notes →',
    metricLabel: 'STATUS', metricValue: 'Shipped',
    url: 'https://example.com/updates', imgName: 'og-release.png',
  },
};

const DEFAULT_STATE = {
  ...PRESETS.launch,
  stage: 'canvas',
  activeTab: 'content',
  pinned: true,
};

const $ = id => document.getElementById(id);
const canvas = $('ogCanvas');
const ctx = canvas.getContext('2d');

let state = { ...DEFAULT_STATE };
let uploadedImg = null;
let mockTimer = null;
let toastTimer = null;

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('opacity-0', '-translate-y-2', 'pointer-events-none');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('opacity-0', '-translate-y-2', 'pointer-events-none');
  }, 1800);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanDomain(url) {
  return (url || '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'example.com';
}

function hexAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function fontStack(size, weight = '700') {
  if (state.font === 'serif') {
    return `400 ${Math.round(size * 1.15)}px "Instrument Serif", Georgia, serif`;
  }
  if (state.font === 'mono') {
    return `${weight} ${Math.round(size * 0.84)}px "JetBrains Mono", ui-monospace, monospace`;
  }
  return `${weight} ${size}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
}

function bodyFont(size, weight = '400') {
  return `${weight} ${size}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
}

function roundRectPath(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCoverImage(img, x, y, w, h, r) {
  ctx.save();
  roundRectPath(x, y, w, h, r);
  ctx.clip();
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function wrapLines(text, maxWidth, maxLines) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines) {
        let last = lines[lines.length - 1];
        while (last.length > 2 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1).trimEnd();
        }
        lines[lines.length - 1] = `${last}…`;
        return lines;
      }
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function fitFontSize(text, maxWidth, startSize, minSize = 24, weight = '800') {
  let size = startSize;
  while (size > minSize) {
    ctx.font = fontStack(size, weight);
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return minSize;
}

function drawBackground(p, W, H) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  if (state.bgStyle === 'orbs') {
    const g1 = ctx.createRadialGradient(180, 120, 40, 180, 120, 560);
    g1.addColorStop(0, hexAlpha(p.accent, p.isLight ? 0.18 : 0.30));
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(1040, 540, 40, 1040, 540, 540);
    g2.addColorStop(0, hexAlpha(p.accent2, p.isLight ? 0.16 : 0.24));
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);
  } else if (state.bgStyle === 'dots') {
    ctx.fillStyle = p.isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.10)';
    for (let x = 36; x < W; x += 36) {
      for (let y = 36; y < H; y += 36) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (state.bgStyle === 'grid') {
    ctx.strokeStyle = p.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.055)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    const glow = ctx.createRadialGradient(W * 0.8, H * 0.2, 20, W * 0.8, H * 0.2, 500);
    glow.addColorStop(0, hexAlpha(p.accent, p.isLight ? 0.12 : 0.16));
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }
}

// Wrapped in save/restore so alignment changes never leak to later text blocks
function drawPill(text, x, y, p, align = 'left') {
  if (!text) return 0;
  ctx.save();
  ctx.font = bodyFont(17, '700');
  const label = text.toUpperCase();
  const tw = ctx.measureText(label).width;
  const pw = tw + 34;
  const ph = 38;
  const px = align === 'center' ? x - pw / 2 : align === 'right' ? x - pw : x;

  roundRectPath(px, y, pw, ph, 19);
  ctx.fillStyle = p.pillBg;
  ctx.fill();
  ctx.strokeStyle = hexAlpha(p.accent, 0.35);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.pillText;
  ctx.fillText(label, px + pw / 2, y + ph / 2 + 1);
  ctx.restore();
  return pw;
}

function drawTextBlock(opts) {
  const { headline, subtitle, x, maxWidth, topBound, bottomBound, align, p, baseSize } = opts;

  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';

  // Choose headline size so 3-line titles stay airy
  ctx.font = fontStack(baseSize, '800');
  let hLines = wrapLines(headline, maxWidth, 3);
  let hSize = baseSize;
  if (hLines.length >= 3) {
    hSize = Math.round(baseSize * 0.84);
    ctx.font = fontStack(hSize, '800');
    hLines = wrapLines(headline, maxWidth, 3);
  } else if (hLines.length === 1 && baseSize < 74) {
    hSize = Math.round(baseSize * 1.08);
    ctx.font = fontStack(hSize, '800');
    hLines = wrapLines(headline, maxWidth, 2);
  }

  const hLineHeight = state.font === 'serif' ? Math.round(hSize * 1.14) : Math.round(hSize * 1.13);
  const subSize = Math.max(23, Math.round(baseSize * 0.39));
  ctx.font = bodyFont(subSize, '400');
  const sLines = wrapLines(subtitle, maxWidth, 2);
  const sLineHeight = Math.round(subSize * 1.38);

  const gap = hLines.length && sLines.length ? 22 : 0;
  const totalHeight = hLines.length * hLineHeight + gap + sLines.length * sLineHeight;
  const startTop = topBound + (bottomBound - topBound - totalHeight) / 2;

  // Draw headline
  ctx.font = fontStack(hSize, '800');
  ctx.fillStyle = p.text;
  let hy = startTop + hLineHeight * 0.78;
  hLines.forEach(line => {
    ctx.fillText(line, x, hy);
    hy += hLineHeight;
  });

  // Draw subtitle
  if (sLines.length) {
    ctx.font = bodyFont(subSize, '400');
    ctx.fillStyle = p.muted;
    let sy = startTop + hLines.length * hLineHeight + gap + sLineHeight * 0.74;
    sLines.forEach(line => {
      ctx.fillText(line, x, sy);
      sy += sLineHeight;
    });
  }

  ctx.restore();
}

function drawCanvas() {
  const p = PALETTES[state.palette] || PALETTES.iris;
  const W = 1200;
  const H = 630;
  const domain = cleanDomain(state.url);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  drawBackground(p, W, H);

  if (state.template === 'aura') {
    roundRectPath(36, 36, W - 72, H - 72, 30);
    ctx.fillStyle = p.isLight ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.025)';
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Header row
    let lx = 88;
    if (uploadedImg) {
      drawCoverImage(uploadedImg, lx, 82, 52, 52, 14);
      lx += 68;
    } else {
      const grad = ctx.createLinearGradient(lx, 86, lx + 44, 130);
      grad.addColorStop(0, p.accent);
      grad.addColorStop(1, p.accent2);
      roundRectPath(lx, 86, 44, 44, 12);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = bodyFont(22, '800');
      ctx.textAlign = 'center';
      ctx.fillText((state.brand || 'O').slice(0, 1).toUpperCase(), lx + 22, 116);
      lx += 60;
    }
    ctx.textAlign = 'left';
    ctx.font = bodyFont(26, '700');
    ctx.fillStyle = p.text;
    ctx.fillText(state.brand || 'OGDesk', lx, 117);

    drawPill(state.badge, W - 88, 89, p, 'right');

    // Main copy block — cleanly left-aligned and vertically balanced
    drawTextBlock({
      headline: state.headline,
      subtitle: state.subtitle,
      x: 88,
      maxWidth: W - 176,
      topBound: 158,
      bottomBound: 484,
      align: 'left',
      p,
      baseSize: 68,
    });

    // Footer divider & bar
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(88, 496); ctx.lineTo(W - 88, 496); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = bodyFont(21, '600');
    ctx.fillStyle = p.dim;
    ctx.fillText([domain, state.author].filter(Boolean).join('   ·   '), 88, 545, 700);

    if (state.cta) {
      ctx.font = bodyFont(19, '700');
      const cw = ctx.measureText(state.cta).width + 40;
      roundRectPath(W - 88 - cw, 516, cw, 44, 22);
      const cg = ctx.createLinearGradient(W - 88 - cw, 516, W - 88, 560);
      cg.addColorStop(0, p.accent);
      cg.addColorStop(1, p.accent2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.fillStyle = p.isLight ? '#FFFFFF' : '#09090B';
      ctx.textAlign = 'center';
      ctx.fillText(state.cta, W - 88 - cw / 2, 545);
    }

  } else if (state.template === 'split') {
    const padX = 76;
    const leftW = 632;

    drawPill(state.badge || state.brand, padX, 88, p, 'left');

    drawTextBlock({
      headline: state.headline,
      subtitle: state.subtitle,
      x: padX,
      maxWidth: leftW,
      topBound: 152,
      bottomBound: 492,
      align: 'left',
      p,
      baseSize: 60,
    });

    ctx.textAlign = 'left';
    ctx.font = bodyFont(20, '600');
    ctx.fillStyle = p.dim;
    ctx.fillText([state.brand, domain].filter(Boolean).join('   ·   '), padX, 542, leftW);

    // Right elevated feature card
    const cx = 756, cy = 82, cw = 368, ch = 466;
    ctx.save();
    ctx.shadowColor = p.isLight ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    roundRectPath(cx, cy, cw, ch, 28);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.restore();

    roundRectPath(cx, cy, cw, ch, 28);
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (uploadedImg) {
      drawCoverImage(uploadedImg, cx + 18, cy + 18, cw - 36, 260, 20);
    } else {
      const cardGrad = ctx.createLinearGradient(cx + 18, cy + 18, cx + cw - 18, cy + 278);
      cardGrad.addColorStop(0, p.accent);
      cardGrad.addColorStop(1, p.accent2);
      roundRectPath(cx + 18, cy + 18, cw - 36, 260, 20);
      ctx.fillStyle = cardGrad;
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      roundRectPath(cx + 40, cy + 44, 58, 10, 5); ctx.fill();
      roundRectPath(cx + 40, cy + 64, 98, 10, 5); ctx.fill();

      const heroStat = state.metricValue || '1200×630';
      const heroFont = fitFontSize(heroStat, cw - 80, 50, 26, '800');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = fontStack(heroFont, '800');
      ctx.textAlign = 'left';
      ctx.fillText(heroStat, cx + 40, cy + 206);

      ctx.font = bodyFont(15, '700');
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText((state.metricLabel || 'SPEC').toUpperCase(), cx + 40, cy + 240);
    }

    ctx.textAlign = 'left';
    ctx.font = bodyFont(15, '700');
    ctx.fillStyle = p.accent;
    ctx.fillText((state.metricLabel || 'FEATURED').toUpperCase(), cx + 30, cy + 332);

    ctx.font = bodyFont(29, '700');
    ctx.fillStyle = p.text;
    ctx.fillText(state.metricValue || '1200×630', cx + 30, cy + 374, cw - 60);

    ctx.font = bodyFont(18, '500');
    ctx.fillStyle = p.dim;
    ctx.fillText(state.author || state.cta || domain, cx + 30, cy + 418, cw - 60);

  } else if (state.template === 'editorial') {
    const barGrad = ctx.createLinearGradient(0, 0, W, 0);
    barGrad.addColorStop(0, p.accent);
    barGrad.addColorStop(1, p.accent2);
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, 0, W, 10);

    let pillY = 92;
    if (uploadedImg) {
      drawCoverImage(uploadedImg, W / 2 - 28, 60, 56, 56, 15);
      pillY = 136;
    }

    drawPill(state.badge || state.brand, W / 2, pillY, p, 'center');

    drawTextBlock({
      headline: state.headline,
      subtitle: state.subtitle,
      x: W / 2,
      maxWidth: 960,
      topBound: pillY + 58,
      bottomBound: 498,
      align: 'center',
      p,
      baseSize: 72,
    });

    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(104, 518); ctx.lineTo(W - 104, 518); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = bodyFont(20, '700');
    ctx.fillStyle = p.text;
    ctx.fillText(state.brand || 'OGDesk', 104, 560, 290);

    ctx.textAlign = 'center';
    ctx.fillStyle = p.dim;
    ctx.font = bodyFont(19, '500');
    ctx.fillText(domain, W / 2, 560, 340);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.accent;
    ctx.font = bodyFont(20, '600');
    ctx.fillText(state.author || state.cta || '', W - 104, 560, 290);

  } else {
    // App Browser Frame
    const fx = 84, fy = 64, fw = W - 168, fh = H - 104;

    ctx.save();
    ctx.shadowColor = p.isLight ? 'rgba(15,23,42,0.15)' : 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 20;
    roundRectPath(fx, fy, fw, fh, 26);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.restore();

    roundRectPath(fx, fy, fw, fh, 26);
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = p.border;
    ctx.beginPath(); ctx.moveTo(fx, fy + 62); ctx.lineTo(fx + fw, fy + 62); ctx.stroke();

    ['#F87171', '#FBBF24', '#34D399'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx + 32 + i * 22, fy + 31, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    roundRectPath(fx + fw / 2 - 190, fy + 14, 380, 34, 17);
    ctx.fillStyle = p.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = bodyFont(15, '500');
    ctx.fillStyle = p.dim;
    ctx.fillText(`https://${domain}`, fx + fw / 2, fy + 36, 340);

    let cx = fx + 60;
    if (uploadedImg) {
      drawCoverImage(uploadedImg, cx, fy + 94, 48, 48, 12);
      cx += 62;
    }
    ctx.textAlign = 'left';
    ctx.font = bodyFont(24, '700');
    ctx.fillStyle = p.accent;
    ctx.fillText(state.brand || 'OGDesk', cx, fy + 126);

    drawPill(state.badge, fx + fw - 60, fy + 99, p, 'right');

    drawTextBlock({
      headline: state.headline,
      subtitle: state.subtitle,
      x: fx + 60,
      maxWidth: fw - 120,
      topBound: fy + 162,
      bottomBound: fy + fh - 96,
      align: 'left',
      p,
      baseSize: 60,
    });

    ctx.fillStyle = p.isLight ? 'rgba(15,23,42,0.045)' : 'rgba(255,255,255,0.035)';
    roundRectPath(fx + 60, fy + fh - 80, fw - 120, 50, 14);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.font = bodyFont(17, '600');
    ctx.fillStyle = p.dim;
    ctx.fillText(state.author || domain, fx + 84, fy + fh - 49, 440);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.text;
    ctx.fillText(state.cta || 'Open →', fx + fw - 84, fy + fh - 49, 260);
  }

  ctx.restore();
  scheduleRefresh();
}

function updateMocksAndMeta(immediateThumb = false) {
  const p = PALETTES[state.palette] || PALETTES.iris;
  const domain = cleanDomain(state.url);
  const fullUrl = (state.url || 'https://example.com').replace(/\/+$/, '');
  const title = `${state.brand} — ${state.headline}`.trim();

  if (immediateThumb || state.stage !== 'canvas') {
    const thumb = canvas.toDataURL('image/jpeg', 0.85);
    $('mockImgX').src = thumb;
    $('mockImgWa').src = thumb;
    $('mockImgDc').src = thumb;
  }

  $('mockTitleX').textContent = title;
  $('mockDomainX').textContent = `From ${domain}`;

  $('mockTitleWa').textContent = title;
  $('mockDescWa').textContent = state.subtitle;
  $('mockDomainWa').textContent = domain;
  $('mockUrlWa').textContent = fullUrl;

  $('mockSiteDc').textContent = state.brand || domain;
  $('mockTitleDc').textContent = title;
  $('mockDescDc').textContent = state.subtitle;
  $('mockAccentDc').style.borderLeftColor = p.hex;

  const metaRaw = buildMetaTags();
  $('metaCode').innerHTML = metaRaw
    .split('\n')
    .map(line => {
      if (line.startsWith('<!--')) return `<span class="text-zinc-500">${escapeHtml(line)}</span>`;
      return escapeHtml(line)
        .replace(/(&lt;\/?[a-z]+)/g, '<span class="text-indigo-300">$1</span>')
        .replace(/(&quot;[^&]*&quot;)/g, '<span class="text-emerald-300">$1</span>');
    })
    .join('\n');
}

function scheduleRefresh() {
  clearTimeout(mockTimer);
  mockTimer = setTimeout(() => {
    updateMocksAndMeta(false);
    if (state.activeTab === 'export') updateFileSizes();
  }, 80);
}

function buildMetaTags() {
  const baseUrl = (state.url || 'https://example.com').replace(/\/+$/, '');
  const imgFile = (state.imgName || 'og-image.png').replace(/^\/+/, '');
  const title = `${state.brand} — ${state.headline}`.trim().replace(/"/g, '&quot;');
  const desc = (state.subtitle || '').replace(/"/g, '&quot;');
  const site = (state.brand || 'Site').replace(/"/g, '&quot;');

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}" />`,
    ``,
    `<!-- Open Graph -->`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${site}" />`,
    `<meta property="og:url" content="${baseUrl}/" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:image" content="${baseUrl}/${imgFile}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    ``,
    `<!-- X / Twitter -->`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<meta name="twitter:image" content="${baseUrl}/${imgFile}" />`,
  ].join('\n');
}

function updateFileSizes() {
  let pngLabel = '—', jpgLabel = '—';
  canvas.toBlob(b => {
    if (b) pngLabel = `PNG ${(b.size / 1024).toFixed(0)} KB`;
    $('expFileSize').textContent = `${pngLabel} · ${jpgLabel}`;
  }, 'image/png');
  canvas.toBlob(b => {
    if (b) jpgLabel = `JPG ${(b.size / 1024).toFixed(0)} KB`;
    $('expFileSize').textContent = `${pngLabel} · ${jpgLabel}`;
  }, 'image/jpeg', 0.9);
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) state = { ...DEFAULT_STATE, ...saved };
  } catch {}
  if (!PALETTES[state.palette]) state.palette = 'iris';
  if (!['content', 'design', 'export'].includes(state.activeTab)) state.activeTab = 'content';
}

function syncUI() {
  $('inHeadline').value = state.headline || '';
  $('inSubtitle').value = state.subtitle || '';
  $('inBrand').value = state.brand || '';
  $('inBadge').value = state.badge || '';
  $('inAuthor').value = state.author || '';
  $('inCta').value = state.cta || '';
  $('inMetricLabel').value = state.metricLabel || '';
  $('inMetricValue').value = state.metricValue || '';
  $('inUrl').value = state.url || '';
  $('inImgName').value = state.imgName || '';

  $('metricRow').classList.toggle('hidden', state.template !== 'split');

  // Sticky pin toggle
  const preview = $('previewStage');
  preview.classList.toggle('sticky', Boolean(state.pinned));
  preview.classList.toggle('top-0', Boolean(state.pinned));
  $('pinToggleBtn').textContent = state.pinned ? 'Pinned' : 'Pin';
  $('pinToggleBtn').className = state.pinned
    ? 'h-7 px-2.5 rounded-full text-[10px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-400/30 transition'
    : 'h-7 px-2.5 rounded-full text-[10px] font-medium bg-white/[0.04] text-zinc-400 border border-white/[0.08] transition';

  // Stage switcher
  document.querySelectorAll('.stage-tab').forEach(btn => {
    const on = btn.dataset.stage === state.stage;
    btn.className = on
      ? 'stage-tab px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/15 text-white transition shrink-0'
      : 'stage-tab px-2.5 py-1 rounded-full text-[11px] font-medium text-zinc-500 hover:text-zinc-200 transition shrink-0';
  });
  $('stageCanvas').classList.toggle('hidden', state.stage !== 'canvas');
  $('stageX').classList.toggle('hidden', state.stage !== 'x');
  $('stageWhatsapp').classList.toggle('hidden', state.stage !== 'whatsapp');
  $('stageDiscord').classList.toggle('hidden', state.stage !== 'discord');

  // Inspector tabs
  document.querySelectorAll('.insp-tab').forEach(btn => {
    const on = btn.dataset.tab === state.activeTab;
    btn.className = on
      ? 'insp-tab py-3.5 text-[13px] font-semibold text-white border-b-2 border-white transition'
      : 'insp-tab py-3.5 text-[13px] font-medium text-zinc-500 border-b-2 border-transparent hover:text-zinc-200 transition';
  });
  $('panelContent').classList.toggle('hidden', state.activeTab !== 'content');
  $('panelDesign').classList.toggle('hidden', state.activeTab !== 'design');
  $('panelExport').classList.toggle('hidden', state.activeTab !== 'export');

  // Layouts
  document.querySelectorAll('.tpl-btn').forEach(btn => {
    const on = btn.dataset.tpl === state.template;
    btn.className = on
      ? 'tpl-btn p-3 rounded-2xl border border-indigo-400 bg-indigo-500/10 text-left transition space-y-2.5'
      : 'tpl-btn p-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] text-left hover:border-white/20 transition space-y-2.5';
  });

  // Palettes
  document.querySelectorAll('.pal-btn').forEach(btn => {
    const on = btn.dataset.pal === state.palette;
    btn.classList.toggle('ring-2', on);
    btn.classList.toggle('ring-indigo-400', on);
    btn.classList.toggle('border-transparent', on);
    btn.classList.toggle('border-white/15', !on);
  });

  // Fonts
  document.querySelectorAll('.font-btn').forEach(btn => {
    const on = btn.dataset.font === state.font;
    const base = btn.dataset.font === 'serif' ? 'text-[14px] font-serif' : btn.dataset.font === 'mono' ? 'text-[11.5px] font-mono' : 'text-[12.5px] font-semibold';
    btn.className = on
      ? `font-btn py-2 rounded-lg ${base} bg-white text-zinc-950 transition`
      : `font-btn py-2 rounded-lg ${base} text-zinc-400 hover:text-white transition`;
  });

  // Backdrops
  document.querySelectorAll('.bg-btn').forEach(btn => {
    const on = btn.dataset.bg === state.bgStyle;
    btn.className = on
      ? 'bg-btn py-2 rounded-lg text-[12px] font-semibold bg-white text-zinc-950 transition'
      : 'bg-btn py-2 rounded-lg text-[12px] font-medium text-zinc-400 hover:text-white transition';
  });
}

function openLightbox() {
  $('lightboxImg').src = canvas.toDataURL('image/png');
  $('lightboxModal').classList.remove('hidden');
}

function downloadFile(type) {
  const isJpg = type === 'jpg';
  const rawName = (state.imgName || 'og-image.png').trim().replace(/\.(png|jpe?g)$/i, '');
  const filename = `${rawName || 'og-image'}.${isJpg ? 'jpg' : 'png'}`;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL(isJpg ? 'image/jpeg' : 'image/png', isJpg ? 0.92 : 1.0);
  link.click();
  showToast(`Saved ${filename}`);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('Meta tags copied');
}

function copyMeta() {
  const tags = buildMetaTags();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(tags)
      .then(() => showToast('Meta tags copied'))
      .catch(() => fallbackCopy(tags));
  } else {
    fallbackCopy(tags);
  }
}

function copyImage() {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    downloadFile('png');
    return;
  }
  canvas.toBlob(blob => {
    if (!blob) return;
    navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      .then(() => showToast('Image copied'))
      .catch(() => downloadFile('png'));
  }, 'image/png');
}

// Field bindings
const FIELD_MAP = {
  inHeadline: 'headline',
  inSubtitle: 'subtitle',
  inBrand: 'brand',
  inBadge: 'badge',
  inAuthor: 'author',
  inCta: 'cta',
  inMetricLabel: 'metricLabel',
  inMetricValue: 'metricValue',
  inUrl: 'url',
  inImgName: 'imgName',
};

Object.entries(FIELD_MAP).forEach(([elId, key]) => {
  $(elId).addEventListener('input', e => {
    state[key] = e.target.value;
    saveState();
    drawCanvas();
  });
});

// Preview controls
$('stageTabs').addEventListener('click', e => {
  const btn = e.target.closest('.stage-tab');
  if (!btn) return;
  state.stage = btn.dataset.stage;
  saveState();
  syncUI();
  updateMocksAndMeta(true);
});

$('pinToggleBtn').addEventListener('click', () => {
  state.pinned = !state.pinned;
  saveState();
  syncUI();
});

$('expandPreviewBtn').addEventListener('click', openLightbox);
$('stageCanvas').addEventListener('click', openLightbox);
$('closeLightboxBtn').addEventListener('click', () => $('lightboxModal').classList.add('hidden'));
$('lightboxModal').addEventListener('click', e => {
  if (e.target === $('lightboxModal')) $('lightboxModal').classList.add('hidden');
});

// Inspector tabs
$('inspectorTabs').addEventListener('click', e => {
  const btn = e.target.closest('.insp-tab');
  if (!btn) return;
  state.activeTab = btn.dataset.tab;
  saveState();
  syncUI();
  if (state.activeTab === 'export') updateFileSizes();
});

// Presets modal
$('openPresetsBtn').addEventListener('click', () => $('presetsModal').classList.remove('hidden'));
$('closePresetsBtn').addEventListener('click', () => $('presetsModal').classList.add('hidden'));
$('presetsModal').addEventListener('click', e => {
  if (e.target === $('presetsModal')) $('presetsModal').classList.add('hidden');
});
$('presetGrid').addEventListener('click', e => {
  const card = e.target.closest('.preset-card');
  if (!card) return;
  const preset = PRESETS[card.dataset.preset];
  if (!preset) return;
  state = { ...state, ...preset };
  $('presetsModal').classList.add('hidden');
  saveState();
  syncUI();
  drawCanvas();
  updateMocksAndMeta(true);
  showToast('Preset applied');
});

// Design selectors
$('templateGrid').addEventListener('click', e => {
  const btn = e.target.closest('.tpl-btn');
  if (!btn) return;
  state.template = btn.dataset.tpl;
  saveState();
  syncUI();
  drawCanvas();
});

$('paletteGrid').addEventListener('click', e => {
  const btn = e.target.closest('.pal-btn');
  if (!btn) return;
  state.palette = btn.dataset.pal;
  saveState();
  syncUI();
  drawCanvas();
});

$('fontBar').addEventListener('click', e => {
  const btn = e.target.closest('.font-btn');
  if (!btn) return;
  state.font = btn.dataset.font;
  saveState();
  syncUI();
  drawCanvas();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => drawCanvas());
  }
});

$('bgBar').addEventListener('click', e => {
  const btn = e.target.closest('.bg-btn');
  if (!btn) return;
  state.bgStyle = btn.dataset.bg;
  saveState();
  syncUI();
  drawCanvas();
});

// Logo upload
$('logoInput').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      uploadedImg = img;
      $('logoPreview').innerHTML = `<img src="${ev.target.result}" alt="logo" class="w-full h-full object-cover" />`;
      $('logoStatus').textContent = file.name;
      $('clearLogoBtn').classList.remove('hidden');
      drawCanvas();
      showToast('Image added');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

$('clearLogoBtn').addEventListener('click', () => {
  uploadedImg = null;
  $('logoInput').value = '';
  $('logoPreview').textContent = 'IMG';
  $('logoStatus').textContent = 'Optional · processed locally';
  $('clearLogoBtn').classList.add('hidden');
  drawCanvas();
});

$('resetBtn').addEventListener('click', () => {
  state = { ...DEFAULT_STATE };
  uploadedImg = null;
  $('logoInput').value = '';
  $('logoPreview').textContent = 'IMG';
  $('logoStatus').textContent = 'Optional · processed locally';
  $('clearLogoBtn').classList.add('hidden');
  saveState();
  syncUI();
  drawCanvas();
  updateMocksAndMeta(true);
  showToast('Studio reset');
});

// Export actions
$('quickPngBtn').addEventListener('click', () => downloadFile('png'));
$('quickMetaBtn').addEventListener('click', copyMeta);
$('expPngBtn').addEventListener('click', () => downloadFile('png'));
$('expJpgBtn').addEventListener('click', () => downloadFile('jpg'));
$('expCopyImgBtn').addEventListener('click', copyImage);
$('copyMetaInlineBtn').addEventListener('click', copyMeta);

// Boot
loadState();
syncUI();
drawCanvas();
updateMocksAndMeta(true);

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    drawCanvas();
    updateMocksAndMeta(true);
  });
}
