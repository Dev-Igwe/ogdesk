const STORAGE_KEY = 'ogdesk_studio_v2';

const PALETTES = {
  iris: {
    name: 'Iris', isLight: false, bg: '#09090B', surface: '#13131A',
    border: 'rgba(255,255,255,0.12)', text: '#FAFAFA', muted: '#A1A1AA',
    dim: '#71717A', accent: '#818CF8', accent2: '#C084FC',
    pillBg: 'rgba(129,140,248,0.16)', pillText: '#C7D2FE', hex: '#6366F1',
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
    pillBg: 'rgba(52,211,153,0.15)', pillText: '#A7F3D0', hex: '#10B981',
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
    subtitle: 'Includes live X, WhatsApp, and Discord embed checks plus instant JPEG sizing.',
    author: 'Engineering', cta: 'Read Notes →',
    metricLabel: 'STATUS', metricValue: 'Shipped',
    url: 'https://example.com/updates', imgName: 'og-release.png',
  },
};

const DEFAULT_STATE = {
  ...PRESETS.launch,
  stage: 'canvas',
  activeTab: 'copy',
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
  }, 1900);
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

function fontStack(size, weight = '700') {
  if (state.font === 'serif') {
    const s = Math.round(size * 1.16);
    const w = weight === '700' || weight === '800' ? '400' : '400';
    return `${w} ${s}px "Instrument Serif", Georgia, serif`;
  }
  if (state.font === 'mono') {
    const s = Math.round(size * 0.84);
    return `${weight} ${s}px "JetBrains Mono", ui-monospace, monospace`;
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
  let line = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  if (lines.length < maxLines) {
    const used = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const rest = words.slice(used).join(' ');
    let finalLine = rest;
    while (finalLine.length > 3 && ctx.measureText(finalLine).width > maxWidth) {
      finalLine = finalLine.slice(0, -2).trimEnd() + '…';
    }
    lines.push(finalLine);
  }
  return lines;
}

function drawBackground(p, W, H) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  if (state.bgStyle === 'orbs') {
    const g1 = ctx.createRadialGradient(180, 120, 40, 180, 120, 560);
    g1.addColorStop(0, p.isLight ? hexAlpha(p.accent, 0.18) : hexAlpha(p.accent, 0.30));
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(1040, 540, 40, 1040, 540, 540);
    g2.addColorStop(0, p.isLight ? hexAlpha(p.accent2, 0.16) : hexAlpha(p.accent2, 0.24));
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

function hexAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawPill(text, x, y, p, align = 'left') {
  if (!text) return 0;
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
  ctx.textBaseline = 'alphabetic';
  return pw;
}

function drawCanvas() {
  const p = PALETTES[state.palette] || PALETTES.iris;
  const W = 1200;
  const H = 630;
  const domain = cleanDomain(state.url);

  ctx.save();
  drawBackground(p, W, H);

  if (state.template === 'aura') {
    // Subtle outer glass frame
    roundRectPath(36, 36, W - 72, H - 72, 28);
    ctx.fillStyle = p.isLight ? 'rgba(255,255,255,0.62)' : 'rgba(255,255,255,0.025)';
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Header row: Logo + Brand + Pill
    let lx = 88;
    if (uploadedImg) {
      drawCoverImage(uploadedImg, lx, 84, 52, 52, 14);
      lx += 68;
    } else {
      const grad = ctx.createLinearGradient(lx, 84, lx + 44, 128);
      grad.addColorStop(0, p.accent);
      grad.addColorStop(1, p.accent2);
      roundRectPath(lx, 88, 44, 44, 12);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = bodyFont(22, '800');
      ctx.textAlign = 'center';
      ctx.fillText((state.brand || 'O').slice(0, 1).toUpperCase(), lx + 22, 118);
      lx += 60;
    }
    ctx.textAlign = 'left';
    ctx.font = bodyFont(26, '700');
    ctx.fillStyle = p.text;
    ctx.fillText(state.brand || 'OGDesk', lx, 119);

    drawPill(state.badge, W - 88, 91, p, 'right');

    // Headline
    ctx.font = fontStack(72, '800');
    const hLines = wrapLines(state.headline, W - 180, 3);
    ctx.fillStyle = p.text;
    const hLineHeight = state.font === 'serif' ? 84 : 82;
    let ty = hLines.length === 1 ? 290 : hLines.length === 2 ? 256 : 230;
    hLines.forEach(l => {
      ctx.fillText(l, 88, ty);
      ty += hLineHeight;
    });

    // Subtitle
    ctx.font = bodyFont(27, '400');
    ctx.fillStyle = p.muted;
    const sLines = wrapLines(state.subtitle, W - 210, 2);
    let sy = ty + 8;
    sLines.forEach(l => {
      ctx.fillText(l, 88, sy);
      sy += 38;
    });

    // Divider & Footer
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(88, 502); ctx.lineTo(W - 88, 502); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = bodyFont(21, '600');
    ctx.fillStyle = p.dim;
    ctx.fillText([domain, state.author].filter(Boolean).join('   ·   '), 88, 545);

    if (state.cta) {
      ctx.font = bodyFont(19, '700');
      const cw = ctx.measureText(state.cta).width + 38;
      roundRectPath(W - 88 - cw, 518, cw, 44, 22);
      const cg = ctx.createLinearGradient(W - 88 - cw, 518, W - 88, 562);
      cg.addColorStop(0, p.accent);
      cg.addColorStop(1, p.accent2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.fillStyle = p.isLight ? '#FFFFFF' : '#09090B';
      ctx.textAlign = 'center';
      ctx.fillText(state.cta, W - 88 - cw / 2, 547);
    }

  } else if (state.template === 'split') {
    const padX = 76;
    const leftW = 635;

    // Left Column
    drawPill(state.badge || state.brand, padX, 92, p, 'left');

    ctx.textAlign = 'left';
    ctx.font = fontStack(62, '800');
    ctx.fillStyle = p.text;
    const hLines = wrapLines(state.headline, leftW, 3);
    const lh = state.font === 'serif' ? 74 : 72;
    let ty = hLines.length === 1 ? 260 : 228;
    hLines.forEach(l => {
      ctx.fillText(l, padX, ty);
      ty += lh;
    });

    ctx.font = bodyFont(24, '400');
    ctx.fillStyle = p.muted;
    const sLines = wrapLines(state.subtitle, leftW - 20, 2);
    let sy = ty + 14;
    sLines.forEach(l => {
      ctx.fillText(l, padX, sy);
      sy += 34;
    });

    ctx.font = bodyFont(20, '600');
    ctx.fillStyle = p.dim;
    ctx.fillText([state.brand, domain].filter(Boolean).join('  /  '), padX, 542);

    // Right Elevated Feature Card
    const cx = 758, cy = 86, cw = 368, ch = 458;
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
      drawCoverImage(uploadedImg, cx + 18, cy + 18, cw - 36, 260, 18);
    } else {
      const cardGrad = ctx.createLinearGradient(cx + 18, cy + 18, cx + cw - 18, cy + 278);
      cardGrad.addColorStop(0, p.accent);
      cardGrad.addColorStop(1, p.accent2);
      roundRectPath(cx + 18, cy + 18, cw - 36, 260, 18);
      ctx.fillStyle = cardGrad;
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      roundRectPath(cx + 42, cy + 44, 62, 10, 5); ctx.fill();
      roundRectPath(cx + 42, cy + 64, 104, 10, 5); ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = fontStack(52, '800');
      ctx.textAlign = 'left';
      ctx.fillText((state.metricValue || '1200×630').slice(0, 10), cx + 42, cy + 204);

      ctx.font = bodyFont(16, '700');
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText((state.metricLabel || 'SPEC').toUpperCase(), cx + 42, cy + 238);
    }

    ctx.textAlign = 'left';
    ctx.font = bodyFont(16, '700');
    ctx.fillStyle = p.accent;
    ctx.fillText((state.metricLabel || 'FEATURED').toUpperCase(), cx + 30, cy + 332);

    ctx.font = bodyFont(30, '700');
    ctx.fillStyle = p.text;
    ctx.fillText((state.metricValue || '1200×630').slice(0, 14), cx + 30, cy + 374);

    ctx.font = bodyFont(18, '500');
    ctx.fillStyle = p.dim;
    ctx.fillText(state.author || state.cta || domain, cx + 30, cy + 416);

  } else if (state.template === 'editorial') {
    // Top accent bar
    const barGrad = ctx.createLinearGradient(0, 0, W, 0);
    barGrad.addColorStop(0, p.accent);
    barGrad.addColorStop(1, p.accent2);
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, 0, W, 10);

    // Optional centered logo
    let topY = 104;
    if (uploadedImg) {
      drawCoverImage(uploadedImg, W / 2 - 30, 68, 60, 60, 16);
      topY = 152;
    }

    drawPill(state.badge || state.brand, W / 2, topY, p, 'center');

    // Centered Hero Headline
    ctx.textAlign = 'center';
    ctx.font = fontStack(76, '800');
    ctx.fillStyle = p.text;
    const hLines = wrapLines(state.headline, 980, 3);
    const lh = state.font === 'serif' ? 88 : 86;
    let ty = hLines.length === 1 ? 320 : hLines.length === 2 ? 286 : 254;
    hLines.forEach(l => {
      ctx.fillText(l, W / 2, ty);
      ty += lh;
    });

    ctx.font = bodyFont(26, '400');
    ctx.fillStyle = p.muted;
    const sLines = wrapLines(state.subtitle, 880, 2);
    let sy = ty + 14;
    sLines.forEach(l => {
      ctx.fillText(l, W / 2, sy);
      sy += 36;
    });

    // Bottom horizontal rule
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(110, 520); ctx.lineTo(W - 110, 520); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = bodyFont(20, '700');
    ctx.fillStyle = p.text;
    ctx.fillText(state.brand || 'OGDesk', 110, 560);

    ctx.textAlign = 'center';
    ctx.fillStyle = p.dim;
    ctx.font = bodyFont(19, '500');
    ctx.fillText(domain, W / 2, 560);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.accent;
    ctx.font = bodyFont(20, '600');
    ctx.fillText(state.author || state.cta || '', W - 110, 560);

  } else {
    // App Browser Frame Template
    const fx = 86, fy = 68, fw = W - 172, fh = H - 104;

    ctx.save();
    ctx.shadowColor = p.isLight ? 'rgba(15,23,42,0.16)' : 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 20;
    roundRectPath(fx, fy, fw, fh, 26);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.restore();

    roundRectPath(fx, fy, fw, fh, 26);
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Window chrome header
    ctx.strokeStyle = p.border;
    ctx.beginPath(); ctx.moveTo(fx, fy + 64); ctx.lineTo(fx + fw, fy + 64); ctx.stroke();

    const dots = ['#F87171', '#FBBF24', '#34D399'];
    dots.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx + 32 + i * 22, fy + 32, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Address pill
    roundRectPath(fx + fw / 2 - 190, fy + 15, 380, 34, 17);
    ctx.fillStyle = p.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = bodyFont(15, '500');
    ctx.fillStyle = p.dim;
    ctx.fillText(`https://${domain}`, fx + fw / 2, fy + 38);

    // Content inside browser frame
    let cx = fx + 62;
    if (uploadedImg) {
      drawCoverImage(uploadedImg, cx, fy + 106, 54, 54, 14);
      cx += 70;
    }
    ctx.textAlign = 'left';
    ctx.font = bodyFont(24, '700');
    ctx.fillStyle = p.accent;
    ctx.fillText(state.brand || 'OGDesk', cx, fy + 141);

    drawPill(state.badge, fx + fw - 62, fy + 114, p, 'right');

    ctx.font = fontStack(64, '800');
    ctx.fillStyle = p.text;
    const hLines = wrapLines(state.headline, fw - 124, 2);
    let ty = fy + 240;
    const lh = state.font === 'serif' ? 76 : 74;
    hLines.forEach(l => {
      ctx.fillText(l, fx + 62, ty);
      ty += lh;
    });

    ctx.font = bodyFont(24, '400');
    ctx.fillStyle = p.muted;
    const sLines = wrapLines(state.subtitle, fw - 140, 2);
    let sy = ty + 14;
    sLines.forEach(l => {
      ctx.fillText(l, fx + 62, sy);
      sy += 34;
    });

    // Bottom bar inside window
    ctx.fillStyle = p.isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.035)';
    roundRectPath(fx + 62, fy + fh - 84, fw - 124, 52, 16);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.font = bodyFont(17, '600');
    ctx.fillStyle = p.dim;
    ctx.fillText(state.author || domain, fx + 86, fy + fh - 52);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.text;
    ctx.fillText(state.cta || 'Open →', fx + fw - 86, fy + fh - 52);
  }

  ctx.restore();
  scheduleMockRefresh();
}

