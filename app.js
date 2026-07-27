// ── State ─────────────────────────────────────────────────
let recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
let currentPage = 'recipes';
let editingIndex = null; // null = new recipe, number = editing existing

// ── Settings ──────────────────────────────────────────────
const COLOR_THEMES = {
  crimson: {
    label: 'Crimson',
    accent: '#a81c2a', dark: '#7a1020', mid: '#c0253a',
    light: '#fdf0f1', border: '#f0c0c4',
    shadow: 'rgba(168,28,42,0.15)', overlay: 'rgba(168,28,42,0.85)',
    today: '#fff0f1',
  },
  forest: {
    label: 'Forest',
    accent: '#2c6e49', dark: '#1a4a30', mid: '#3a8a5c',
    light: '#f0f7f2', border: '#b0d9bc',
    shadow: 'rgba(44,110,73,0.15)', overlay: 'rgba(44,110,73,0.85)',
    today: '#f0f7f2',
  },
  ocean: {
    label: 'Ocean',
    accent: '#1565c0', dark: '#0d47a1', mid: '#1976d2',
    light: '#e3f0fb', border: '#90bfef',
    shadow: 'rgba(21,101,192,0.15)', overlay: 'rgba(21,101,192,0.85)',
    today: '#e3f0fb',
  },
  sunset: {
    label: 'Sunset',
    accent: '#e65100', dark: '#bf360c', mid: '#f57c00',
    light: '#fff3e0', border: '#ffcc80',
    shadow: 'rgba(230,81,0,0.15)', overlay: 'rgba(230,81,0,0.85)',
    today: '#fff3e0',
  },
  purple: {
    label: 'Purple',
    accent: '#6a1b9a', dark: '#4a148c', mid: '#8e24aa',
    light: '#f3e5f5', border: '#ce93d8',
    shadow: 'rgba(106,27,154,0.15)', overlay: 'rgba(106,27,154,0.85)',
    today: '#f3e5f5',
  },
  gold: {
    label: 'Gold',
    accent: '#b8860b', dark: '#8b6508', mid: '#d4a017',
    light: '#fdfaed', border: '#f0d090',
    shadow: 'rgba(184,134,11,0.15)', overlay: 'rgba(184,134,11,0.85)',
    today: '#fdfaed',
  },
};

let settings = JSON.parse(localStorage.getItem('settings') || '{"theme":"crimson","darkMode":false}');

function saveSettings() {
  localStorage.setItem('settings', JSON.stringify(settings));
}

function applySettings() {
  const theme = COLOR_THEMES[settings.theme] || COLOR_THEMES.crimson;
  const root  = document.documentElement;
  root.style.setProperty('--accent',         theme.accent);
  root.style.setProperty('--accent-dark',    theme.dark);
  root.style.setProperty('--accent-mid',     theme.mid);
  root.style.setProperty('--accent-light',   theme.light);
  root.style.setProperty('--accent-border',  theme.border);
  root.style.setProperty('--accent-shadow',  theme.shadow);
  root.style.setProperty('--accent-overlay', theme.overlay);
  root.style.setProperty('--accent-today',   theme.today);
  document.body.classList.toggle('dark', !!settings.darkMode);
}

function renderSettings() {
  const swatches = Object.entries(COLOR_THEMES).map(([key, t]) => `
    <div class="color-swatch ${settings.theme === key ? 'active' : ''}" data-theme="${key}">
      <div class="color-swatch-circle" style="background:${t.accent}"></div>
      <span class="color-swatch-label">${t.label}</span>
    </div>
  `).join('');

  return `<section class="page settings-page">
    <h2>Settings</h2>

    <div class="settings-section">
      <div class="settings-section-title">Accent Color</div>
      <div class="color-swatches">${swatches}</div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Appearance</div>
      <div class="dark-mode-row">
        <span class="dark-mode-label">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:0.4rem"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><path d="M3 19 Q5 16 7 19 Q9 16 11 19 Q13 16 15 19"/></svg>
          Dark Mode
        </span>
        <label class="toggle-switch">
          <input type="checkbox" id="dark-mode-toggle" ${settings.darkMode ? 'checked' : ''} />
          <span class="toggle-track"></span>
        </label>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Data</div>
      <p class="settings-hint">Every recipe can be saved and shared as a self-contained .svg file — the image doubles as a backup you can re-import later.</p>
      <button type="button" id="export-all-svg" class="settings-action-btn" ${recipes.length ? '' : 'disabled'}>
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Download All Recipes as SVG
      </button>
    </div>
  </section>`;
}

function bindSettingsActions() {
  document.querySelectorAll('.color-swatch').forEach(el => {
    el.addEventListener('click', () => {
      settings.theme = el.dataset.theme;
      saveSettings();
      applySettings();
      navigate('settings');
    });
  });

  document.getElementById('dark-mode-toggle')?.addEventListener('change', function () {
    settings.darkMode = this.checked;
    saveSettings();
    applySettings();
  });

  document.getElementById('export-all-svg')?.addEventListener('click', exportAllRecipesSVG);
}

function saveRecipes() {
  localStorage.setItem('recipes', JSON.stringify(recipes));
}

// ── SVG recipe files (export / import / share) ─────────────
// Every recipe can be saved as a self-contained .svg "recipe card": it renders
// as a normal image, but the full recipe data is embedded (base64 JSON) inside
// a <metadata> tag, so the same file can be re-imported with full fidelity.
function b64EncodeUnicode(str) {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
    (_, hex) => String.fromCharCode('0x' + hex)));
}

function b64DecodeUnicode(str) {
  return decodeURIComponent(atob(str).split('').map(c =>
    '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
}

function escapeXml(str) {
  return String(str ?? '').replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&apos;', '"': '&quot;',
  }[c]));
}

