const STORAGE_KEY = 'ogdesk_state_v1';

const THEMES = {
  emerald: { name: 'Emerald', bg: '#050505', card: '#0C0C0C', line: '#242424', text: '#FFFFFF', muted: '#A3A3A3', dim: '#737373', accent: '#10B981', secondary: '#D4AF37' },
  gold:    { name: 'Gold',    bg: '#050505', card: '#0D0C08', line: '#2A261B', text: '#FFFFFF', muted: '#B8B09A', dim: '#7D7665', accent: '#D4AF37', secondary: '#10B981' },
  mono:    { name: 'Mono',    bg: '#050505', card: '#0E0E0E', line: '#292929', text: '#FFFFFF', muted: '#A3A3A3', dim: '#737373', accent: '#F5F5F5', secondary: '#A3A3A3' },
  cyan:    { name: 'Cyan',    bg: '#04070B', card: '#0A1018', line: '#1D2939', text: '#FFFFFF', muted: '#98A2B3', dim: '#667085', accent: '#38BDF8', secondary: '#10B981' },
  rose:    { name: 'Rose',    bg: '#070506', card: '#120C0F', line: '#2E1F25', text: '#FFFFFF', muted: '#BCA6AE', dim: '#7A686E', accent: '#FB7185', secondary: '#D4AF37' },
};

const DEFAULTS = {
  theme: 'emerald',
  layout: 'split',
  brand: 'OGDESK',
  credit: '© Igwe',
  title1: 'SHIP FASTER.',
  title2: 'LOOK SHARPER.',
  subtitle: 'Zero-bloat 1200×630 link previews in your browser.',
  siteUrl: 'https://ogdesk.vercel.app',
  imgName: 'og-image.png',
  cardLabel: 'EXPORT SPEC',
  cardValue: '1200×630',
  cardMeta1: 'FORMAT: PNG',
  cardMeta2: 'MODE: OFFLINE',
};

const INPUT_IDS = ['brand', 'credit', 'title1', 'title2', 'subtitle', 'siteUrl', 'imgName', 'cardLabel', 'cardValue', 'cardMeta1', 'cardMeta2'];

const $ = id => document.getElementById(id);
const canvas = $('ogCanvas');
const ctx = canvas.getContext('2d');

let state = { ...DEFAULTS };

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) state = { ...DEFAULTS, ...saved };
  } catch {}
  if (!THEMES[state.theme]) state.theme = 'emerald';
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncInputs() {
  INPUT_IDS.forEach(id => {
    const el = $(id);
    if (el) el.value = state[id] ?? '';
  });
  $('themeName').textContent = THEMES[state.theme].name;
  $('statControls').classList.toggle('hidden', state.layout !== 'split');

  document.querySelectorAll('.theme-btn').forEach(btn => {
    const on = btn.dataset.theme === state.theme;
    btn.classList.toggle('border-accent', on);
    btn.classList.toggle('border-line', !on);
    btn.classList.toggle('font-bold', on);
  });

  document.querySelectorAll('.layout-btn').forEach(btn => {
    const on = btn.dataset.layout === state.layout;
    btn.className = on
      ? 'layout-btn border border-accent bg-white text-black py-1.5 text-[10px] font-mono uppercase font-bold'
      : 'layout-btn border border-line bg-obsidian text-neutral-400 py-1.5 text-[10px] font-mono uppercase';
  });
}

function cleanDomain(url) {
  return (url || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '') || 'example.com';
}

function fitText(text, maxWidth, fontSize, weight = '700') {
  let size = fontSize;
  const minSize = 22;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return minSize;
}