function updateMocksAndMeta() {
  const p = PALETTES[state.palette] || PALETTES.iris;
  const domain = cleanDomain(state.url);
  const fullUrl = (state.url || 'https://example.com').replace(/\/+$/, '');
  const title = `${state.brand} — ${state.headline}`.trim();

  if (state.stage !== 'canvas') {
    const thumb = canvas.toDataURL('image/jpeg', 0.82);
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

function scheduleMockRefresh() {
  clearTimeout(mockTimer);
  mockTimer = setTimeout(() => {
    updateMocksAndMeta();
    if (state.activeTab === 'export') updateFileSizes();
  }, 90);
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
}

function syncUI() {
  $('inBrand').value = state.brand || '';
  $('inBadge').value = state.badge || '';
  $('inHeadline').value = state.headline || '';
  $('inSubtitle').value = state.subtitle || '';
  $('inAuthor').value = state.author || '';
  $('inCta').value = state.cta || '';
  $('inMetricLabel').value = state.metricLabel || '';
  $('inMetricValue').value = state.metricValue || '';
  $('inUrl').value = state.url || '';
  $('inImgName').value = state.imgName || '';

  $('metricRow').classList.toggle('hidden', state.template !== 'split');

  // Stage tabs
  document.querySelectorAll('.stage-tab').forEach(btn => {
    const on = btn.dataset.stage === state.stage;
    btn.className = on
      ? 'stage-tab py-1.5 rounded-xl text-[11px] font-semibold bg-white text-zinc-950 shadow-sm transition'
      : 'stage-tab py-1.5 rounded-xl text-[11px] font-medium text-zinc-400 hover:text-white transition';
  });
  $('stageCanvas').classList.toggle('hidden', state.stage !== 'canvas');
  $('stageX').classList.toggle('hidden', state.stage !== 'x');
  $('stageWhatsapp').classList.toggle('hidden', state.stage !== 'whatsapp');
  $('stageDiscord').classList.toggle('hidden', state.stage !== 'discord');

  // Inspector tabs
  document.querySelectorAll('.insp-tab').forEach(btn => {
    const on = btn.dataset.tab === state.activeTab;
    btn.className = on
      ? 'insp-tab py-3 text-[12px] font-semibold text-white border-b-2 border-indigo-400 transition'
      : 'insp-tab py-3 text-[12px] font-medium text-zinc-400 border-b-2 border-transparent hover:text-white transition';
  });
  $('panelCopy').classList.toggle('hidden', state.activeTab !== 'copy');
  $('panelStyle').classList.toggle('hidden', state.activeTab !== 'style');
  $('panelMeta').classList.toggle('hidden', state.activeTab !== 'meta');
  $('panelExport').classList.toggle('hidden', state.activeTab !== 'export');

  // Templates
  document.querySelectorAll('.tpl-btn').forEach(btn => {
    const on = btn.dataset.tpl === state.template;
    btn.className = on
      ? 'tpl-btn p-2.5 rounded-2xl border border-indigo-400 bg-indigo-500/15 text-left transition'
      : 'tpl-btn p-2.5 rounded-2xl border border-white/10 bg-zinc-900/70 text-left hover:border-white/20 transition';
  });

  // Palettes
  document.querySelectorAll('.pal-btn').forEach(btn => {
    const on = btn.dataset.pal === state.palette;
    btn.className = on
      ? 'pal-btn rounded-xl border border-indigo-400 bg-indigo-500/15 p-2 flex items-center gap-2 transition'
      : 'pal-btn rounded-xl border border-white/10 bg-zinc-900/70 p-2 flex items-center gap-2 hover:border-white/20 transition';
  });

  // Fonts
  document.querySelectorAll('.font-btn').forEach(btn => {
    const on = btn.dataset.font === state.font;
    const base = btn.dataset.font === 'serif' ? 'text-[12px] font-serif' : btn.dataset.font === 'mono' ? 'text-[10px] font-mono' : 'text-[11px] font-semibold';
    btn.className = on
      ? `font-btn py-1.5 rounded-lg ${base} bg-white text-zinc-950 transition`
      : `font-btn py-1.5 rounded-lg ${base} text-zinc-400 hover:text-white transition`;
  });

  // Textures
  document.querySelectorAll('.bg-btn').forEach(btn => {
    const on = btn.dataset.bg === state.bgStyle;
    btn.className = on
      ? 'bg-btn py-1.5 rounded-lg text-[10px] font-semibold bg-white text-zinc-950 transition'
      : 'bg-btn py-1.5 rounded-lg text-[10px] font-medium text-zinc-400 hover:text-white transition';
  });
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

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('Meta tags copied');
}

function copyImage() {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    downloadFile('png');
    return;
  }
  canvas.toBlob(blob => {
    if (!blob) return;
    navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      .then(() => showToast('Image copied to clipboard'))
      .catch(() => downloadFile('png'));
  }, 'image/png');
}

// Input bindings
const FIELD_MAP = {
  inBrand: 'brand',
  inBadge: 'badge',
  inHeadline: 'headline',
  inSubtitle: 'subtitle',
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

$('stageTabs').addEventListener('click', e => {
  const btn = e.target.closest('.stage-tab');
  if (!btn) return;
  state.stage = btn.dataset.stage;
  saveState();
  syncUI();
  updateMocksAndMeta();
});

$('inspectorTabs').addEventListener('click', e => {
  const btn = e.target.closest('.insp-tab');
  if (!btn) return;
  state.activeTab = btn.dataset.tab;
  saveState();
  syncUI();
  if (state.activeTab === 'export') updateFileSizes();
});

$('presetBar').addEventListener('click', e => {
  const btn = e.target.closest('.preset-btn');
  if (!btn) return;
  const preset = PRESETS[btn.dataset.preset];
  if (!preset) return;
  state = { ...state, ...preset };
  saveState();
  syncUI();
  drawCanvas();
  showToast(`Applied ${btn.textContent.trim()} preset`);
});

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
      showToast('Image added to card');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

$('clearLogoBtn').addEventListener('click', () => {
  uploadedImg = null;
  $('logoInput').value = '';
  $('logoPreview').textContent = 'LOGO';
  $('logoStatus').textContent = 'Optional · stays on device';
  $('clearLogoBtn').classList.add('hidden');
  drawCanvas();
});

$('resetBtn').addEventListener('click', () => {
  state = { ...DEFAULT_STATE };
  uploadedImg = null;
  $('logoInput').value = '';
  $('logoPreview').textContent = 'LOGO';
  $('logoStatus').textContent = 'Optional · stays on device';
  $('clearLogoBtn').classList.add('hidden');
  saveState();
  syncUI();
  drawCanvas();
  showToast('Studio reset');
});

$('quickPngBtn').addEventListener('click', () => downloadFile('png'));
$('quickMetaBtn').addEventListener('click', copyMeta);
$('expPngBtn').addEventListener('click', () => downloadFile('png'));
$('expJpgBtn').addEventListener('click', () => downloadFile('jpg'));
$('expCopyImgBtn').addEventListener('click', copyImage);
$('expCopyMetaBtn').addEventListener('click', copyMeta);
$('copyMetaInlineBtn').addEventListener('click', copyMeta);

// Boot
loadState();
syncUI();
drawCanvas();
updateMocksAndMeta();

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    drawCanvas();
    updateMocksAndMeta();
  });
}