function wrapSvgText(text, maxChars) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  words.forEach(w => {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  });
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function recipeToSVG(recipe) {
  const W    = 900;
  const PAD  = 40;
  const CW   = W - PAD * 2;
  let y = 50;

  const titleY = y;
  y += 40;

  const descLines = recipe.desc ? wrapSvgText(recipe.desc, 100) : [];
  const descY = y;
  y += descLines.length * 22;

  const hasMeta = recipe.calories || recipe.cost || recipe.prep || recipe.cook;
  const metaY = y;
  if (hasMeta) y += 44;

  const tags = (recipe.tags || []).filter(t => t && t !== '__custom__');
  const tagsY = y;
  if (tags.length) y += 40;

  const hasImage = !!recipe.image;
  const imageY = y;
  const imageH = 320;
  if (hasImage) y += imageH + 30;

  const ingLabelY = y;
  y += 34;
  const ingredients = recipe.ingredients || [];
  const ingRowH = 26;
  const ingStartY = y;
  y += ingredients.length * ingRowH + 10;

  const stepLabelY = y;
  y += 34;
  const steps = recipe.steps || [];
  const stepBlocks = steps.map(s => {
    const text  = typeof s === 'object' ? (s.text || '') : (s || '');
    const lines = wrapSvgText(text, 88);
    return { lines, h: Math.max(30, lines.length * 20 + 14) };
  });
  const stepStartY = y;
  stepBlocks.forEach(b => { y += b.h; });

  const footerY = y + 34;
  const totalH  = footerY + 30;

  const metaBadges = [];
  if (recipe.calories) metaBadges.push(`${recipe.calories} kcal`);
  if (recipe.cost)     metaBadges.push(`$${Number(recipe.cost).toFixed(2)}`);
  if (recipe.prep)     metaBadges.push(`Prep ${recipe.prep}`);
  if (recipe.cook)     metaBadges.push(`Cook ${recipe.cook}`);
  let bx = PAD;
  const metaBadgeSvg = metaBadges.map(label => {
    const w = label.length * 7.5 + 24;
    const svg = `<rect x="${bx}" y="${metaY}" width="${w}" height="28" rx="14" fill="#a81c2a" opacity="0.1"/>
      <text x="${bx + w / 2}" y="${metaY + 19}" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#a81c2a">${escapeXml(label)}</text>`;
    bx += w + 10;
    return svg;
  }).join('\n');

  let tx = PAD;
  const tagSvg = tags.map(t => {
    const label = String(t);
    const w = label.length * 7 + 22;
    const svg = `<rect x="${tx}" y="${tagsY}" width="${w}" height="24" rx="12" fill="none" stroke="#ccc"/>
      <text x="${tx + w / 2}" y="${tagsY + 16}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#666">${escapeXml(label)}</text>`;
    tx += w + 8;
    return svg;
  }).join('\n');

  const imageSvg = hasImage ? `
    <clipPath id="img-clip"><rect x="${PAD}" y="${imageY}" width="${CW}" height="${imageH}" rx="10"/></clipPath>
    <image href="${recipe.image}" x="${PAD}" y="${imageY}" width="${CW}" height="${imageH}" preserveAspectRatio="xMidYMid slice" clip-path="url(#img-clip)"/>
    <rect x="${PAD}" y="${imageY}" width="${CW}" height="${imageH}" rx="10" fill="none" stroke="#eee"/>` : '';

  const ingSvg = ingredients.map((ing, i) => {
    const rowY = ingStartY + i * ingRowH;
    const qty  = ing.qty ? String(ing.qty) : '—';
    const unit = (ing.unit && ing.unit !== 'unit(s)') ? ing.unit : '';
    return `<text x="${PAD}" y="${rowY + 16}" font-family="sans-serif" font-size="14" fill="#333">
      <tspan font-weight="700">${escapeXml(qty)}</tspan>
      <tspan dx="6" fill="#888">${escapeXml(unit)}</tspan>
      <tspan dx="10">${escapeXml(ing.name || '')}</tspan>
    </text>`;
  }).join('\n');

  const stepSvg = stepBlocks.map((b, i) => {
    const blockY = stepStartY + stepBlocks.slice(0, i).reduce((sum, s) => sum + s.h, 0);
    const lineSvg = b.lines.map((line, li) =>
      `<tspan x="${PAD + 34}" dy="${li === 0 ? 0 : 20}">${escapeXml(line)}</tspan>`).join('');
    return `<circle cx="${PAD + 12}" cy="${blockY + 12}" r="12" fill="#a81c2a"/>
      <text x="${PAD + 12}" y="${blockY + 16}" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#fff">${i + 1}</text>
      <text x="${PAD + 34}" y="${blockY + 16}" font-family="sans-serif" font-size="14" fill="#333">${lineSvg}</text>`;
  }).join('\n');

  const dataB64 = b64EncodeUnicode(JSON.stringify(recipe));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${totalH}" viewBox="0 0 ${W} ${totalH}" font-family="sans-serif">
  <metadata id="recipe-data">${dataB64}</metadata>
  <rect x="0" y="0" width="${W}" height="${totalH}" fill="#ffffff"/>
  <text x="${PAD}" y="${titleY}" font-family="sans-serif" font-size="28" font-weight="700" fill="#1a1a1a">${escapeXml(recipe.name || 'Untitled Recipe')}</text>
  ${descLines.map((line, i) => `<text x="${PAD}" y="${descY + i * 22 + 14}" font-family="sans-serif" font-size="14" fill="#666">${escapeXml(line)}</text>`).join('\n')}
  ${metaBadgeSvg}
  ${tagSvg}
  ${imageSvg}
  <text x="${PAD}" y="${ingLabelY}" font-family="sans-serif" font-size="15" font-weight="700" fill="#a81c2a" letter-spacing="1">INGREDIENTS</text>
  ${ingSvg}
  <text x="${PAD}" y="${stepLabelY}" font-family="sans-serif" font-size="15" font-weight="700" fill="#a81c2a" letter-spacing="1">INSTRUCTIONS</text>
  ${stepSvg}
  <line x1="${PAD}" y1="${footerY - 14}" x2="${W - PAD}" y2="${footerY - 14}" stroke="#eee"/>
  <text x="${PAD}" y="${footerY}" font-family="sans-serif" font-size="11" fill="#aaa">Recipe Vault · exported ${new Date().toISOString().slice(0, 10)}</text>
</svg>`;
}

function svgToRecipe(svgText) {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw new Error('Malformed SVG file');
  const meta = doc.getElementById('recipe-data');
  if (!meta || !meta.textContent.trim()) throw new Error('No Recipe Vault data found in this SVG');
  const data = JSON.parse(b64DecodeUnicode(meta.textContent.trim()));
  if (!data || !data.name) throw new Error('Invalid recipe data');
  return data;
}

function triggerDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadRecipeSVG(index) {
  const r = recipes[index];
  if (!r) return;
  const filename = (r.name || 'recipe').replace(/[^a-z0-9\-_ ]/gi, '').trim() || 'recipe';
  triggerDownload(`${filename}.svg`, recipeToSVG(r), 'image/svg+xml');
}

function exportAllRecipesSVG() {
  if (!recipes.length) return;
  recipes.forEach((r, i) => setTimeout(() => downloadRecipeSVG(i), i * 300));
}

// ── Page renderers ────────────────────────────────────────
function recipeCard(r, i) {
  return `
    <div class="recipe-card" data-index="${i}">
      ${r.image ? `<img class="recipe-thumbnail" src="${r.image}" alt="${r.name}" />` : ''}
      <div class="recipe-card-header">
        <h3>${r.name}</h3>
        <div class="card-actions">
          <button class="edit-btn" data-index="${i}" aria-label="Edit recipe">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="svg-btn" data-index="${i}" aria-label="Download recipe as SVG">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>
          <button class="delete-btn" data-index="${i}" aria-label="Delete recipe">&times;</button>
        </div>
      </div>
      ${r.desc ? `<p class="recipe-desc">${r.desc}</p>` : ''}
      ${(r.calories || r.cost || r.prep || r.cook) ? `
      <div class="recipe-meta">
        ${r.calories ? `<span class="meta-tag">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          ${r.calories} kcal</span>` : ''}
        ${r.cost ? `<span class="meta-tag">&#36; ${Number(r.cost).toFixed(2)}</span>` : ''}
        ${r.prep ? `<span class="meta-tag">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Prep ${r.prep}</span>` : ''}
        ${r.cook ? `<span class="meta-tag">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M12 6v6l4 2"/></svg>
          Cook ${r.cook}</span>` : ''}
      </div>` : ''}
      ${(r.tags || []).filter(t => t && t !== '__custom__').length ? `
      <div class="recipe-tags">
        ${r.tags.filter(t => t && t !== '__custom__').map(t => `<span class="recipe-tag">${t}</span>`).join('')}
      </div>` : ''}
      <div class="card-bottom-btns">
        <button class="view-btn" data-index="${i}" aria-label="View recipe">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
        <button class="chef-btn" data-index="${i}" aria-label="Cook recipe">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <polygon points="5,3 19,12 5,21"/>
          </svg>
        </button>
        <button class="cart-btn" data-index="${i}" aria-label="Add to grocery list">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        </button>
      </div>
    </div>`;
}

// ── Grocery list ──────────────────────────────────────────
let groceryList = JSON.parse(localStorage.getItem('groceryList') || '[]');

function saveGrocery() {
  localStorage.setItem('groceryList', JSON.stringify(groceryList));
}

function addToGrocery(ingredients) {
  ingredients.forEach(ing => {
    if (!ing.name) return;
    const name = ing.name.trim().toLowerCase();
    const unit = (ing.unit || 'unit(s)').trim().toLowerCase();
    const qty  = parseFloat(ing.qty) || 0;

    const existing = groceryList.find(
      g => g.name.toLowerCase() === name && g.unit.toLowerCase() === unit
    );

    if (existing) {
      existing.qty = (parseFloat(existing.qty) || 0) + qty;
    } else {
      groceryList.push({
        name: ing.name.trim(),
        unit: ing.unit || 'unit(s)',
        qty:  qty || '',
        checked: false,
      });
    }
  });
  saveGrocery();
}

function renderGrocery() {
  const items = groceryList.map((item, i) => `
    <li class="grocery-item ${item.checked ? 'grocery-item--checked' : ''}">
      <input type="checkbox" class="grocery-check" data-index="${i}" ${item.checked ? 'checked' : ''} />
      <span class="grocery-label">
        ${item.qty ? `<strong>${item.qty}</strong> ` : ''}${item.unit && item.unit !== 'unit(s)' ? `${item.unit} ` : ''}${item.name}
      </span>
      <button class="grocery-remove" data-index="${i}" aria-label="Remove">&times;</button>
    </li>
  `).join('');

  const empty = groceryList.length === 0
    ? `<p class="grocery-empty-msg">Your grocery list is empty.</p>` : '';

  return `<section class="page grocery-page">
    <h2>Grocery List</h2>

    <ul class="grocery-list">${items}</ul>
    ${empty}

    <div class="grocery-add-row">
      <input type="number" id="g-qty" placeholder="Qty" min="0" step="any" />
      <select id="g-unit">
        ${UNITS.map(u => `<option value="${u}">${u}</option>`).join('')}
      </select>
      <input type="text" id="g-name" placeholder="Item name…" />
      <button id="g-add-btn">Add</button>
    </div>

    ${groceryList.length ? `<button class="grocery-clear-btn" id="grocery-clear">Clear All</button>` : ''}
  </section>`;
}

function bindGroceryActions() {
  document.querySelectorAll('.grocery-check').forEach(cb => {
    cb.addEventListener('change', () => {
      groceryList[Number(cb.dataset.index)].checked = cb.checked;
      saveGrocery();
      navigate('grocery');
    });
  });

  document.querySelectorAll('.grocery-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      groceryList.splice(Number(btn.dataset.index), 1);
      saveGrocery();
      navigate('grocery');
    });
  });

  document.getElementById('g-add-btn')?.addEventListener('click', addGroceryManual);
  document.getElementById('g-name')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') addGroceryManual();
  });

  document.getElementById('grocery-clear')?.addEventListener('click', () => {
    groceryList = [];
    saveGrocery();
    navigate('grocery');
  });
}