function drawCanvas() {
  const t = THEMES[state.theme];
  const W = 1200;
  const H = 630;

  // Background
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle grid lines
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.25;
  for (let x = 120; x < W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, H - 44); ctx.stroke();
  }
  for (let y = 126; y < H; y += 126) {
    ctx.beginPath(); ctx.moveTo(44, y); ctx.lineTo(W - 44, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Outer hairline frame
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, W - 88, H - 88);

  const mono = (weight, size) => `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
  const domain = cleanDomain(state.siteUrl);

  if (state.layout === 'split') {
    const leftX = 96;
    const leftMaxW = 550;

    // Eyebrow dot + brand
    ctx.fillStyle = t.accent;
    ctx.fillRect(leftX, 134, 14, 14);
    ctx.font = mono('600', 22);
    ctx.fillStyle = t.muted;
    ctx.textAlign = 'left';
    ctx.fillText((state.brand || 'BRAND').toUpperCase(), leftX + 28, 149);

    // Headline 1
    const s1 = fitText(state.title1 || '', leftMaxW, 64, '700');
    ctx.font = mono('700', s1);
    ctx.fillStyle = t.text;
    ctx.fillText(state.title1 || '', leftX, 248);

    // Headline 2
    const s2 = fitText(state.title2 || '', leftMaxW, 64, '700');
    ctx.font = mono('700', s2);
    ctx.fillStyle = t.accent;
    ctx.fillText(state.title2 || '', leftX, 326);

    // Subtitle
    const subSize = fitText(state.subtitle || '', leftMaxW, 22, '400');
    ctx.font = mono('400', subSize);
    ctx.fillStyle = t.muted;
    ctx.fillText(state.subtitle || '', leftX, 398);

    // Footer divider
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(leftX, 490); ctx.lineTo(630, 490); ctx.stroke();

    ctx.font = mono('400', 18);
    ctx.fillStyle = t.dim;
    ctx.fillText(domain, leftX, 530);
    ctx.textAlign = 'right';
    ctx.fillText(state.credit || '', 630, 530);

    // Right card block
    const cx = 696;
    const cy = 136;
    const cw = 408;
    const ch = 394;
    ctx.fillStyle = t.card;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);

    ctx.textAlign = 'left';
    ctx.font = mono('600', 16);
    ctx.fillStyle = t.muted;
    ctx.fillText((state.cardLabel || 'METRIC').toUpperCase(), cx + 32, cy + 48);

    const valSize = fitText(state.cardValue || '', cw - 64, 58, '700');
    ctx.font = mono('700', valSize);
    ctx.fillStyle = t.accent;
    ctx.fillText(state.cardValue || '', cx + 32, cy + 126);

    ctx.strokeStyle = t.line;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx + 32, cy + 162); ctx.lineTo(cx + cw - 32, cy + 162); ctx.stroke();

    ctx.font = mono('600', 22);
    ctx.fillStyle = t.text;
    ctx.fillText(state.cardMeta1 || '', cx + 32, cy + 230);

    ctx.fillStyle = t.secondary;
    ctx.fillText(state.cardMeta2 || '', cx + 32, cy + 286);

    ctx.strokeStyle = t.line;
    ctx.beginPath(); ctx.moveTo(cx + 32, cy + 332); ctx.lineTo(cx + cw - 32, cy + 332); ctx.stroke();

    ctx.font = mono('400', 14);
    ctx.fillStyle = t.dim;
    ctx.fillText(`OG // ${domain.toUpperCase()}`, cx + 32, cy + 364);
  } else {
    // Centered layout
    const centerX = W / 2;
    ctx.textAlign = 'center';

    ctx.font = mono('600', 22);
    ctx.fillStyle = t.accent;
    ctx.fillText(`■ ${(state.brand || 'BRAND').toUpperCase()}`, centerX, 170);

    const s1 = fitText(state.title1 || '', 960, 78, '700');
    ctx.font = mono('700', s1);
    ctx.fillStyle = t.text;
    ctx.fillText(state.title1 || '', centerX, 272);

    const s2 = fitText(state.title2 || '', 960, 78, '700');
    ctx.font = mono('700', s2);
    ctx.fillStyle = t.accent;
    ctx.fillText(state.title2 || '', centerX, 360);

    const subSize = fitText(state.subtitle || '', 900, 26, '400');
    ctx.font = mono('400', subSize);
    ctx.fillStyle = t.muted;
    ctx.fillText(state.subtitle || '', centerX, 430);

    ctx.strokeStyle = t.line;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(220, 495); ctx.lineTo(980, 495); ctx.stroke();

    ctx.font = mono('400', 19);
    ctx.fillStyle = t.dim;
    ctx.fillText(`${domain}   ·   ${state.credit || ''}`, centerX, 535);
  }
}

function buildMetaTags() {
  const baseUrl = (state.siteUrl || 'https://example.com').replace(/\/+$/, '');
  const imgFile = (state.imgName || 'og-image.png').replace(/^\/+/, '');
  const fullTitle = `${state.brand} — ${state.title1} ${state.title2}`.trim();
  const desc = state.subtitle || '';

  return [
    `<title>${fullTitle}</title>`,
    `<meta name="description" content="${desc}" />`,
    '',
    `<!-- Open Graph -->`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${state.brand}" />`,
    `<meta property="og:url" content="${baseUrl}/" />`,
    `<meta property="og:title" content="${fullTitle}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:image" content="${baseUrl}/${imgFile}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    '',
    `<!-- X / Twitter Card -->`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${fullTitle}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<meta name="twitter:image" content="${baseUrl}/${imgFile}" />`,
  ].join('\n');
}

function flashBtn(btn, text) {
  const prev = btn.textContent;
  btn.textContent = text;
  setTimeout(() => { btn.textContent = prev; }, 1400);
}

// Init
loadState();
syncInputs();
drawCanvas();

// Listeners
INPUT_IDS.forEach(id => {
  $(id).addEventListener('input', e => {
    state[id] = e.target.value;
    saveState();
    drawCanvas();
  });
});

$('themeBar').addEventListener('click', e => {
  const btn = e.target.closest('.theme-btn');
  if (!btn) return;
  state.theme = btn.dataset.theme;
  saveState();
  syncInputs();
  drawCanvas();
});

$('layoutBar').addEventListener('click', e => {
  const btn = e.target.closest('.layout-btn');
  if (!btn) return;
  state.layout = btn.dataset.layout;
  saveState();
  syncInputs();
  drawCanvas();
});

$('resetBtn').addEventListener('click', () => {
  state = { ...DEFAULTS };
  saveState();
  syncInputs();
  drawCanvas();
});

$('downloadBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  const file = (state.imgName || 'og-image.png').trim();
  link.download = file.endsWith('.png') ? file : `${file}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  flashBtn($('downloadBtn'), 'SAVED PNG');
});

$('copyMetaBtn').addEventListener('click', () => {
  const tags = buildMetaTags();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(tags).then(() => flashBtn($('copyMetaBtn'), 'COPIED TAGS'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = tags;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    flashBtn($('copyMetaBtn'), 'COPIED TAGS');
  }
});
