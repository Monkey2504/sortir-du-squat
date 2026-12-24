/* La galaxie des associations — Sortir du squat.
   Canvas 2D, sans dépendance. Chaque organisation est une étoile ; les bras,
   le bulbe et les étoiles de fond sont générés une fois puis tournent.
   Monté par app.js sur <div data-sds="galaxie">. */
(function () {
'use strict';

const TX = {
  FR: { pause: 'Mettre la galaxie en pause', play: 'Relancer la galaxie', liste: 'Voir la liste des associations', aide: 'Glissez pour faire tourner · touchez une étoile', img: 'Galaxie animée des associations. La liste complète se trouve juste en dessous.', sur: 'sur' },
  NL: { pause: 'Het sterrenstelsel pauzeren', play: 'Het sterrenstelsel hervatten', liste: 'De lijst van verenigingen bekijken', aide: 'Sleep om te draaien · tik op een ster', img: 'Geanimeerd sterrenstelsel van verenigingen. De volledige lijst staat net eronder.', sur: 'van' },
  DE: { pause: 'Galaxie anhalten', play: 'Galaxie fortsetzen', liste: 'Liste der Vereine anzeigen', aide: 'Ziehen zum Drehen · Stern antippen', img: 'Animierte Galaxie der Vereine. Die vollständige Liste steht direkt darunter.', sur: 'von' },
  EN: { pause: 'Pause the galaxy', play: 'Resume the galaxy', liste: 'See the list of organisations', aide: 'Drag to spin · tap a star', img: 'Animated galaxy of organisations. The full list is just below.', sur: 'of' }
};
const LV = ['Adhésion', 'Mobilisation', 'Intérêt', 'Ont dit non'];
const LK = ['k52', 'k36', 'k56', 'k39'];
const COL = { 'Adhésion': '#7C93FF', 'Mobilisation': '#FFD43B', 'Intérêt': '#E3E8FA', 'Ont dit non': '#8A93B0' };
const PUCE = { 'Adhésion': '#1F3FD6', 'Mobilisation': '#E0AE00', 'Intérêt': '#8A9099', 'Ont dit non': '#8A9099' };
const TAU = Math.PI * 2;
const PITCH = Math.tan(19 * Math.PI / 180);   // ouverture des bras
const R0 = 0.1, RL = 1.14;                     // début des bras ; rayon couvert par un calque
const PERIODE = 260;                           // secondes pour un tour du motif

const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const gauss = (r) => (r() + r() + r() + r() - 2) / 1.16;
const bras = (r, k, n) => Math.log(r / R0) / PITCH + k * TAU / n;
const el = (tag, css, attrs) => { const n = document.createElement(tag); if (css) n.style.cssText = css; for (const k in attrs || {}) n.setAttribute(k, attrs[k]); return n; };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* ---------- calques pré-rendus (dans le plan du disque) ---------- */
function calqueBras(px, n, r) {
  const c = toile(px, px), g = c.getContext('2d'), u = px / 2 / RL, o = px / 2;
  g.globalCompositeOperation = 'lighter';
  // nébuleuse : nappes douces le long des bras
  for (let i = 0; i < 460; i++) {
    const k = r() < 0.72 ? (r() < 0.5 ? 0 : 2) : (r() < 0.5 ? 1 : 3);
    const rr = 0.13 + 0.92 * Math.pow(r(), 0.8), th = bras(rr, k, 4) + gauss(r) * 0.1;
    const x = o + Math.cos(th) * rr * u, y = o + Math.sin(th) * rr * u, rad = (0.05 + 0.1 * r()) * u;
    const a = (k % 2 ? 0.035 : 0.1) * (1.2 - rr * 0.55);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const chaud = rr < 0.3, rose = !chaud && r() < 0.12;
    gr.addColorStop(0, chaud ? `rgba(255,214,120,${a})` : rose ? `rgba(190,130,255,${a})` : `rgba(86,118,255,${a})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  }
  // lueur du cœur
  let gr = g.createRadialGradient(o, o, 0, o, o, 0.34 * u);
  gr.addColorStop(0, 'rgba(255,240,190,.95)'); gr.addColorStop(0.18, 'rgba(255,220,120,.5)'); gr.addColorStop(0.5, 'rgba(255,200,90,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(o, o, 0.34 * u, 0, TAU); g.fill();
  // étoiles des bras et du bulbe
  const point = (x, y, s, col, a) => { g.globalAlpha = a; g.fillStyle = col; if (s < 1.3) g.fillRect(x - s / 2, y - s / 2, s, s); else { g.beginPath(); g.arc(x, y, s / 2, 0, TAU); g.fill(); } };
  const BLEU = ['#CFE0FF', '#8FB0FF', '#AFC6FF', '#FFFFFF', '#DCE6FF'], CHAUD = ['#FFF3C4', '#FFE38A', '#FFD98A', '#FFFFFF'];
  for (let i = 0; i < n; i++) {
    let rr, th, col;
    if (i < n * 0.24) { rr = 0.2 * Math.pow(r(), 1.6); th = r() * TAU; col = CHAUD[(r() * CHAUD.length) | 0]; }
    else {
      const k = r() < 0.72 ? (r() < 0.5 ? 0 : 2) : (r() < 0.5 ? 1 : 3);
      rr = 0.11 + 0.97 * Math.pow(r(), 0.85);
      const d = Math.pow(r(), 2.2) * 0.11 * (r() < 0.5 ? -1 : 1);
      th = bras(rr, k, 4) + gauss(r) * (0.07 + 0.1 * (1 - rr)); rr += d;
      col = rr < 0.28 ? CHAUD[(r() * CHAUD.length) | 0] : BLEU[(r() * BLEU.length) | 0];
    }
    point(o + Math.cos(th) * rr * u, o + Math.sin(th) * rr * u, 0.7 + 1.5 * Math.pow(r(), 3), col, 0.35 + 0.55 * r());
  }
  g.globalAlpha = 1;
  return c;
}
function calqueDiffus(px, n, r, r1, r2) {
  const c = toile(px, px), g = c.getContext('2d'), u = px / 2 / RL, o = px / 2;
  for (let i = 0; i < n; i++) {
    const rr = Math.sqrt(r1 * r1 + (r2 * r2 - r1 * r1) * r()), th = r() * TAU, s = 0.6 + 1.2 * Math.pow(r(), 3);
    g.globalAlpha = 0.25 + 0.5 * r(); g.fillStyle = rr < 0.3 ? '#FFE9A8' : (r() < 0.3 ? '#FFFFFF' : '#C6D5FF');
    g.fillRect(o + Math.cos(th) * rr * u - s / 2, o + Math.sin(th) * rr * u - s / 2, s, s);
  }
  return c;
}
function halo(col) {
  const c = toile(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, col); gr.addColorStop(0.25, col + '88'); gr.addColorStop(0.6, col + '22'); gr.addColorStop(1, col + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}

function etoile(col) {
  const c = toile(96, 96), g = c.getContext('2d'), o = 48, r = 48 / 4.2, gr = g.createRadialGradient(o, o, 0, o, o, o);
  gr.addColorStop(0, col); gr.addColorStop(0.25, col + '77'); gr.addColorStop(0.6, col + '1E'); gr.addColorStop(1, col + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
  g.fillStyle = col; g.beginPath(); g.arc(o, o, r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(o, o, r * 0.42, 0, TAU); g.fill(); return c;
}
function anneauGris(col) {
  const c = toile(40, 40), g = c.getContext('2d'); g.strokeStyle = col; g.lineWidth = 4.5; g.beginPath(); g.arc(20, 20, 16, 0, TAU); g.stroke(); return c;
}

/* ---------- placement des organisations : mêlées partout, le long des bras ---------- */
function placer(noms, gros) {
  const P = noms.map((n, i) => {
    const r = rng(hash(n) ^ (i * 2654435761));
    const rr = 0.16 + 0.88 * Math.pow(r(), 0.7), th = bras(rr, r() < 0.74 ? (r() < 0.5 ? 0 : 2) : (r() < 0.5 ? 1 : 3), 4) + gauss(r) * 0.17;
    return { x: Math.cos(th) * rr, y: Math.sin(th) * rr, z: gauss(r) * 0.5, p: r() * TAU, w: 0.6 + r() * 1.6, b: 20 + r() * 40 };
  });
  const D = 0.08;
  for (let it = 0; it < 40; it++) for (let i = 0; i < P.length; i++) {
    const a = P[i];
    for (let j = i + 1; j < P.length; j++) {
      const b = P[j]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      const D2 = gros[i] || gros[j] ? D * 1.9 : D;
      if (d < D2) { if (d < 1e-4) { dx = 0.01; dy = 0; d = 0.01; } const m = (D2 - d) / d * 0.5; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; }
    }
    const d = Math.hypot(a.x, a.y);
    if (d > 1.07) { a.x *= 1.07 / d; a.y *= 1.07 / d; } else if (d < 0.13) { const m = 0.13 / (d || 0.01); a.x *= m; a.y *= m; }
  }
  for (const p of P) { p.r = Math.hypot(p.x, p.y); p.t = Math.atan2(p.y, p.x); }
  return P;
}

/* ---------- instance ---------- */
function creer(box) {
  const mobile = box.dataset.mode === 'mobile', W = +box.dataset.w, H = +box.dataset.h;
  const AW = +box.dataset.aw, TW = +box.dataset.tw, TH = +box.dataset.th;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SQ = mobile ? 0.62 : 0.5, AX = (mobile ? -58 : -12) * Math.PI / 180;
  const cA = Math.cos(AX), sA = Math.sin(AX);
  const Rd = mobile ? Math.min((W - 14) / 2 / Math.hypot(cA, SQ * sA), (H - 60) / 2 / Math.hypot(sA, SQ * cA)) / 1.17 : Math.min(0.43 * W, 0.45 * H / SQ);
  const CX = W / 2, CY = H / 2 - (mobile ? 6 : 4);

  const wrap = el('div', 'position:relative;width:100%');
  const stage = el('div', `position:relative;width:100%;height:${H}px;overflow:hidden;background:radial-gradient(ellipse at 50% 52%,#16205C 0%,#0B1030 38%,#05070F 100%);touch-action:pan-y;user-select:none;-webkit-user-select:none`);
  const cv = el('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:pan-y', { role: 'img' });
  const aide = el('div', `position:absolute;left:${mobile ? 14 : 28}px;bottom:${mobile ? 16 : 26}px;right:${mobile ? 14 : 76}px;font:500 ${mobile ? 12 : 13}px/1.35 'Public Sans',system-ui,sans-serif;color:rgba(255,255,255,.74);pointer-events:none`, { role: 'status', 'aria-live': 'polite' });
  const bp = el('button', `position:absolute;right:${mobile ? 12 : 24}px;${mobile ? 'top:12px' : 'bottom:20px'};width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(11,16,48,.72);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0`, { type: 'button' });
  const fiche = el('div', mobile ? 'position:absolute;left:12px;right:12px;bottom:12px;display:none' : 'position:absolute;left:28px;bottom:28px;width:330px;display:none');
  const liste = el('details', `max-width:${mobile ? 358 : 980}px;margin:0 auto;box-sizing:border-box;padding:${mobile ? '4px 0 0' : '8px 24px 0'};font-family:'Public Sans',system-ui,sans-serif;color:#14161A;text-align:left`);
  const sum = el('summary', 'min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:4px');
  const corps = el('div', 'padding:6px 0 10px');
  liste.append(sum, corps); stage.append(cv, aide, fiche, bp); wrap.append(stage, liste); box.replaceChildren(wrap);

  const g = cv.getContext('2d');
  const I = { v: null, lang: 'FR', items: [], sel: -1, survol: -1, A: 0, vit: reduit ? 0 : 1, pause: reduit, zoom: 1, fx: CX, fy: CY, px: 0, py: 0, tpx: 0, tpy: 0, fond: 1, sale: 60, drag: null, inertie: 0, t: 0, filtre: false, cles: {}, filant: null, prochain: 6, trop: 0 };
  let res = 1, ciel = null, scint = [], calques = null, halos = {}, spr = {}, bulbe = null, atlas = null, vu = false, raf = 0, dernier = 0, lent = 0, nImg = 0;

  const logo = new Image(); logo.onload = () => { atlas = logo; I.sale = 30; }; logo.src = box.dataset.atlas;

  function dimensionner() {
    const z = cv.getBoundingClientRect().width / W || 1;
    res = Math.min(Math.max(1, (window.devicePixelRatio || 1) * z), I.resMax || 2);
    cv.width = Math.round(W * res); cv.height = Math.round(H * res);
    const r = rng(77), n = mobile ? 170 : 320;
    ciel = toile(W * res, H * res); const c = ciel.getContext('2d');
    for (let i = 0; i < n; i++) { const s = (0.6 + 1.1 * Math.pow(r(), 3)) * res; c.globalAlpha = 0.2 + 0.5 * r(); c.fillStyle = r() < 0.2 ? '#FFE9A8' : r() < 0.5 ? '#C6D5FF' : '#FFFFFF'; c.fillRect(r() * W * res, r() * H * res, s, s); }
    scint = []; for (let i = 0; i < (mobile ? 40 : 80); i++) scint.push({ x: r() * W, y: r() * H, s: 0.9 + r() * 1.3, w: 1 + r() * 2, p: r() * TAU, c: r() < 0.25 ? '#FFE9A8' : '#FFFFFF' });
    if (!calques) {
      const px = Math.min(mobile ? 1024 : 1400, Math.round(2 * Rd * RL * res)), k = mobile ? 0.6 : 1, q = rng(2027);
      calques = [
        { c: calqueBras(px, Math.round(8200 * k), q), v: 1, a: 0 },
        { c: calqueDiffus(px, Math.round(700 * k), q, 0.05, 0.45), v: 3.4, a: 0 },
        { c: calqueDiffus(px, Math.round(800 * k), q, 0.45, 1.1), v: 1.7, a: 0 }
      ];
      for (const n of LV) { halos[n] = halo(COL[n]); spr[n] = etoile(COL[n]); }
      spr.non = anneauGris(COL['Ont dit non']);
      halos.jaune = halo('#FFD43B');
    }
    I.sale = 30;
  }

  function projeter(it, t) {
    const anim = I.pause ? 0 : 1;
    const a = it.t + I.A + anim * Math.sin(t / it.b * TAU + it.p) * 0.011;
    const rr = it.r * (1 + anim * 0.012 * Math.sin(t / (it.b * 0.7) * TAU + it.p * 2));
    const x = Math.cos(a) * rr * Rd, yy = Math.sin(a) * rr, y = yy * Rd * SQ - it.z * Rd * 0.035 + anim * Math.sin(t * it.w * 0.5 + it.p) * 1.6;
    it.X = CX + I.px + x * cA - y * sA; it.Y = CY + I.py + x * sA + y * cA; it.d = yy;
    it.sx = (it.X - I.fx) * I.zoom + W / 2; it.sy = (it.Y - I.fy) * I.zoom + H / 2;
  }

  function etiquette(it, txt) {
    g.font = `600 ${mobile ? 12 : 13}px 'Public Sans',system-ui,sans-serif`;
    const w = Math.min(g.measureText(txt).width, mobile ? 210 : 320) + 16, h = 24;
    let x = it.sx - w / 2, y = it.sy - it.rr - h - 8;
    x = Math.max(6, Math.min(W - w - 6, x)); if (y < 6) y = it.sy + it.rr + 8;
    g.globalAlpha = 1; g.fillStyle = 'rgba(5,7,15,.86)'; g.beginPath(); g.roundRect(x, y, w, h, 12); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(txt, x + 8, y + h / 2 + 0.5, w - 16);
  }

  function dessiner(t, dt) {
    const k = (v) => reduit ? 1 : 1 - Math.exp(-dt * v);
    // vitesse, rotation, inertie
    const arret = I.pause || I.survol >= 0 || I.sel >= 0 || I.drag;
    I.vit += ((arret ? 0 : 1) - I.vit) * k(3);
    const w = TAU / PERIODE * I.vit * dt;
    I.A -= w + I.inertie * dt; I.inertie *= Math.exp(-dt * 2.2);
    for (const c of calques) c.a -= w * c.v + I.inertie * dt;
    // caméra
    const cible = I.sel >= 0 ? I.items[I.sel] : (I.seul >= 0 ? I.items[I.seul] : null);
    const zc = cible ? (mobile ? 1.9 : 1.7) : 1;
    I.zoom += (zc - I.zoom) * k(5);
    I.px += (I.tpx - I.px) * k(4); I.py += (I.tpy - I.py) * k(4);
    if (cible) { projeter(cible, t); I.fx += (cible.X - I.fx) * k(5); I.fy += (cible.Y + (mobile ? H * 0.13 / zc : 0) - I.fy) * k(5); }
    else { I.fx += (CX - I.fx) * k(5); I.fy += (H / 2 - I.fy) * k(5); }
    I.fond += ((I.filtre ? 0.5 : 1) - I.fond) * k(5);

    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    // ciel lointain
    g.globalAlpha = 0.9; g.drawImage(ciel, -I.px * 0.35 * res, -I.py * 0.35 * res);
    if (!I.pause) { g.setTransform(res, 0, 0, res, 0, 0); for (const s of scint) { g.globalAlpha = 0.5 + 0.45 * Math.sin(t * s.w + s.p); g.fillStyle = s.c; g.fillRect(s.x, s.y, s.s, s.s); } }
    // disque : calques tournants
    const z = I.zoom, M = [res * z, 0, 0, res * z, res * (W / 2 - I.fx * z), res * (H / 2 - I.fy * z)];
    g.globalCompositeOperation = 'lighter';
    for (const c of calques) {
      g.setTransform(...M); g.translate(CX + I.px, CY + I.py); g.rotate(AX); g.scale(1, SQ); g.rotate(c.a);
      g.globalAlpha = I.fond; g.drawImage(c.c, -Rd * RL, -Rd * RL, 2 * Rd * RL, 2 * Rd * RL);
    }
    // bulbe : presque sphérique, donc peu écrasé
    g.setTransform(...M); g.translate(CX + I.px, CY + I.py); g.rotate(AX); g.scale(1, 0.82);
    if (!bulbe) { bulbe = g.createRadialGradient(0, 0, 0, 0, 0, Rd * 0.17); bulbe.addColorStop(0, 'rgba(255,248,220,.95)'); bulbe.addColorStop(0.3, 'rgba(255,224,130,.42)'); bulbe.addColorStop(1, 'rgba(255,200,90,0)'); }
    g.globalAlpha = I.fond; g.fillStyle = bulbe; g.beginPath(); g.arc(0, 0, Rd * 0.17, 0, TAU); g.fill();

    // étoile filante
    if (!I.pause && !reduit) {
      I.prochain -= dt;
      if (I.prochain <= 0 && !I.filant) { const r = Math.random; I.filant = { x: W * (0.1 + 0.8 * r()), y: H * 0.05 + H * 0.3 * r(), a: (20 + 30 * r()) * Math.PI / 180 * (r() < 0.5 ? 1 : -1) + (r() < 0.5 ? 0 : Math.PI), v: 520 + 300 * r(), vie: 0 }; I.prochain = 7 + 9 * r(); }
      const f = I.filant;
      if (f) {
        f.vie += dt; const p = f.vie / 0.75, L = 90, x = f.x + Math.cos(f.a) * f.v * f.vie, y = f.y + Math.sin(f.a) * f.v * f.vie;
        if (p >= 1) I.filant = null; else {
          g.setTransform(res, 0, 0, res, 0, 0); const gr = g.createLinearGradient(x, y, x - Math.cos(f.a) * L, y - Math.sin(f.a) * L);
          gr.addColorStop(0, `rgba(255,255,255,${0.9 * Math.sin(p * Math.PI)})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.globalAlpha = 1; g.strokeStyle = gr; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(f.a) * L, y - Math.sin(f.a) * L); g.stroke();
        }
      }
    }

    // organisations
    g.setTransform(res, 0, 0, res, 0, 0);
    const base = mobile ? 2.7 : 3.4, fz = 0.75 + 0.25 * z;
    g.globalCompositeOperation = 'lighter';
    for (const it of I.items) {
      projeter(it, t); it.op += ((it.vis ? 1 : 0.1) - it.op) * k(7);
      const e = (1 + 0.24 * it.d) * fz * (it.vis && I.filtre ? 1.18 : 1), tw = I.pause ? 0.86 : 0.8 + 0.2 * Math.sin(t * it.w + it.p);
      it.rr = base * e;
      if (it.logo) {
        const pw = (mobile ? 42 : 58) * e, ph = pw * TH / TW * 1.18; it.rr = ph / 2 + 2; it.pw = pw; it.ph = ph;
        g.globalAlpha = it.op * tw * 0.9; g.drawImage(halos[it.niv], it.sx - pw * 1.05, it.sy - ph * 1.7, pw * 2.1, ph * 3.4);
      } else if (it.niv !== 'Ont dit non') {
        const S = it.rr * 4.2; g.globalAlpha = it.op * tw; g.drawImage(spr[it.niv], it.sx - S, it.sy - S, S * 2, S * 2);
      }
    }
    g.globalCompositeOperation = 'source-over';
    for (const it of I.items) {
      if (it.logo) {
        const pw = it.pw, ph = it.ph; g.globalAlpha = Math.min(1, it.op * 1.05);
        g.fillStyle = '#fff'; g.beginPath(); g.roundRect(it.sx - pw / 2, it.sy - ph / 2, pw, ph, ph / 2); g.fill();
        g.strokeStyle = COL[it.niv]; g.lineWidth = 1.6; g.stroke();
        if (atlas) { const s = atlas.naturalWidth / AW, iw = pw * 0.84, ih = iw * TH / TW; g.drawImage(atlas, -it.ix * s, -it.iy * s, TW * s, TH * s, it.sx - iw / 2, it.sy - ih / 2, iw, ih); }
      } else if (it.niv === 'Ont dit non') {
        const S = it.rr * 1.15; g.globalAlpha = it.op * 0.85; g.drawImage(spr.non, it.sx - S, it.sy - S, S * 2, S * 2);
      }
    }
    g.globalCompositeOperation = 'source-over';
    // repères : sélection, survol, résultats de recherche
    const anneau = (it, a) => { g.globalAlpha = a; g.strokeStyle = '#FFD43B'; g.lineWidth = 2; g.beginPath(); const p = I.pause ? 0 : Math.sin(t * 3) * 1.2; if (it.logo) g.roundRect(it.sx - it.pw / 2 - 5 - p, it.sy - it.rr - 3 - p, it.pw + 10 + 2 * p, it.rr * 2 + 6 + 2 * p, it.rr + 4); else g.arc(it.sx, it.sy, it.rr + 6 + p, 0, TAU); g.stroke(); };
    if (I.etiq) for (const i of I.etiq) if (i !== I.sel && i !== I.survol) { anneau(I.items[i], 0.75); etiquette(I.items[i], I.items[i].n); }
    if (I.sel >= 0) { const it = I.items[I.sel]; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; const hs = it.rr * 6; g.drawImage(halos.jaune, it.sx - hs, it.sy - hs, hs * 2, hs * 2); g.globalCompositeOperation = 'source-over'; anneau(it, 1); etiquette(it, it.n); }
    if (I.survol >= 0 && I.survol !== I.sel) { anneau(I.items[I.survol], 0.9); etiquette(I.items[I.survol], I.items[I.survol].n); }
    g.globalAlpha = 1;

    const bouge = I.vit > 0.004 || Math.abs(I.inertie) > 0.002 || Math.abs(zc - I.zoom) > 0.002 || Math.abs(I.tpx - I.px) > 0.05 || I.items.some((it) => Math.abs((it.vis ? 1 : 0.1) - it.op) > 0.01) || !!I.filant;
    if (bouge) I.sale = Math.max(I.sale, 2);
  }

  function boucle(ms) {
    raf = 0;
    if (!cv.isConnected) return;
    const t = ms / 1000, dt = Math.min(0.05, dernier ? t - dernier : 0.016); dernier = t;
    if (I.sale > 0 || !I.pause) {
      I.sale--; I.t += I.pause ? 0 : dt;
      const d0 = performance.now(); dessiner(I.t, dt); const d = performance.now() - d0;
      lent += d; nImg++;
      if (nImg >= 50) { const m = lent / nImg; if (m > 13 && res > 1) { I.resMax = Math.max(1, res - 0.5); dimensionner(); } else if (m > 34 && !I.pause && ++I.trop >= 2) { I.pause = true; I.vit = 0; libelles(); } lent = 0; nImg = 0; }
    }
    if (vu && !document.hidden) raf = requestAnimationFrame(boucle);
  }
  const lancer = () => { if (!raf && vu && !document.hidden) { dernier = 0; raf = requestAnimationFrame(boucle); } };
  new IntersectionObserver((e) => { vu = e[0].isIntersecting; lancer(); }, { threshold: 0.02 }).observe(stage);
  document.addEventListener('visibilitychange', lancer);
  let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (cv.isConnected) dimensionner(); }, 200); });

  /* pointeur */
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const proche = (x, y, seuil) => { let m = -1, md = Infinity; I.items.forEach((it, i) => { if (I.filtre && !it.vis) return; const d = Math.hypot(it.sx - x, (it.sy - y) * (it.logo ? 1.6 : 1)), lim = Math.max(seuil, it.rr + 8, it.logo ? it.pw / 2 : 0); if (d < lim && d < md) { md = d; m = i; } }); return m; };
  cv.addEventListener('pointerdown', (e) => { const [x, y] = pos(e); I.drag = { x, y, x0: x, y0: y, t: performance.now(), id: e.pointerId, bouge: false, type: e.pointerType }; I.inertie = 0; I.sale = 30; });
  cv.addEventListener('pointermove', (e) => {
    const [x, y] = pos(e); I.sale = Math.max(I.sale, 10);
    if (I.drag && I.drag.id === e.pointerId) {
      const dx = x - I.drag.x, now = performance.now();
      if (!I.drag.bouge && Math.abs(x - I.drag.x0) > 8 && Math.abs(x - I.drag.x0) > Math.abs(y - I.drag.y0)) { I.drag.bouge = true; try { cv.setPointerCapture(e.pointerId); } catch (er) {} }
      if (I.drag.bouge && I.sel < 0) { const da = dx / (Rd * I.zoom); I.A -= da; for (const c of calques) c.a -= da * c.v; I.drag.va = da / Math.max(0.008, (now - I.drag.t) / 1000); }
      I.drag.x = x; I.drag.y = y; I.drag.t = now; return;
    }
    if (e.pointerType === 'mouse') { const m = proche(x, y, 16); if (m !== I.survol) { I.survol = m; cv.style.cursor = m >= 0 ? 'pointer' : 'grab'; } if (!mobile && !reduit) { I.tpx = -(x / W - 0.5) * 14; I.tpy = -(y / H - 0.5) * 9; } }
  });
  const fin = (e) => {
    const d = I.drag; if (!d || d.id !== e.pointerId) return; I.drag = null; I.sale = 30;
    if (e.type === 'pointercancel') return;
    if (d.bouge) { if (!reduit && I.sel < 0) I.inertie = Math.max(-2.5, Math.min(2.5, d.va || 0)); return; }
    const m = proche(d.x, d.y, d.type === 'mouse' ? 16 : 24);
    if (m >= 0) I.items[m].choisir(); else if (I.sel >= 0) I.v.close();
  };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  cv.addEventListener('pointerleave', () => { I.survol = -1; I.tpx = I.tpy = 0; I.sale = 30; });
  cv.style.cursor = 'grab';
  stage.addEventListener('keydown', (e) => { if (e.key === 'Escape' && I.sel >= 0) I.v.close(); });
  bp.addEventListener('click', () => { I.pause = !I.pause; if (I.pause) I.vit = 0; I.inertie = 0; I.sale = 30; libelles(); lancer(); });

  function libelles() {
    const l = TX[I.lang] || TX.FR;
    bp.setAttribute('aria-label', I.pause ? l.play : l.pause); bp.title = I.pause ? l.play : l.pause;
    bp.innerHTML = I.pause ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.500z" fill="currentColor"/></svg>' : '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.500h3v11h-3zM9.500 2.500h3v11h-3z" fill="currentColor"/></svg>';
    cv.setAttribute('aria-label', l.img);
  }

  /* mise à jour à chaque rendu de la page */
  I.maj = (v, st) => {
    I.v = v; const lang = st.lang, l = TX[lang] || TX.FR;
    const src = [...v.tiles, ...v.refus];
    if (!I.items.length) {
      const P = placer(src.map((s) => s.n), src.map((s) => !!s.logo));
      I.items = src.map((s, i) => Object.assign(P[i], { n: s.n, niv: s.niv, logo: !!s.logo, ix: s.ix || 0, iy: s.iy || 0, op: 1, vis: true, rr: 4 }));
      
    }
    let nb = 0; I.etiq = [];
    src.forEach((s, i) => { const it = I.items[i]; it.vis = s.op === 1; it.choisir = s.pick; if (it.vis) { nb++; if (I.etiq.length < 9) I.etiq.push(i); } });
    I.filtre = !!(st.q.trim() || st.f);
    I.seul = I.filtre && nb === 1 ? I.etiq[0] : -1;
    if (!(st.q.trim() && nb <= 8)) I.etiq = null;
    I.sel = v.fiche ? I.items.findIndex((it) => it.n === v.sel.n) : -1;
    if (lang !== I.lang || !I.cles.init) { I.lang = lang; I.cles.init = 1; libelles(); }
    aide.textContent = I.filtre ? `${nb} ${l.sur} ${src.length}` : l.aide;
    aide.style.display = I.sel >= 0 && mobile ? 'none' : '';

    // fiche
    const cf = I.sel >= 0 ? v.sel.n + '|' + lang : '';
    if (cf !== I.cles.fiche) {
      I.cles.fiche = cf; fiche.style.display = cf ? 'block' : 'none'; fiche.textContent = '';
      if (cf) {
        const s = v.sel, c = el('div', "box-sizing:border-box;background:#fff;color:#14161A;border-radius:12px;padding:18px 20px 8px;display:flex;flex-direction:column;gap:8px;box-shadow:0 18px 50px rgba(0,0,0,.5);font-family:'Public Sans',system-ui,sans-serif", { role: 'dialog', 'aria-label': s.n });
        const h = el('div', "font-family:'Bricolage Grotesque','Public Sans',sans-serif;font-weight:800;font-size:22px;line-height:1.12"); h.textContent = s.n;
        const niv = el('div', 'display:flex;align-items:center;gap:8px;font-size:14px'), fr = I.items[I.sel].niv;
        niv.append(el('span', `flex:none;width:10px;height:10px;border-radius:50%;box-sizing:border-box;${fr === 'Ont dit non' ? 'border:2px solid ' + PUCE[fr] : 'background:' + PUCE[fr]}`), document.createTextNode(s.niv));
        c.append(h, niv);
        if (s.m) { const m = el('div', 'font-size:13px;line-height:1.45;color:#4B5059;overflow-wrap:anywhere'); m.textContent = s.m; c.append(m); }
        const x = el('button', 'align-self:flex-start;min-height:44px;padding:0;background:none;border:0;text-decoration:underline;font:inherit;font-size:14px;cursor:pointer;color:#14161A', { type: 'button' });
        x.textContent = v.L.k58; x.addEventListener('click', () => I.v.close()); c.append(x); fiche.append(c);
        if (I.focusFiche) { I.focusFiche = false; x.focus({ preventScroll: true }); }
      }
    }
    // liste accessible, filtrée comme la galaxie
    const cl = lang + '|' + st.q + '|' + st.f;
    if (cl !== I.cles.liste) {
      I.cles.liste = cl; sum.textContent = `${l.liste} (${I.filtre ? nb + ' ' + l.sur + ' ' : ''}${src.length})`; corps.textContent = '';
      LV.forEach((n, j) => {
        const ids = []; I.items.forEach((it, i) => { if (it.niv === n && it.vis) ids.push(i); }); if (!ids.length) return;
        const h = el('h4', "margin:14px 0 4px;font:800 16px/1.2 'Bricolage Grotesque','Public Sans',sans-serif;display:flex;align-items:center;gap:8px");
        h.append(el('span', `flex:none;width:10px;height:10px;border-radius:50%;box-sizing:border-box;${n === 'Ont dit non' ? 'border:2px solid ' + PUCE[n] : 'background:' + PUCE[n]}`), document.createTextNode(`${v.L[LK[j]]} (${ids.length})`));
        const ul = el('ul', `list-style:none;margin:0;padding:0;columns:${mobile ? 1 : 3};column-gap:32px`);
        ids.sort((a, b) => I.items[a].n.localeCompare(I.items[b].n, 'fr')).forEach((i) => {
          const li = el('li', 'break-inside:avoid'), b = el('button', 'min-height:32px;padding:4px 0;background:none;border:0;font:inherit;font-size:14px;line-height:1.3;text-align:left;cursor:pointer;color:#14161A', { type: 'button' });
          b.textContent = I.items[i].n; b.addEventListener('click', () => { I.focusFiche = true; I.items[i].choisir(); stage.scrollIntoView({ block: 'center', behavior: reduit ? 'auto' : 'smooth' }); });
          li.append(b); ul.append(li);
        });
        corps.append(h, ul);
      });
    }
    I.sale = Math.max(I.sale, 40); lancer();
  };

  dimensionner();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { I.sale = 20; lancer(); });
  return I;
}

window.SDSGalaxie = function (box, v, st) { (box._gal || (box._gal = creer(box))).maj(v, st); };
})();