function addGroceryManual() {
  const name = document.getElementById('g-name').value.trim();
  if (!name) return;
  const qty  = document.getElementById('g-qty').value.trim();
  const unit = document.getElementById('g-unit').value;
  addToGrocery([{ name, qty, unit }]);
  navigate('grocery');
}

// ── Planner ───────────────────────────────────────────────
const DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MEALS = ['Breakfast','AM Snack','Lunch','PM Snack','Dinner'];
const SNACK_MEALS = new Set(['AM Snack','PM Snack']);

const MEAL_ICONS = {
  Breakfast: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="M4.93 10.93l1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="M19.07 10.93l-1.41 1.41"/><path d="M22 22H2"/><path d="M8 6l4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>`,
  'AM Snack':`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="14" cy="8" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>`,
  Lunch:     `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M6.34 17.66l-1.41 1.41"/><path d="M19.07 4.93l-1.41 1.41"/></svg>`,
  'PM Snack':`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="14" cy="8" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>`,
  Dinner:    `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
};

let planner = JSON.parse(localStorage.getItem('planner') || '{}');

function savePlanner() {
  localStorage.setItem('planner', JSON.stringify(planner));
}

function plannerSlot(day, meal) {
  const key     = `${day}-${meal}`;
  const indices = Array.isArray(planner[key]) ? planner[key] : [];

  const assigned = indices.map((idx, pos) => {
    const r = recipes[idx];
    if (!r) return '';
    return `
      <div class="plan-item">
        ${r.image ? `<img class="plan-thumb" src="${r.image}" alt="${r.name}" />` : ''}
        <span class="plan-name">${r.name}</span>
        <div class="plan-item-actions">
          <button class="plan-view-btn" data-index="${idx}" aria-label="Preview">
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="plan-cook-btn" data-index="${idx}" aria-label="Cook">
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>
          </button>
        </div>
        <button class="plan-remove" data-day="${day}" data-meal="${meal}" data-pos="${pos}" aria-label="Remove">×</button>
      </div>`;
  }).join('');

  const options = recipes.map((r, i) =>
    `<option value="${i}">${r.name}</option>`
  ).join('');

  const isSnack = SNACK_MEALS.has(meal);
  const maxSlots = isSnack ? 1 : 2;
  const isFull  = indices.length >= maxSlots;
  const addControl = !recipes.length
    ? `<span class="plan-empty-hint">No recipes</span>`
    : isFull ? ''
    : `<button class="plan-add-btn" data-day="${day}" data-meal="${meal}" aria-label="Add recipe">+</button>`;

  return `
    <div class="plan-slot" data-day="${day}" data-meal="${meal}">
      ${assigned}
      ${addControl}
    </div>`;
}

function renderPlanner() {
  const today = new Date();
  const dayOfWeek = (today.getDay() + 6) % 7; // Mon=0
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOfWeek);

  const headers = DAYS.map((d, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const isToday = date.toDateString() === today.toDateString();
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `<div class="plan-day-header ${isToday ? 'plan-day-header--today' : ''}">
      <span class="plan-day-name">${d.slice(0,3)}</span>
      <span class="plan-day-date">${label}</span>
    </div>`;
  }).join('');

  const rows = MEALS.map(meal => {
    const isSnack = SNACK_MEALS.has(meal);
    const cells = DAYS.map(day => `<div class="plan-cell ${isSnack ? 'plan-cell--snack' : ''}">${plannerSlot(day, meal)}</div>`).join('');
    return `<div class="plan-row ${isSnack ? 'plan-row--snack' : ''}">
      <div class="plan-meal-label ${isSnack ? 'plan-meal-label--snack' : ''}">
        ${MEAL_ICONS[meal]}
        <span>${meal}</span>
      </div>
      <div class="plan-cells">${cells}</div>
    </div>`;
  }).join('');

  // compute per-day totals
  const dayTotals = DAYS.map(day => {
    let cal = 0, cost = 0;
    MEALS.forEach(meal => {
      const indices = Array.isArray(planner[`${day}-${meal}`]) ? planner[`${day}-${meal}`] : [];
      indices.forEach(idx => {
        const r = recipes[idx];
        if (!r) return;
        cal  += Number(r.calories) || 0;
        cost += Number(r.cost)     || 0;
      });
    });
    return { cal, cost };
  });

  const totalCal  = dayTotals.reduce((s, d) => s + d.cal,  0);
  const totalCost = dayTotals.reduce((s, d) => s + d.cost, 0);

  const dailyCells = dayTotals.map(d => `
    <div class="plan-day-totals">
      ${d.cal  ? `<span class="plan-total-cal">
        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        ${d.cal} kcal</span>` : '<span class="plan-total-empty">—</span>'}
      ${d.cost ? `<span class="plan-total-cost">$${d.cost.toFixed(2)}</span>` : ''}
    </div>`).join('');

  return `<section class="page planner-page">
    <h2>Weekly Planner</h2>
    <div class="planner-grid">
      <div class="plan-row plan-header-row">
        <div class="plan-meal-label"></div>
        <div class="plan-cells">${headers}</div>
      </div>
      ${rows}
      <div class="plan-row plan-totals-row">
        <div class="plan-meal-label plan-totals-label">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          <span>Daily</span>
        </div>
        <div class="plan-cells">${dailyCells}</div>
      </div>
    </div>

    <div class="plan-weekly-summary">
      <span class="plan-weekly-title">Weekly Total</span>
      <span class="plan-weekly-stat">
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        ${totalCal ? `${totalCal.toLocaleString()} kcal` : '—'}
      </span>
      <span class="plan-weekly-stat">
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        ${totalCost ? `$${totalCost.toFixed(2)}` : '—'}
      </span>
    </div>
  </section>`;
}

// ── Recipe picker ─────────────────────────────────────────
const pickerOverlay = document.getElementById('picker-overlay');
const pickerClose   = document.getElementById('picker-close');
const pickerGrid    = document.getElementById('picker-grid');
let pickerTarget    = null; // { day, meal }

function openPicker(day, meal) {
  pickerTarget = { day, meal };

  pickerGrid.innerHTML = recipes.map((r, i) => `
    <div class="picker-card" data-index="${i}">
      ${r.image
        ? `<img class="picker-thumb" src="${r.image}" alt="${r.name}" />`
        : `<div class="picker-thumb picker-no-img">🍽️</div>`}
      <span class="picker-name">${r.name}</span>
    </div>
  `).join('');

  pickerGrid.querySelectorAll('.picker-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.index);
      const key = `${pickerTarget.day}-${pickerTarget.meal}`;
      if (!Array.isArray(planner[key])) planner[key] = [];
      planner[key].push(idx);
      savePlanner();
      closePicker();
      navigate('planner');
    });
  });

  pickerOverlay.classList.remove('hidden');
  animateModalIn(document.querySelector('.picker-modal'));
}

function closePicker() {
  pickerOverlay.classList.add('hidden');
  pickerTarget = null;
}

pickerClose.addEventListener('click', closePicker);
pickerOverlay.addEventListener('click', e => {
  if (e.target === pickerOverlay) closePicker();
});

function bindPlannerActions() {
  document.querySelectorAll('.plan-add-btn').forEach(btn => {
    btn.addEventListener('click', () => openPicker(btn.dataset.day, btn.dataset.meal));
  });

  document.querySelectorAll('.plan-view-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); openViewModal(Number(btn.dataset.index)); });
  });

  document.querySelectorAll('.plan-cook-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); openCookMode(Number(btn.dataset.index)); });
  });

  document.querySelectorAll('.plan-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const { day, meal, pos } = btn.dataset;
      const key = `${day}-${meal}`;
      if (Array.isArray(planner[key])) {
        planner[key].splice(Number(pos), 1);
        if (planner[key].length === 0) delete planner[key];
      }
      savePlanner();
      navigate('planner');
    });
  });
}

// collect every unique tag across all recipes
function allTags() {
  const set = new Set();
  recipes.forEach(r => (r.tags || []).forEach(t => set.add(t)));
  return [...set];
}

function renderRecipes() {
  const fab = document.getElementById('add-btn');

  if (recipes.length === 0) {
    fab.classList.add('hidden');
    return `<section class="page empty-page">
      <div class="empty-state">
        <p class="empty-msg">No recipes yet.</p>
        <button id="empty-add-btn" class="empty-add-btn">+</button>
        <p class="empty-hint">Add your first recipe</p>
      </div>
    </section>`;
  }

  fab.classList.remove('hidden');

  const tags = allTags();
  const tagOptions = `<option value="">All Tags</option>` +
    tags.map(t => `<option value="${t}">${t}</option>`).join('');

  return `<section class="page">
    <h2>Recipe Viewer</h2>
    <div class="filter-bar">
      <input id="search-input" type="search" placeholder="Search by name…" />
      <select id="filter-tag-select">
        ${tagOptions}
      </select>
      <select id="filter-calorie-select">
        <option value="">Any Calories</option>
        <option value="0-300">Under 300 kcal</option>
        <option value="300-600">300 – 600 kcal</option>
        <option value="600-900">600 – 900 kcal</option>
        <option value="900-99999">900+ kcal</option>
      </select>
      <select id="filter-cost-select">
        <option value="">Any Price</option>
        <option value="0-10">Under $10</option>
        <option value="10-25">$10 – $25</option>
        <option value="25-50">$25 – $50</option>
        <option value="50-99999">$50+</option>
      </select>
    </div>
    <div class="recipe-grid" id="recipe-grid">
      ${recipes.map((r, i) => recipeCard(r, i)).join('')}
    </div>
  </section>`;
}

function applyFilters() {
  const query      = (document.getElementById('search-input')?.value || '').toLowerCase();
  const activeTag  = document.getElementById('filter-tag-select')?.value || '';
  const calRange   = document.getElementById('filter-calorie-select')?.value || '';
  const costRange  = document.getElementById('filter-cost-select')?.value || '';
  const grid       = document.getElementById('recipe-grid');
  if (!grid) return;

  const [calMin,  calMax]  = calRange  ? calRange.split('-').map(Number)  : [null, null];
  const [costMin, costMax] = costRange ? costRange.split('-').map(Number) : [null, null];

  const matches = recipes.filter(r => {
    const nameMatch = r.name.toLowerCase().includes(query);
    const tagMatch  = !activeTag  || (r.tags || []).includes(activeTag);
    const cal       = Number(r.calories) || 0;
    const calMatch  = !calRange  || (cal  >= calMin  && cal  <= calMax);
    const cost      = Number(r.cost)     || 0;
    const costMatch = !costRange || (cost >= costMin && cost <= costMax);
    return nameMatch && tagMatch && calMatch && costMatch;
  });

  grid.innerHTML = matches.length === 0
    ? `<p class="empty-msg">No recipes match your filters.</p>`
    : matches.map(r => recipeCard(r, recipes.indexOf(r))).join('');

  bindRecipeActions();
}

function bindFilterControls() {
  document.getElementById('search-input')?.addEventListener('input', applyFilters);
  document.getElementById('filter-tag-select')?.addEventListener('change', applyFilters);
  document.getElementById('filter-calorie-select')?.addEventListener('change', applyFilters);
  document.getElementById('filter-cost-select')?.addEventListener('change', applyFilters);
}

const pages = {
  recipes:  renderRecipes,
  planner:  renderPlanner,
  grocery:  renderGrocery,
  settings: renderSettings,
};

// ── Image handling ────────────────────────────────────────
let pendingImage = null; // base64 string or null

const imgInput      = document.getElementById('r-image');
const imgPreview    = document.getElementById('img-preview');
const imgPlaceholder = document.getElementById('img-placeholder');
const imgRemoveBtn  = document.getElementById('img-remove');
const imgUploadArea = document.getElementById('img-upload-area');

imgUploadArea.addEventListener('click', e => {
  if (e.target !== imgRemoveBtn) imgInput.click();
});

imgInput.addEventListener('change', () => {
  const file = imgInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => setImagePreview(ev.target.result);
  reader.readAsDataURL(file);
});

function setImagePreview(src) {
  pendingImage = src;
  imgPreview.src = src;
  imgPreview.classList.remove('hidden');
  imgPlaceholder.classList.add('hidden');
  imgRemoveBtn.classList.remove('hidden');
}

function clearImagePreview() {
  pendingImage = null;
  imgPreview.src = '';
  imgPreview.classList.add('hidden');
  imgPlaceholder.classList.remove('hidden');
  imgRemoveBtn.classList.add('hidden');
  imgInput.value = '';
}

imgRemoveBtn.addEventListener('click', e => {
  e.stopPropagation();
  clearImagePreview();
});

// ── Elements ─────────────────────────────────────────────
const menuBtn      = document.getElementById('menu-btn');
const closeBtn     = document.getElementById('close-btn');
const sidebar      = document.getElementById('sidebar');
const overlay      = document.getElementById('overlay');
const app          = document.getElementById('app');
const navLinks     = document.querySelectorAll('#sidebar a[data-page]');
const addBtn       = document.getElementById('add-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalClose   = document.getElementById('modal-close');
const modalCancel  = document.getElementById('modal-cancel');
const modalTitle   = document.getElementById('modal-title');
const recipeForm   = document.getElementById('recipe-form');

// ── Sidebar ───────────────────────────────────────────────
function openMenu() {
  sidebar.classList.add('open');
  overlay.classList.add('open');
  menuBtn.classList.add('open');
  menuBtn.setAttribute('aria-expanded', 'true');
}

function closeMenu() {
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
  menuBtn.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);
overlay.addEventListener('click', closeMenu);

// ── Navigation ────────────────────────────────────────────
function navigate(pageKey) {
  currentPage = pageKey;
  addBtn.classList.add('hidden');
  app.innerHTML = pages[pageKey] ? pages[pageKey]() : '<p>Page not found.</p>';
  navLinks.forEach(l => l.classList.toggle('active', l.dataset.page === pageKey));
  closeMenu();
  bindRecipeActions();
  if (pageKey === 'recipes') {
    bindFilterControls();
    document.getElementById('empty-add-btn')?.addEventListener('click', () => openModal());
  }
  if (pageKey === 'planner')  bindPlannerActions();
  if (pageKey === 'grocery')  bindGroceryActions();
  if (pageKey === 'settings') bindSettingsActions();
}

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    navigate(link.dataset.page);
  });
});

// ── View modal ────────────────────────────────────────────
const viewOverlay = document.getElementById('view-overlay');
const viewClose   = document.getElementById('view-close');
const viewShare   = document.getElementById('view-share');
const viewTitle   = document.getElementById('view-title');
const viewBody    = document.getElementById('view-body');

// Ensure view modal DOM is completely separate from the edit form
viewOverlay.parentNode.appendChild(viewOverlay);

let currentViewIndex = null;

function openViewModal(index) {
  const r = recipes[index];
  currentViewIndex = index;

  viewTitle.textContent = r.name;

  const ingRows = r.ingredients.map(ing => {
    const qty  = ing.qty  ? `${ing.qty} `  : '';
    const unit = (ing.unit && ing.unit !== 'unit(s)') ? `${ing.unit} ` : '';
    return `<div class="view-ingredient-row">
      <span class="view-ing-qty">${ing.qty || '—'}</span>
      <span class="view-ing-unit">${ing.unit || ''}</span>
      <span class="view-ing-name">${ing.name}</span>
    </div>`;
  }).join('');

  const stepRows = r.steps.map((s, i) => {
    const text  = typeof s === 'object' ? s.text  : s;
    const image = typeof s === 'object' ? s.image : null;
    return `
    <div class="view-step-row">
      <span class="step-num">${i + 1}</span>
      <div class="view-step-content">
        <span>${text}</span>
        ${image ? `<img class="view-step-img" src="${image}" alt="Step ${i + 1}" />` : ''}
      </div>
    </div>`;
  }).join('');

  viewBody.innerHTML = `
    ${r.image ? `<img class="view-image" src="${r.image}" alt="${r.name}" />` : ''}
    <div class="view-section-label">Ingredients</div>
    <div class="view-ingredients">${ingRows}</div>
    <div class="view-section-label">Instructions</div>
    <div class="view-steps">${stepRows}</div>
  `;

  viewOverlay.classList.remove('hidden');
  animateModalIn(document.querySelector('.view-modal'));
}

function closeViewModal() {
  viewOverlay.classList.add('hidden');
}

viewClose.addEventListener('click', closeViewModal);
viewShare.addEventListener('click', () => {
  if (currentViewIndex !== null) downloadRecipeSVG(currentViewIndex);
});
viewOverlay.addEventListener('click', e => {
  if (e.target === viewOverlay) closeViewModal();
});

// clicking step images opens lightbox
viewBody.addEventListener('click', e => {
  if (e.target.classList.contains('view-step-img')) {
    lightboxImg.src = e.target.src;
    lightbox.classList.remove('hidden');
    animateModalIn(lightbox.querySelector('img'));
  }
});

// ── Cook mode ─────────────────────────────────────────────
const cookOverlay  = document.getElementById('cook-overlay');
const cookClose    = document.getElementById('cook-close');
const cookContent  = document.getElementById('cook-content');
const cookPrev     = document.getElementById('cook-prev');
const cookNext     = document.getElementById('cook-next');
const cookProgress = document.getElementById('cook-progress');

let cookRecipe       = null;
let cookStep         = 0;
let timerInterval    = null;
let timerRemaining   = 0;
let timerRunning     = false;

function playTimerDoneSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.35, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  } catch (_) {}
}

function clearTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  timerRunning = false;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function bindCookTimer(totalSeconds) {
  timerRemaining = totalSeconds;
  timerRunning   = false;

  const display   = document.getElementById('cook-timer-display');
  const startBtn  = document.getElementById('cook-timer-start');
  const resetBtn  = document.getElementById('cook-timer-reset');

  if (!display || !startBtn || !resetBtn) return;

  display.textContent = fmtTime(timerRemaining);

  startBtn.addEventListener('click', () => {
    if (timerRunning) {
      clearTimer();
      startBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>`;
    } else {
      if (timerRemaining <= 0) return;
      timerRunning = true;
      startBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
      timerInterval = setInterval(() => {
        timerRemaining--;
        display.textContent = fmtTime(timerRemaining);
        if (timerRemaining <= 0) {
          clearTimer();
          startBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>`;
          display.classList.add('cook-timer-done');
          playTimerDoneSound();
        }
      }, 1000);
    }
  });

  resetBtn.addEventListener('click', () => {
    clearTimer();
    timerRemaining = totalSeconds;
    display.textContent = fmtTime(timerRemaining);
    display.classList.remove('cook-timer-done');
    startBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>`;
  });
}

function renderCookScreen() {
  clearTimer();
  const steps = cookRecipe.steps;
  const total  = steps.length;

  if (cookStep === 0) {
    cookProgress.textContent = 'Ingredients';
    cookPrev.classList.add('hidden');
    cookNext.textContent = 'Start Cooking →';

    const rows = cookRecipe.ingredients.map(ing => {
      const qty  = ing.qty  ? `<span class="cook-qty">${ing.qty}</span>` : '';
      const unit = (ing.unit && ing.unit !== 'unit(s)') ? `<span class="cook-unit">${ing.unit}</span>` : '';
      return `<div class="cook-ing-row">${qty}${unit}<span class="cook-ing-name">${ing.name}</span></div>`;
    }).join('');

    cookContent.innerHTML = `
      <h2 class="cook-title">${cookRecipe.name}</h2>
      <h3 class="cook-section-label">Ingredients</h3>
      <div class="cook-ingredients">${rows}</div>
    `;
  } else if (cookStep <= total) {
    const s        = steps[cookStep - 1];
    const text     = typeof s === 'object' ? s.text    : s;
    const image    = typeof s === 'object' ? s.image   : null;
    const stepMin  = typeof s === 'object' ? (Number(s.timeMin) || 0) : 0;
    const stepSec  = typeof s === 'object' ? (Number(s.timeSec) || 0) : 0;
    const totalSec = stepMin * 60 + stepSec;

    cookProgress.textContent = `Step ${cookStep} of ${total}`;
    cookPrev.classList.remove('hidden');
    cookNext.textContent = cookStep === total ? 'Finish ✓' : 'Next →';

    cookContent.innerHTML = `
      <div class="cook-step-num">${cookStep}</div>
      ${image ? `<img class="cook-step-img" src="${image}" alt="Step ${cookStep}" />` : ''}
      <p class="cook-step-text">${text}</p>
      ${totalSec ? `
      <div class="cook-timer">
        <span id="cook-timer-display" class="cook-timer-display">${fmtTime(totalSec)}</span>
        <div class="cook-timer-btns">
          <button id="cook-timer-start" class="cook-timer-btn" aria-label="Start timer">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>
          </button>
          <button id="cook-timer-reset" class="cook-timer-btn cook-timer-btn--reset" aria-label="Reset timer">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg>
          </button>
        </div>
      </div>` : ''}
    `;

    if (totalSec) bindCookTimer(totalSec);
  } else {
    cookProgress.textContent = 'Done!';
    cookPrev.classList.remove('hidden');
    cookNext.classList.add('hidden');
    cookContent.innerHTML = `
      <div class="cook-done">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        <h2>Enjoy your meal!</h2>
        <p>${cookRecipe.name} is ready.</p>
      </div>
    `;
  }
}

function openCookMode(index) {
  cookRecipe = recipes[index];
  cookStep   = 0;
  cookOverlay.classList.remove('hidden');
  animateModalIn(document.querySelector('.cook-modal'));
  cookNext.classList.remove('hidden');
  cookPrev.classList.remove('hidden');
  renderCookScreen();
}

cookClose.addEventListener('click', () => { clearTimer(); cookOverlay.classList.add('hidden'); });
cookOverlay.addEventListener('click', e => { if (e.target === cookOverlay) cookOverlay.classList.add('hidden'); });

cookNext.addEventListener('click', () => {
  cookStep++;
  renderCookScreen();
});

cookPrev.addEventListener('click', () => {
  if (cookStep > 0) { cookStep--; renderCookScreen(); }
});

// ── Lightbox ──────────────────────────────────────────────
const lightbox      = document.getElementById('lightbox');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxImg   = document.getElementById('lightbox-img');

lightboxClose.addEventListener('click', () => lightbox.classList.add('hidden'));
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) lightbox.classList.add('hidden');
});

