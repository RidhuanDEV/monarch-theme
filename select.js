// Monarch Select: an unfolding HUD dropdown rendered in the Top Layer (never clipped by dialogs or overflow containers).
//
// One file, no dependencies. List choices as <option>s inside <monarch-select label="Class"><option value="shadow">Shadow Monarch</option></monarch-select>.
// Read/set el.value, el.open, call el.show() / el.close(). Fires change. Form-associated.
(() => {
function component(fx) {
const { esc, at, brackets, playSfx } = fx;
let count = 0;

class MonarchSelect extends fx.Base {
  static delegates = true;
  static formAssociated = true;
  static fromChildren = true;
  static observedAttributes = ['value', 'disabled', 'label', 'placeholder'];
  static css = `
    :host { width: var(--mc-select-width, 236px); max-width: 100%; }
    .trig { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 44px; padding: 8px 13px; border: var(--mc-bw) solid var(--mc-line); border-radius: var(--mc-r); background: var(--mc-card); color: var(--mc-ink); font-weight: 600; font-size: 14.5px; text-align: left; cursor: pointer; transition: border-color .15s, box-shadow .15s; }
    .trig:hover:not(:disabled) { border-color: var(--mc-edge); }
    .trig[aria-expanded="true"] { border-color: var(--mc-acc); box-shadow: 0 0 14px -4px var(--mc-glow); }
    .trig:disabled { opacity: .45; cursor: not-allowed; }
    .lbl { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .lbl.ph { color: var(--mc-dim); font-weight: 500; }
    .chev { flex: none; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; transition: transform .18s; }
    .trig[aria-expanded="true"] .chev { transform: rotate(180deg); color: var(--mc-acc); }
    .list { position: fixed; inset: auto; margin: 0; display: grid; gap: 3px; padding: 5px; border: var(--mc-bw) solid var(--mc-edge); border-radius: var(--mc-r); background: var(--mc-card); color: var(--mc-ink); box-shadow: var(--mc-sh); max-height: 240px; overflow-y: auto; z-index: 2147482500; }
    .list:not(.vis) { display: none; }
    .list.vis { animation: mc-uf .18s cubic-bezier(.22, 1, .36, 1) both; }
    .opt { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 38px; padding: 6px 10px; border: 1px solid transparent; border-radius: var(--mc-r); background: none; color: var(--mc-ink); font-size: 14px; font-weight: 500; text-align: left; cursor: pointer; }
    .opt:hover, .opt.act { background: color-mix(in srgb, var(--mc-acc) 16%, transparent); border-color: var(--mc-line); }
    .opt[aria-selected="true"] { font-weight: 700; color: var(--mc-acc); }
    .opt[aria-selected="true"]::after { content: "◆"; font-size: 10px; color: var(--mc-acc); }
    @keyframes mc-uf { from { clip-path: inset(0 0 100% 0); transform: translateY(-4px); } to { clip-path: inset(0 0 0 0); transform: none; } }`;

  get value() { return this.opts ? this.val : (this.getAttribute('value') || ''); }
  set value(v) { if (!this.opts) { this.setAttribute('value', v); return; } this.pickVal(String(v ?? ''), true); }
  get open() { return !!this.isOpen; }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', !!v); }
  attributeChangedCallback(name, _, v) {
    if (!this.trig) return;
    if (name === 'value') this.pickVal(v ?? '', true);
    else if (name === 'disabled') { this.trig.disabled = this.disabled; if (this.disabled) this.close(true); }
    else if (name === 'label') this.trig.setAttribute('aria-label', v || 'Select');
    else if (name === 'placeholder') this.syncLabel();
  }
  formResetCallback() { if (this.opts) this.pickVal(this.defVal, true); }
  formDisabledCallback(d) { if (this.trig) { this.trig.disabled = d || this.disabled; if (this.trig.disabled) this.close(true); } }

  render() {
    const id = 'mc-sel-' + ++count;
    const opts = [...this.querySelectorAll('option')].map((o, i) => ({ v: o.hasAttribute('value') ? o.value : o.textContent.trim() || String(i), t: o.textContent.trim(), sel: o.selected }));
    if (!opts.length) opts.push({ v: 'e', t: 'E-Rank', sel: true }, { v: 's', t: 'S-Rank', sel: false });
    this._initOpts = opts;
    return `<button class="trig" type="button" part="trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}" aria-label="${esc(this.getAttribute('label') || 'Select')}"${this.disabled ? ' disabled' : ''}><span class="lbl" part="value"></span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></button><div class="list" id="${id}" popover="manual" role="listbox" part="listbox" aria-label="${esc(this.getAttribute('label') || 'Options')}">${opts.map((o, i) =>
      `<button class="opt" type="button" role="option" part="option" data-i="${i}" data-v="${esc(o.v)}" aria-selected="false">${esc(o.t)}</button>`
    ).join('')}</div>`;
  }
  setup() {
    this.trig = this.$('.trig'); this.lbl = this.$('.lbl'); this.list = this.$('.list');
    this.opts = this._initOpts; this.btns = this.$$('.opt');
    this.isOpen = false; this.active = 0;
    const want = this.getAttribute('value');
    const firstSel = want !== null ? want : (this.opts.find((o) => o.sel)?.v ?? this.opts[0]?.v ?? '');
    this.defVal = firstSel; this.val = ''; this.pickVal(firstSel, true);
    this.trig.addEventListener('click', () => { if (!this.trig.disabled) this.isOpen ? this.close() : this.show(); });
    this.trig.addEventListener('keydown', (e) => this.onKey(e));
    this.btns.forEach((b, i) => { b.addEventListener('pointerenter', () => this.setActive(i)); b.addEventListener('click', () => this.choose(i)); });
    this._out = (e) => { if (this.isOpen && !e.composedPath().includes(this)) this.close(true); };
    this._place = () => { if (this.isOpen) this.place(); };
  }
  connectedCallback() { super.connectedCallback(); if (this._out) { document.addEventListener('pointerdown', this._out); addEventListener('resize', this._place); addEventListener('scroll', this._place, true); } }
  disconnectedCallback() { super.disconnectedCallback(); if (this._out) { document.removeEventListener('pointerdown', this._out); removeEventListener('resize', this._place); removeEventListener('scroll', this._place, true); } }

  place() {
    const r = this.trig.getBoundingClientRect(), w = Math.max(r.width, 120), below = innerHeight - r.bottom - 12, above = r.top - 12;
    const up = below < 160 && above > below, mh = Math.min(240, Math.max(110, up ? above : below));
    this.list.style.width = `${Math.min(w, innerWidth - 16)}px`;
    this.list.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
    this.list.style.maxHeight = `${mh}px`;
    if (up) { this.list.style.top = 'auto'; this.list.style.bottom = `${innerHeight - r.top + 6}px`; }
    else { this.list.style.bottom = 'auto'; this.list.style.top = `${r.bottom + 6}px`; }
  }
  show() {
    if (this.isOpen || this.disabled) return;
    this.isOpen = true; this.trig.setAttribute('aria-expanded', 'true');
    this.list.classList.add('vis');
    try { if ('showPopover' in this.list && !this.list.matches(':popover-open')) this.list.showPopover(); } catch {}
    this.place();
    const curIdx = Math.max(0, this.opts.findIndex((o) => o.v === this.val));
    this.setActive(curIdx); playSfx('tick');
  }
  close(quiet) {
    if (!this.isOpen) return;
    this.isOpen = false; this.trig.setAttribute('aria-expanded', 'false');
    this.list.classList.remove('vis');
    try { if ('hidePopover' in this.list && this.list.matches(':popover-open')) this.list.hidePopover(); } catch {}
    if (!quiet) playSfx('tick');
  }
  setActive(i) {
    this.active = ((i % this.btns.length) + this.btns.length) % this.btns.length;
    this.btns.forEach((b, k) => b.classList.toggle('act', k === this.active));
  }
  choose(i) {
    const o = this.opts[i]; if (!o) return;
    this.pickVal(o.v, false); this.close(true); this.trig.focus();
  }
  pickVal(v, quiet) {
    this.val = v; this.syncLabel(); this.internals.setFormValue(this.val || null);
    if (!quiet) {
      const c = at(this.trig); brackets(c.x, c.y, c.w, c.h, { arm: 7, gap: 6, life: 0.3 }); playSfx('lock');
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  syncLabel() {
    const cur = this.opts.find((o) => o.v === this.val);
    this.lbl.textContent = cur ? cur.t : (this.getAttribute('placeholder') || 'Select...');
    this.lbl.classList.toggle('ph', !cur);
    this.btns.forEach((b, i) => b.setAttribute('aria-selected', String(this.opts[i].v === this.val)));
  }
  onKey(e) {
    if (e.key === 'Escape' && this.isOpen) { e.preventDefault(); e.stopPropagation(); this.close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (!this.isOpen) this.show(); else this.setActive(this.active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!this.isOpen) this.show(); else this.setActive(this.active - 1); }
    else if (e.key === 'Home' && this.isOpen) { e.preventDefault(); this.setActive(0); }
    else if (e.key === 'End' && this.isOpen) { e.preventDefault(); this.setActive(this.btns.length - 1); }
    else if ((e.key === 'Enter' || e.key === ' ') && this.isOpen) { e.preventDefault(); this.choose(this.active); }
  }
}
fx.define('monarch-select', MonarchSelect);
}

// >>> monarch core (copied from core.js by tools/build.mjs: edit core.js, not this block)
// Monarch Theme VFX core: HUD springs, telemetry canvas layer, corner lock-ons, sparks and Base element.
// Each component file carries a copy of this between its core markers, so any one file works on its own. The first one loaded
// sets window.MonarchFX and the others use it. Edit this file, then run `node tools/build.mjs` to stamp it into the components.
(() => {
'use strict';
if (window.MonarchFX) return;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const out = (t) => 1 - (1 - t) ** 3, inn = (t) => t * t * t;

// Stiff magnetic spring for crisp HUD precision without cartoon wobble.
class Spring {
  constructor(x = 0, k = 480, d = 34) { this.x = x; this.v = 0; this.to = x; this.k = k; this.d = d; }
  step(dt) { if (!(dt > 0)) return this.x; for (let n = Math.ceil(dt / 0.008), h = dt / n; n--;) { this.v += (-this.k * (this.x - this.to) - this.d * this.v) * h; this.x += this.v * h; } return this.x; }
}

// Palette for canvas VFX and default :root tokens (--mc-*).
const P = { bg: '#040810', surface: '#071020', frame: '#5c8cbb', edge: '#bfe8ff', accent: '#5fd0ff', ok: '#4dffa6', warn: '#ffd166', danger: '#ff5c7c', ink: '#e6f7ff', glow: '#5fd0ff' };
const DARK_VARS = '--mc-bg:#040810;--mc-card:#071020;--mc-surface:#0b182c;--mc-ink:#e6f7ff;--mc-dim:#a9c4dd;--mc-line:#5c8cbb;--mc-edge:#bfe8ff;--mc-acc:#5fd0ff;--mc-acc-ink:#04101e;--mc-ok:#4dffa6;--mc-warn:#ffd166;--mc-danger:#ff5c7c;--mc-track:#152740;--mc-r:2px;--mc-bw:1.5px;--mc-glow:rgba(95,208,255,.55);--mc-glow-soft:rgba(95,208,255,.22);--mc-hatch:rgba(140,210,255,.045);--mc-sh:0 0 24px -10px var(--mc-glow),inset 0 0 28px -18px var(--mc-glow-soft);--mc-font:"Jost Variable","Jost","Inter",-apple-system,"Segoe UI",system-ui,sans-serif;--mc-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;';
const LIGHT_VARS = '--mc-bg:#f3f7fc;--mc-card:#ffffff;--mc-surface:#eef5fc;--mc-ink:#06263f;--mc-dim:#3d5c78;--mc-line:#3b729c;--mc-edge:#0a5a86;--mc-acc:#087ec2;--mc-acc-ink:#ffffff;--mc-ok:#0b6b3f;--mc-warn:#9a5b00;--mc-danger:#c01e3a;--mc-track:#c7d8e8;--mc-glow:transparent;--mc-glow-soft:transparent;--mc-hatch:rgba(10,90,134,.045);--mc-sh:0 2px 10px -4px rgba(6,38,63,.12);';
// :where() keeps zero specificity so host stylesheets override effortlessly.
const pageCss = `:where(:root){${DARK_VARS}}:where(:root[data-theme="light"],:root[data-mc-theme="light"]){${LIGHT_VARS}}
canvas.monarch-fx{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: pageCss }));

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let calm = reduce.matches; reduce.addEventListener?.('change', (e) => { calm = e.matches; });

let g = null, dpr = 1;
const front = { c: null, g: null, live: [], dirty: false }, layers = [front];
function ensureFront() {
  if (front.c || !document.body) return;
  front.c = Object.assign(document.createElement('canvas'), { className: 'monarch-fx' }); front.c.setAttribute('aria-hidden', 'true');
  document.body.append(front.c); front.g = front.c.getContext('2d'); size();
}
function size() { dpr = Math.min(2, devicePixelRatio || 1); if (front.c) { front.c.width = innerWidth * dpr; front.c.height = innerHeight * dpr; } }
addEventListener('resize', size);
function backLayer(canvas) { const L = { c: canvas, g: canvas.getContext('2d'), live: [], dirty: false }; layers.push(L); return L; }
const add = (life, draw, L) => { const p = { t: 0, life, draw }; if (!calm || life === Infinity) { L = L || front; if (L === front) ensureFront(); L.live.push(p); start(); } return p; };
const persist = (draw, layer) => add(Infinity, draw, layer);
function syncPaletteFromRoot() {
  if (!document.documentElement) return;
  const cs = getComputedStyle(document.documentElement);
  const pick = (v, fb) => { const s = cs.getPropertyValue(v).trim(); return s || fb; };
  P.bg = pick('--mc-bg', P.bg); P.surface = pick('--mc-card', P.surface); P.frame = pick('--mc-line', P.frame);
  P.edge = pick('--mc-edge', P.edge); P.accent = pick('--mc-acc', P.accent); P.ok = pick('--mc-ok', P.ok);
  P.ink = pick('--mc-ink', P.ink); P.glow = pick('--mc-glow', P.glow);
}
function tick(dt) {
  for (const L of layers) {
    if (!L.c || (!L.live.length && !L.dirty)) continue;
    let ox = scrollX, oy = scrollY;
    if (L !== front) {
      if (!L.c.isConnected) { L.live = []; L.dirty = false; continue; }
      const r = L.c.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (L.c.width !== w) L.c.width = w; if (L.c.height !== h) L.c.height = h; ox += r.left; oy += r.top;
    }
    g = L.g; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, L.c.width / dpr, L.c.height / dpr);
    g.translate(-ox, -oy); g.lineJoin = 'miter'; g.lineCap = 'square';
    L.live = L.live.filter((p) => !p.dead && (p.t += dt) < p.life);
    if (!calm) for (const p of L.live) { g.save(); p.draw(p.t / p.life, p.t, dt); g.restore(); }
    L.dirty = !calm && L.live.length > 0;
  }
}

// Clock loop (shared with advance() so headless stepped inspection works deterministically).
let now = 0, last = 0, running = false;
const frames = new Set(), timers = [];
const later = (ms, f) => { timers.push({ at: now + ms / 1000, f }); start(); };
function advance(dt) {
  now += dt;
  const due = timers.filter((q) => q.at <= now).sort((a, b) => a.at - b.at);
  if (due.length) for (const q of due) timers.splice(timers.indexOf(q), 1);
  for (const q of due) q.f();
  for (const f of frames) f(dt);
  tick(dt);
}
function loop(ms) {
  if (!running) return;
  const dt = clamp((ms - last) / 1000, 0, 0.034); last = ms;
  if (!api.paused) advance(dt * clamp(api.speed ?? 1, 0.05, 4));
  if (!frames.size && !timers.length && layers.every((L) => !L.live.length && !L.dirty)) { running = false; return; }
  requestAnimationFrame(loop);
}
function start() { if (running) return; syncPaletteFromRoot(); running = true; last = performance.now(); requestAnimationFrame(loop); }

// ───────── Monarch HUD effects ─────────
// Diamond or circular telemetry ring that expands and thins out cleanly.
function ring(x, y, { r = 46, square = true, life = 0.55, w = 2.2, col, layer } = {}) {
  add(life, (k) => {
    const rad = r * (0.25 + out(k) * 0.85), alpha = 1 - inn(k);
    g.globalAlpha = alpha; g.strokeStyle = col || P.accent; g.lineWidth = Math.max(0.4, w * (1 - k * 0.7));
    if (P.glow !== 'transparent') { g.shadowColor = col || P.accent; g.shadowBlur = 10; }
    g.beginPath();
    if (square) { g.moveTo(x, y - rad); g.lineTo(x + rad, y); g.lineTo(x, y + rad); g.lineTo(x - rad, y); g.closePath(); }
    else g.arc(x, y, rad, 0, TAU);
    g.stroke();
  }, layer);
}

// Square data sparks rising and burning out.
function sparks(x, y, { n = 14, spread = 44, speed = 85, size = 3.2, life = 0.72, col, layer } = {}) {
  const parts = Array.from({ length: n }, () => ({
    px: x + rnd(-spread * 0.5, spread * 0.5), py: y + rnd(-spread * 0.25, spread * 0.25),
    vx: rnd(-35, 35), vy: -speed * rnd(0.55, 1.25), s: size * rnd(0.7, 1.35),
  }));
  add(life, (k, _, dt) => {
    g.fillStyle = col || P.edge;
    if (P.glow !== 'transparent') { g.shadowColor = col || P.accent; g.shadowBlur = 9; }
    for (const q of parts) {
      q.px += q.vx * dt; q.py += q.vy * dt; q.vy *= 0.96;
      const s = q.s * (1 - k * 0.85); if (s <= 0.25) continue;
      g.globalAlpha = 1 - k * 0.75; g.fillRect(q.px - s / 2, q.py - s / 2, s, s);
    }
  }, layer);
}

// Corner HUD lock-on brackets snapping inward around an element box.
function brackets(x, y, w, h, { arm = 11, gap = 14, life = 0.42, col, layer } = {}) {
  add(life, (k) => {
    const pad = gap * (1 - out(k)), hw = w / 2 + pad, hh = h / 2 + pad;
    g.globalAlpha = 1 - inn(clamp((k - 0.55) / 0.45));
    g.strokeStyle = col || P.edge; g.lineWidth = 2;
    if (P.glow !== 'transparent') { g.shadowColor = col || P.accent; g.shadowBlur = 8; }
    g.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = x + sx * hw, cy = y + sy * hh;
      g.moveTo(cx - sx * arm, cy); g.lineTo(cx, cy); g.lineTo(cx, cy - sy * arm);
    }
    g.stroke();
  }, layer);
}

// Crisp horizontal scan beam sweeping top-to-bottom across an element bounds.
function scan(x, y, w, h, { life = 0.36, col, dir = 1, layer } = {}) {
  add(life, (k) => {
    const u = out(k), py = dir >= 0 ? lerp(y - h / 2, y + h / 2, u) : lerp(y + h / 2, y - h / 2, u);
    g.globalAlpha = Math.sin(k * Math.PI);
    g.strokeStyle = col || P.accent; g.lineWidth = 2;
    if (P.glow !== 'transparent') { g.shadowColor = col || P.accent; g.shadowBlur = 10; }
    g.beginPath(); g.moveTo(x - w / 2, py); g.lineTo(x + w / 2, py); g.stroke();
  }, layer);
}

// Geometric telemetry shards scattering out on completion or level-up.
function shards(x, y, { n = 8, speed = 150, size = 4.5, life = 0.58, dir = -Math.PI / 2, arc = TAU, col, layer } = {}) {
  for (let i = 0; i < n; i++) {
    const a = dir + rnd(-arc / 2, arc / 2), v = speed * rnd(0.5, 1.15), s = size * rnd(0.65, 1.3), spin = rnd(-6, 6);
    add(life * rnd(0.75, 1.05), (k, t) => {
      const px = x + Math.cos(a) * v * t * (1 - k * 0.25), py = y + Math.sin(a) * v * t * (1 - k * 0.25) + 120 * t * t;
      const sc = s * (1 - inn(clamp((k - 0.5) / 0.5))); if (sc < 0.3) return;
      g.globalAlpha = 1 - inn(clamp((k - 0.55) / 0.45));
      g.translate(px, py); g.rotate(spin * t + a);
      g.fillStyle = col || P.accent; g.strokeStyle = P.edge; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, -sc); g.lineTo(sc * 0.8, 0); g.lineTo(0, sc); g.lineTo(-sc * 0.8, 0); g.closePath();
      g.fill(); g.stroke();
    }, layer);
  }
}

// Accent telemetry ticks pointing outward cleanly.
function ticks(x, y, { n = 4, r = 14, len = 10, dir = -Math.PI / 2, life = 0.35, fan = 0.45, col, layer } = {}) {
  add(life, (k) => {
    const a = out(clamp(k / 0.5)), b = inn(clamp((k - 0.4) / 0.6));
    g.globalAlpha = 1 - k * 0.8; g.strokeStyle = col || P.accent; g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const an = dir + (i - (n - 1) / 2) * fan, r0 = r + len * b * 1.2, r1 = r + len * a * 1.2;
      if (r1 - r0 < 0.8) continue;
      g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); g.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1);
    }
    g.stroke();
  }, layer);
}

// Floating boxed HUD notice tag: e.g. "[LOCKED]", "[CONFIRMED]", "[+XP]".
function notice(label, x, y, { life = 0.85, col, layer } = {}) {
  const txt = `[${String(label || '').toUpperCase()}]`;
  add(life, (k) => {
    const enter = out(clamp(k / 0.18)), exit = 1 - inn(clamp((k - 0.72) / 0.28)), py = y - k * 14;
    g.globalAlpha = exit;
    g.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    const tw = g.measureText(txt).width, pw = tw + 16, ph = 22;
    g.translate(x, py); g.scale(0.85 + 0.15 * enter, 0.85 + 0.15 * enter);
    g.fillStyle = P.surface; g.strokeStyle = col || P.edge; g.lineWidth = 1.4;
    if (P.glow !== 'transparent') { g.shadowColor = col || P.accent; g.shadowBlur = 10; }
    g.fillRect(-pw / 2, -ph / 2, pw, ph); g.strokeRect(-pw / 2, -ph / 2, pw, ph);
    g.shadowBlur = 0; g.fillStyle = col || P.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, 0, 0.5);
  }, layer);
}

function setPalette(next) { if (!next) return; Object.assign(P, next); }

// Opt-in synthesized Web Audio HUD cues (zero external files; off by default).
let ac = null;
function playSfx(name) {
  if (!api.sound || calm) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ac) ac = new AC();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, outNode = ac.destination;
    const tone = (type, f0, f1, dur, vol, delay = 0) => {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t + delay); o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + delay + dur);
      gn.gain.setValueAtTime(vol, t + delay); gn.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
      o.connect(gn); gn.connect(outNode); o.start(t + delay); o.stop(t + delay + dur);
    };
    if (name === 'tick') { tone('triangle', 1480, 920, 0.04, 0.08); }
    else if (name === 'lock') { tone('sine', 660, 990, 0.07, 0.1); tone('triangle', 1320, 1480, 0.05, 0.06, 0.04); }
    else if (name === 'scan') { tone('sine', 420, 1180, 0.14, 0.08); }
    else if (name === 'complete') { tone('sine', 523.25, 659.25, 0.1, 0.12); tone('sine', 783.99, 1046.5, 0.16, 0.1, 0.07); }
    else if (name === 'levelup') { tone('triangle', 440, 880, 0.16, 0.12); tone('sine', 880, 1320, 0.24, 0.11, 0.09); }
    else if (name === 'error') { tone('sawtooth', 210, 130, 0.14, 0.09); tone('sawtooth', 180, 110, 0.16, 0.09, 0.08); }
  } catch {}
}

// Helpers for components.
const at = (el, fx = 0.5, fy = 0.5) => { const b = el.getBoundingClientRect(); return { x: b.left + scrollX + b.width * fx, y: b.top + scrollY + b.height * fy, w: b.width, h: b.height }; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function pressy(el, { low = 0.96, k = 580, d = 32 } = {}) {
  const s = new Spring(1, k, d);
  el.addEventListener('pointerdown', () => { if (!el.disabled) s.to = low; });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(e, () => { s.to = 1; });
  return { s, step(dt) { const v = s.step(dt); el.style.transform = Math.abs(v - 1) < 0.001 && Math.abs(s.v) < 0.01 ? '' : `scale(${v.toFixed(4)})`; } };
}
function nextFramePos(el, cb) {
  requestAnimationFrame(() => cb(at(el)));
}

const BASE_CSS = `:host{display:inline-block;position:relative;isolation:isolate;vertical-align:middle;color:var(--mc-ink);font:500 14.5px/1.45 "Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
:host([hidden]){display:none}*{box-sizing:border-box}button,input,textarea{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:2px solid var(--mc-acc);outline-offset:2px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
canvas.back{position:absolute;left:-140px;top:-140px;width:calc(100% + 280px);height:calc(100% + 280px);pointer-events:none;z-index:-1}`;

class Base extends HTMLElement {
  constructor() { super(); this.root = this.attachShadow({ mode: 'open', delegatesFocus: !!this.constructor.delegates }); if (this.constructor.formAssociated) this.internals = this.attachInternals(); }
  connectedCallback() {
    if (!this.ready && this.constructor.fromChildren && document.readyState === 'loading') {
      if (!this.waiting) { this.waiting = true; document.addEventListener('DOMContentLoaded', () => { this.waiting = false; if (this.isConnected) this.connectedCallback(); }, { once: true }); }
      return;
    }
    if (!this.ready) { this.ready = true; this.root.innerHTML = `<style>${BASE_CSS}${this.constructor.css || ''}</style>${this.render()}`; this.setup(); }
    this.tickFn ||= (dt) => this.frame(dt); frames.add(this.tickFn); start();
  }
  disconnectedCallback() { frames.delete(this.tickFn); }
  $(s) { return this.root.querySelector(s); }
  $$(s) { return [...this.root.querySelectorAll(s)]; }
  render() { return ''; } setup() {} frame() {}
  backLayer() { const c = document.createElement('canvas'); c.className = 'back'; c.setAttribute('aria-hidden', 'true'); this.root.prepend(c); return backLayer(c); }
  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail })); }
}
const define = (tag, cls) => { if (!customElements.get(tag)) customElements.define(tag, cls); };

const api = window.MonarchFX = {
  version: 1, paused: false, speed: 1, sound: false,
  get P() { return P; }, get calm() { return calm; }, get now() { return now; },
  TAU, clamp, lerp, rnd, Spring, setPalette, playSfx,
  advance, later, persist,
  ring, sparks, brackets, scan, shards, ticks, notice,
  at, esc, pressy, nextFramePos, Base, define,
};
})();
// <<< monarch core
component(window.MonarchFX);
})();