// ── Recipe card actions ───────────────────────────────────
function bindRecipeActions() {
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      recipes.splice(Number(btn.dataset.index), 1);
      saveRecipes();
      navigate('recipes');
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openModal(Number(btn.dataset.index));
    });
  });

  document.querySelectorAll('.svg-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      downloadRecipeSVG(Number(btn.dataset.index));
    });
  });

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openViewModal(Number(btn.dataset.index));
    });
  });

  document.querySelectorAll('.chef-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openCookMode(Number(btn.dataset.index));
    });
  });

  document.querySelectorAll('.cart-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const r = recipes[Number(btn.dataset.index)];
      if (!r) return;
      addToGrocery(r.ingredients);
      btn.style.background = '#2c6e49';
      setTimeout(() => btn.style.background = '', 800);
      navigate('grocery');
    });
  });
}

// ── Dynamic rows ──────────────────────────────────────────
const UNITS = ['unit(s)','tsp','tbsp','cup(s)','fl oz','mL','L','g','kg','oz','lb','pinch','scoop(s)','to taste'];

function makeIngredientRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'ingredient-row';
  row.innerHTML = `
    <input type="number" class="ing-qty" placeholder="Qty" min="0" step="any" value="${data.qty || ''}" />
    <select class="ing-unit">
      ${UNITS.map(u => `<option value="${u}" ${u === (data.unit || 'unit(s)') ? 'selected' : ''}>${u}</option>`).join('')}
    </select>
    <input type="text" class="ing-name" placeholder="Ingredient name" required value="${data.name || ''}" />
    <button type="button" class="remove-row-btn" aria-label="Remove">&times;</button>
  `;
  const nameInput = row.querySelector('.ing-name');
  nameInput.addEventListener('input', () => {
    const v = nameInput.value;
    if (v && v[0] !== v[0].toUpperCase()) {
      nameInput.value = v[0].toUpperCase() + v.slice(1);
    }
  });

  row.querySelector('.remove-row-btn').addEventListener('click', () => {
    if (document.querySelectorAll('.ingredient-row').length > 1) row.remove();
  });
  return row;
}

function makeStepRow(index, stepData = '') {
  const text     = typeof stepData === 'object' ? (stepData.text     || '') : stepData;
  const image    = typeof stepData === 'object' ? (stepData.image    || null) : null;
  const stepMin = typeof stepData === 'object' ? (stepData.timeMin || '') : '';
  const stepSec = typeof stepData === 'object' ? (stepData.timeSec || '') : '';

  const row = document.createElement('div');
  row.className = 'step-row';
  row.innerHTML = `
    <span class="step-num">${index}</span>
    <div class="step-content">
      <input type="text" class="step-text" placeholder="Describe this step…" required value="${text}" />
      <div class="step-img-row">
        <input type="file" class="step-img-input" accept="image/*" style="display:none" />
        <button type="button" class="step-img-btn" aria-label="Add step image">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          Add photo
        </button>
        <div class="step-img-preview ${image ? '' : 'hidden'}">
          <img class="step-img-thumb" src="${image || ''}" alt="Step image" />
          <button type="button" class="step-img-remove" aria-label="Remove image">&times;</button>
        </div>
      </div>
      <div class="step-time-row">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <input type="number" class="step-time-min" min="0" max="99" placeholder="mm" value="${stepMin}" />
        <span class="step-time-sep">:</span>
        <input type="number" class="step-time-sec" min="0" max="59" placeholder="ss" value="${stepSec}" />
      </div>
    </div>
    <div class="step-reorder">
      <button type="button" class="step-move-up" aria-label="Move step up">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
      </button>
      <button type="button" class="step-move-down" aria-label="Move step down">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
    </div>
    <button type="button" class="remove-row-btn" aria-label="Remove">&times;</button>
  `;

  const fileInput  = row.querySelector('.step-img-input');
  const imgBtn     = row.querySelector('.step-img-btn');
  const preview    = row.querySelector('.step-img-preview');
  const thumb      = row.querySelector('.step-img-thumb');
  const removeImg  = row.querySelector('.step-img-remove');
  const moveUpBtn   = row.querySelector('.step-move-up');
  const moveDownBtn = row.querySelector('.step-move-down');

  moveUpBtn.addEventListener('click', () => {
    const prev = row.previousElementSibling;
    if (prev) {
      row.parentElement.insertBefore(row, prev);
      reindexSteps();
    }
  });

  moveDownBtn.addEventListener('click', () => {
    const next = row.nextElementSibling;
    if (next) {
      row.parentElement.insertBefore(next, row);
      reindexSteps();
    }
  });

  imgBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      thumb.src = ev.target.result;
      preview.classList.remove('hidden');
      imgBtn.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  });

  removeImg.addEventListener('click', () => {
    thumb.src = '';
    fileInput.value = '';
    preview.classList.add('hidden');
    imgBtn.classList.remove('hidden');
  });

  row.querySelector('.remove-row-btn').addEventListener('click', () => {
    if (document.querySelectorAll('.step-row').length > 1) {
      row.remove();
      reindexSteps();
    }
  });

  return row;
}

function reindexSteps() {
  document.querySelectorAll('.step-row .step-num').forEach((el, i) => {
    el.textContent = i + 1;
  });
}

function initFormRows(recipe = null) {
  const ingList  = document.getElementById('ingredients-list');
  const stepList = document.getElementById('steps-list');
  ingList.innerHTML  = '';
  stepList.innerHTML = '';

  const ingredients = recipe ? recipe.ingredients : [{}];
  const steps       = recipe ? recipe.steps       : [''];

  ingredients.forEach(ing => ingList.appendChild(makeIngredientRow(ing)));
  steps.forEach((s, i) => {
    const row = makeStepRow(i + 1, s);
    // if step has a saved image, hide the add-photo button
    if (typeof s === 'object' && s.image) {
      row.querySelector('.step-img-btn').classList.add('hidden');
    }
    stepList.appendChild(row);
  });
}

// ── Custom tags ───────────────────────────────────────────
const tagOptions      = document.getElementById('tag-options');
const tagCustomLabel  = document.getElementById('tag-custom-check-label');
const tagCustomRow    = document.getElementById('tag-custom-row');
const tagCustomInput  = document.getElementById('tag-custom-input');
const tagCustomAddBtn = document.getElementById('tag-custom-add');

document.getElementById('tag-custom-check').addEventListener('change', function () {
  tagCustomRow.classList.toggle('hidden', !this.checked);
  if (this.checked) tagCustomInput.focus();
});

function addCustomTagPill(text) {
  const label = document.createElement('label');
  label.className = 'tag-chip tag-chip--custom';
  label.innerHTML = `
    <input type="checkbox" value="${text}" checked />
    ✏️ ${text}
    <span class="tag-remove" aria-label="Remove">&times;</span>
  `;
  label.querySelector('.tag-remove').addEventListener('click', e => {
    e.preventDefault();
    label.remove();
  });
  // insert before the Custom button
  tagOptions.insertBefore(label, tagCustomLabel);
}

function commitCustomTag() {
  const val = tagCustomInput.value.trim();
  if (!val) return;
  addCustomTagPill(val);
  tagCustomInput.value = '';
  tagCustomInput.focus();
}

tagCustomAddBtn.addEventListener('click', commitCustomTag);
tagCustomInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); commitCustomTag(); }
});

function clearCustomTags() {
  tagOptions.querySelectorAll('.tag-chip--custom').forEach(el => el.remove());
}

function resetTagState() {
  document.querySelectorAll('#tag-options input[type="checkbox"]').forEach(cb => cb.checked = false);
  clearCustomTags();
  tagCustomRow.classList.add('hidden');
  tagCustomInput.value = '';
}

document.getElementById('add-ingredient').addEventListener('click', () => {
  document.getElementById('ingredients-list').appendChild(makeIngredientRow());
});

document.getElementById('add-step').addEventListener('click', () => {
  const list = document.getElementById('steps-list');
  list.appendChild(makeStepRow(list.querySelectorAll('.step-row').length + 1));
});

// ── Modal ─────────────────────────────────────────────────
function openModal(index = null) {
  editingIndex = index;
  const recipe = index !== null ? recipes[index] : null;

  modalTitle.textContent = recipe ? 'Edit Recipe' : 'New Recipe';
  recipeForm.reset();
  initFormRows(recipe);

  resetTagState();

  if (recipe) {
    document.getElementById('r-name').value     = recipe.name;
    document.getElementById('r-desc').value     = recipe.desc     || '';
    document.getElementById('r-calories').value = recipe.calories || '';
    document.getElementById('r-cost').value     = recipe.cost     || '';

    const [prepV = '', prepU = 'min'] = (recipe.prep || '').split(' ');
    const [cookV = '', cookU = 'min'] = (recipe.cook || '').split(' ');
    document.getElementById('r-prep').value      = prepV;
    document.getElementById('r-prep-unit').value = prepU || 'min';
    document.getElementById('r-cook').value      = cookV;
    document.getElementById('r-cook-unit').value = cookU || 'min';

    const presetValues = ['Breakfast','Lunch','Dinner','Snack','Drink'];
    (recipe.tags || []).forEach(tag => {
      if (presetValues.includes(tag)) {
        const cb = document.querySelector(`#tag-options input[value="${tag}"]`);
        if (cb) cb.checked = true;
      } else {
        addCustomTagPill(tag);
      }
    });
    if (recipe.image) setImagePreview(recipe.image);
    else clearImagePreview();
  } else {
    clearImagePreview();
  }

  modalOverlay.classList.remove('hidden');
  animateModalIn(document.querySelector('.modal'));
  document.getElementById('r-name').focus();
}

function animateModalIn(el) {
  el.classList.remove('modal-enter');
  void el.offsetWidth; // force reflow so animation restarts
  el.classList.add('modal-enter');
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  editingIndex = null;
}

// ── Add Recipe Choice Modal ───────────────────────────────
const addChoiceOverlay = document.getElementById('add-choice-overlay');
const addChoiceClose   = document.getElementById('add-choice-close');
const importFileInput  = document.getElementById('import-file-input');

function openChoiceModal() {
  addChoiceOverlay.classList.remove('hidden');
  animateModalIn(document.querySelector('.add-choice-modal'));
}

function closeChoiceModal() {
  addChoiceOverlay.classList.add('hidden');
}

addBtn.addEventListener('click', openChoiceModal);
addChoiceClose.addEventListener('click', closeChoiceModal);
addChoiceOverlay.addEventListener('click', e => {
  if (e.target === addChoiceOverlay) closeChoiceModal();
});

document.getElementById('choice-manual').addEventListener('click', () => {
  closeChoiceModal();
  openModal();
});

document.getElementById('choice-import').addEventListener('click', () => {
  importFileInput.value = '';
  importFileInput.click();
});

importFileInput.addEventListener('change', () => {
  const file = importFileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const content = ev.target.result;
    const isSVG = /\.svg$/i.test(file.name) || /^\s*(<\?xml|<svg)/i.test(content);
    try {
      let list;
      if (isSVG) {
        list = [svgToRecipe(content)];
      } else {
        const data = JSON.parse(content);
        list = Array.isArray(data) ? data : [data];
      }
      list.forEach(r => {
        if (r && r.name) recipes.push(r);
      });
      saveRecipes();
      closeChoiceModal();
      navigate('recipes');
    } catch {
      alert(isSVG
        ? 'This SVG doesn\'t contain Recipe Vault data. Please choose a .svg file exported from Recipe Vault.'
        : 'Invalid file. Please choose a Recipe Vault .svg or .json export.');
    }
  };
  reader.readAsText(file);
});

modalClose.addEventListener('click', closeModal);
modalCancel.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

// ── Form submit ───────────────────────────────────────────
recipeForm.addEventListener('submit', e => {
  e.preventDefault();

  const name     = document.getElementById('r-name').value.trim();
  const desc     = document.getElementById('r-desc').value.trim();
  const calories = document.getElementById('r-calories').value.trim();
  const cost     = document.getElementById('r-cost').value.trim();
  const prepVal  = document.getElementById('r-prep').value.trim();
  const prepUnit = document.getElementById('r-prep-unit').value;
  const cookVal  = document.getElementById('r-cook').value.trim();
  const cookUnit = document.getElementById('r-cook-unit').value;
  const prep     = prepVal ? `${prepVal} ${prepUnit}` : '';
  const cook     = cookVal ? `${cookVal} ${cookUnit}` : '';

  const tags = [...document.querySelectorAll('#tag-options input[type="checkbox"]:checked')]
    .map(cb => cb.value.trim())
    .filter(v => v && v !== '__custom__');

  const ingredients = [...document.querySelectorAll('.ingredient-row')].map(row => ({
    qty:  row.querySelector('.ing-qty').value.trim(),
    unit: row.querySelector('.ing-unit').value,
    name: row.querySelector('.ing-name').value.trim(),
  })).filter(i => i.name);

  const steps = [...document.querySelectorAll('.step-row')].map(row => {
    const text     = row.querySelector('.step-text').value.trim();
    const thumb    = row.querySelector('.step-img-thumb');
    const image    = thumb && thumb.src && !thumb.src.endsWith(window.location.href) ? thumb.src : null;
    const timeMin = row.querySelector('.step-time-min').value.trim();
    const timeSec = row.querySelector('.step-time-sec').value.trim();
    return { text, image, timeMin, timeSec };
  }).filter(s => s.text);

  if (!ingredients.length || !steps.length) return;

  const image = pendingImage;

  if (editingIndex !== null) {
    recipes[editingIndex] = { name, desc, image, calories, cost, prep, cook, tags, ingredients, steps };
  } else {
    recipes.push({ name, desc, image, calories, cost, prep, cook, tags, ingredients, steps });
  }

  saveRecipes();
  closeModal();
  navigate('recipes');
});

// ── Init ──────────────────────────────────────────────────
applySettings();
navigate('recipes');
