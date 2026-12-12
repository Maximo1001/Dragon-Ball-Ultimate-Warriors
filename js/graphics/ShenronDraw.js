/* SHENRON dibujado a mano con canvas 2D (sin imágenes): el cuerpo del dragón sigue una «columna» de puntos.
   Código del dragón tomado del proyecto de javier132006 (dragonball-ultimate-survivor, js/shenron.js; créditos en el README):
   aquí solo se usa el dibujo (draw/spine/spline/at/ball). La invocación es propia (js/ui/Shenron.js). */
DB.ShenronDraw = (() => {
  // Colores sacados de la hoja de sprites de Shenron (verde con brillo lima, vientre canela, cuernos marrones)
  const C = { body: '#3a9a28', light: '#8fd24c', dark: '#123c0e', belly: '#c9a46a', bellyD: '#8e6c3a', scale: '#256f1c', spike: '#5bbd3a', horn: '#9a7040', hornD: '#4a3018', eye: '#ff2a1a' };

  /* ---------- Curvas: Catmull-Rom remuestreada por longitud ---------- */
  /** Convierte unos puntos de control en una polilínea densa con distancias acumuladas */
  function spline(ctrl, steps) {
    const out = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const t = k / steps, t2 = t * t, t3 = t2 * t;
        out.push({
          x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
        });
      }
    }
    out.push({ x: ctrl[ctrl.length - 1].x, y: ctrl[ctrl.length - 1].y });
    let d = 0; out[0].d = 0;
    for (let i = 1; i < out.length; i++) { d += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y); out[i].d = d; }
    return out;
  }
  /** Punto de la polilínea a una distancia s (con interpolación) */
  function at(path, s) {
    const L = path[path.length - 1].d;
    if (s <= 0) return { x: path[0].x, y: path[0].y };
    if (s >= L) return { x: path[path.length - 1].x, y: path[path.length - 1].y };
    let lo = 0, hi = path.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path[m].d < s) lo = m; else hi = m; }
    const a = path[lo], b = path[hi], k = (s - a.d) / (b.d - a.d || 1);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }
  /** Columna del dragón: n puntos desde la cabeza (distancia head) hacia atrás, con una ondulación viva */
  function spine(path, head, len, n, t, w, wave) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const s = head - (i / (n - 1)) * len, p = at(path, s), q = at(path, s - 4);
      const dx = p.x - q.x, dy = p.y - q.y, l = Math.hypot(dx, dy) || 1, o = Math.sin(t * 2.4 - i * 0.32) * w * (wave == null ? 0.18 : wave) * Math.min(1, i / 6);
      pts.push({ x: p.x - (dy / l) * o, y: p.y + (dx / l) * o });
    }
    return pts;
  }

  /* ---------- Dibujo ---------- */
  /** Grosor del cuerpo en cada punto (s: 0 cabeza → 1 cola) */
  const thick = (s) => s < 0.08 ? 0.78 + s * 2.5 : s < 0.55 ? 0.98 + Math.sin(s * 6) * 0.03 : Math.max(0.12, 1 - (s - 0.55) / 0.45 * 0.9);

  function draw(ctx, pts, w, t, opt) {
    opt = opt || {};
    const n = pts.length;
    if (n < 4) return;
    // Normales y bordes del cuerpo
    const L = [], R = [], N = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = a.x - b.x, dy = a.y - b.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const h = w * thick(i / (n - 1)) * 0.5;
      N.push({ x: -dy, y: dx, tx: dx, ty: dy, h });
      L.push({ x: pts[i].x - dy * h, y: pts[i].y + dx * h });
      R.push({ x: pts[i].x + dy * h, y: pts[i].y - dx * h });
    }
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // Halo dorado (barato: trazo ancho semitransparente)
    if (opt.glow !== false) {
      const ga = opt.glowA || 0.16;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = 'rgba(255,226,110,' + ga * 0.5 + ')'; ctx.lineWidth = w * 1.9; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,170,' + ga + ')'; ctx.lineWidth = w * 1.35; ctx.stroke();
    }
    // Patas (por debajo del cuerpo)
    for (const k of [0.16, 0.42]) limb(ctx, pts, N, Math.round(k * (n - 1)), w, t, k);
    // Cuerpo: de la cola a la cabeza, segmento a segmento (así las vueltas se tapan unas a otras)
    for (let i = n - 2; i >= 0; i--) {
      const a = i, b = i + 1, s = i / (n - 1);
      // Púas del lomo (lado R)
      if (i % 3 === 0 && s > 0.06 && s < 0.9) {
        const h = N[a].h, len = h * 0.9 * (1 - s * 0.6);
        ctx.beginPath();
        ctx.moveTo(R[b].x, R[b].y);
        ctx.lineTo(R[a].x + N[a].x * -len + N[a].tx * len * 0.8, R[a].y + N[a].y * -len + N[a].ty * len * 0.8);
        ctx.lineTo(R[a].x - N[a].tx * h * 0.3, R[a].y - N[a].ty * h * 0.3);
        ctx.closePath(); ctx.fillStyle = C.spike; ctx.fill(); ctx.strokeStyle = C.dark; ctx.lineWidth = Math.max(1.5, w * 0.05); ctx.stroke();
      }
      // Tramo del cuerpo
      const g = ctx.createLinearGradient(R[a].x, R[a].y, L[a].x, L[a].y);
      g.addColorStop(0, C.dark); g.addColorStop(0.18, C.body); g.addColorStop(0.42, C.light); g.addColorStop(0.62, C.body); g.addColorStop(1, '#1f7a2c');
      ctx.beginPath(); ctx.moveTo(L[a].x, L[a].y); ctx.lineTo(L[b].x, L[b].y); ctx.lineTo(R[b].x, R[b].y); ctx.lineTo(R[a].x, R[a].y); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
      // Vientre (franja crema con pliegues) en el lado L
      const ba = 0.62, bb = 0.95;
      const p1x = pts[a].x + (L[a].x - pts[a].x) * ba, p1y = pts[a].y + (L[a].y - pts[a].y) * ba, p2x = pts[b].x + (L[b].x - pts[b].x) * ba, p2y = pts[b].y + (L[b].y - pts[b].y) * ba;
      const q1x = pts[a].x + (L[a].x - pts[a].x) * bb, q1y = pts[a].y + (L[a].y - pts[a].y) * bb, q2x = pts[b].x + (L[b].x - pts[b].x) * bb, q2y = pts[b].y + (L[b].y - pts[b].y) * bb;
      if (s < 0.95) {
        ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.lineTo(q2x, q2y); ctx.lineTo(q1x, q1y); ctx.closePath(); ctx.fillStyle = C.belly; ctx.fill();
        if (i % 2 === 0) { ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(q1x, q1y); ctx.strokeStyle = C.bellyD; ctx.lineWidth = Math.max(1, w * 0.035); ctx.stroke(); }
      }
      // Escamas (pequeñas «V» en el lomo)
      if (i % 2 === 1 && s < 0.92) {
        const m = 0.25, cx = pts[a].x + (R[a].x - pts[a].x) * m, cy = pts[a].y + (R[a].y - pts[a].y) * m, hh = N[a].h * 0.32;
        ctx.beginPath(); ctx.moveTo(cx + N[a].x * hh - N[a].tx * hh, cy + N[a].y * hh - N[a].ty * hh); ctx.lineTo(cx - N[a].tx * hh * -0.2, cy - N[a].ty * hh * -0.2); ctx.lineTo(cx - N[a].x * hh - N[a].tx * hh, cy - N[a].y * hh - N[a].ty * hh);
        ctx.strokeStyle = C.scale; ctx.lineWidth = Math.max(1, w * 0.045); ctx.stroke();
      }
      // Contorno lateral (solo los lados, sin costuras entre tramos)
      ctx.strokeStyle = C.dark; ctx.lineWidth = Math.max(1.6, w * 0.07);
      ctx.beginPath(); ctx.moveTo(L[a].x, L[a].y); ctx.lineTo(L[b].x, L[b].y); ctx.moveTo(R[a].x, R[a].y); ctx.lineTo(R[b].x, R[b].y); ctx.stroke();
    }
    // Punta de la cola: penacho
    const e = pts[n - 1], e2 = pts[n - 4], ang = Math.atan2(e.y - e2.y, e.x - e2.x);
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(ang);
    ctx.fillStyle = C.spike; ctx.strokeStyle = C.dark; ctx.lineWidth = Math.max(1.5, w * 0.05);
    ctx.beginPath(); ctx.moveTo(-w * 0.1, 0); ctx.quadraticCurveTo(w * 0.5, -w * 0.5, w * 0.9, -w * 0.15); ctx.quadraticCurveTo(w * 0.45, 0, w * 0.9, w * 0.2); ctx.quadraticCurveTo(w * 0.45, w * 0.45, -w * 0.1, 0); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Cabeza
    head(ctx, pts, w, t, opt);
    ctx.restore();
  }

  /** Pata con tres garras, saliendo del lado del vientre */
  function limb(ctx, pts, N, i, w, t, k) {
    if (i < 1 || i >= pts.length - 1) return;
    const p = pts[i], nn = N[i], sw = Math.sin(t * 3 + k * 9) * 0.25;
    const ox = p.x + nn.x * nn.h * 0.7, oy = p.y + nn.y * nn.h * 0.7;
    const kx = ox + (nn.x * 0.55 - nn.tx * 0.15) * w, ky = oy + (nn.y * 0.55 - nn.ty * 0.15) * w;          // codo
    const ex = kx + (nn.x * 0.2 + nn.tx * (0.45 + sw)) * w, ey = ky + (nn.y * 0.2 + nn.ty * (0.45 + sw)) * w;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(kx, ky); ctx.lineTo(ex, ey);
    ctx.strokeStyle = C.dark; ctx.lineWidth = w * 0.34; ctx.stroke();
    ctx.strokeStyle = C.body; ctx.lineWidth = w * 0.22; ctx.stroke();
    for (let c = -1; c <= 1; c++) {
      const a = Math.atan2(ey - oy, ex - ox) + c * 0.55;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a) * w * 0.3, ey + Math.sin(a) * w * 0.3);
      ctx.strokeStyle = '#f4ecd0'; ctx.lineWidth = Math.max(1.5, w * 0.07); ctx.stroke();
    }
  }

  /** Cabeza de perfil: hocico largo, cuernos, bigotes, crin y ojos rojos */
  function head(ctx, pts, w, t, opt) {
    const p = pts[0], q = pts[2];
    let ang = Math.atan2(p.y - q.y, p.x - q.x);
    if (opt.headAng != null) ang = opt.headAng;
    const flip = Math.cos(ang) < 0 ? -1 : 1;
    const s = w * 0.95, lw = Math.max(1.6, w * 0.06);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.scale(s, s * flip);
    const L = lw / s;
    ctx.lineWidth = L; ctx.strokeStyle = C.dark; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // Crin de púas detrás de la cabeza
    ctx.fillStyle = '#237d30';
    ctx.beginPath(); ctx.moveTo(0.4, -0.6);
    ctx.lineTo(-0.5, -1.25); ctx.lineTo(-0.2, -0.7); ctx.lineTo(-1.05, -1.05); ctx.lineTo(-0.45, -0.35); ctx.lineTo(-1.25, -0.45); ctx.lineTo(-0.5, 0.05); ctx.lineTo(-1.1, 0.35); ctx.lineTo(-0.3, 0.45);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Cuernos (astas ramificadas)
    ctx.strokeStyle = C.hornD; ctx.lineWidth = 0.36;
    const horn = (x0, y0, x1, y1, bx, by) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 0.2, y1 + 0.35, x1, y1); ctx.stroke(); ctx.beginPath(); ctx.moveTo((x0 + x1) / 2 + 0.05, (y0 + y1) / 2 - 0.05); ctx.lineTo(bx, by); ctx.stroke(); };
    horn(0.25, -0.55, -1.25, -1.75, -0.35, -1.95); horn(0.55, -0.6, -0.75, -2.05, 0.05, -2.2);
    ctx.strokeStyle = C.horn; ctx.lineWidth = 0.2;
    horn(0.25, -0.55, -1.25, -1.75, -0.35, -1.95); horn(0.55, -0.6, -0.75, -2.05, 0.05, -2.2);
    // Mandíbula inferior (se abre un poco al rugir)
    const open = opt.roar ? 0.25 + Math.abs(Math.sin(t * 9)) * 0.15 : 0.05 + Math.sin(t * 1.3) * 0.03;
    ctx.save(); ctx.translate(0.55, 0.25); ctx.rotate(open);
    ctx.beginPath(); ctx.moveTo(-0.6, 0.1); ctx.quadraticCurveTo(0.4, 0.05, 1.45, 0.02); ctx.quadraticCurveTo(1.55, 0.2, 1.35, 0.32); ctx.quadraticCurveTo(0.4, 0.5, -0.6, 0.45); ctx.closePath();
    ctx.fillStyle = C.body; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = C.dark; ctx.stroke();
    ctx.fillStyle = '#fff';                                                      // dientes de abajo
    for (let k = 0; k < 4; k++) { const x = 0.25 + k * 0.3; ctx.beginPath(); ctx.moveTo(x, 0.04); ctx.lineTo(x + 0.08, -0.14); ctx.lineTo(x + 0.16, 0.04); ctx.fill(); }
    // Barba
    ctx.strokeStyle = '#1c6a27'; ctx.lineWidth = 0.09;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-0.2 + k * 0.25, 0.42); ctx.quadraticCurveTo(-0.3 + k * 0.2, 0.9, -0.6 + k * 0.15 + Math.sin(t * 2 + k) * 0.08, 1.15); ctx.stroke(); }
    ctx.restore();
    // Cráneo y hocico
    const g = ctx.createLinearGradient(0, -0.7, 0, 0.4); g.addColorStop(0, C.light); g.addColorStop(0.55, C.body); g.addColorStop(1, '#22802f');
    ctx.beginPath();
    ctx.moveTo(-0.45, -0.45);
    ctx.quadraticCurveTo(0.2, -0.85, 0.85, -0.68);            // frente
    ctx.quadraticCurveTo(1.05, -0.5, 1.3, -0.42);             // entrecejo
    ctx.quadraticCurveTo(1.85, -0.38, 2.15, -0.2);            // hocico
    ctx.quadraticCurveTo(2.35, -0.05, 2.18, 0.12);            // nariz
    ctx.quadraticCurveTo(1.4, 0.3, 0.55, 0.32);               // labio superior
    ctx.quadraticCurveTo(-0.2, 0.42, -0.5, 0.3);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = C.dark; ctx.stroke();
    // Dientes de arriba y colmillo
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 5; k++) { const x = 0.75 + k * 0.27; ctx.beginPath(); ctx.moveTo(x, 0.27 - k * 0.02); ctx.lineTo(x + 0.07, 0.45 - k * 0.02); ctx.lineTo(x + 0.14, 0.26 - k * 0.02); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(1.85, 0.16); ctx.lineTo(1.93, 0.5); ctx.lineTo(2.02, 0.15); ctx.fill();
    // Escamas de la frente y del hocico
    ctx.strokeStyle = C.scale; ctx.lineWidth = 0.05;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(1.35 + k * 0.22, -0.25, 0.09, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    // Fosa nasal
    ctx.fillStyle = C.dark; ctx.beginPath(); ctx.ellipse(2.05, -0.12, 0.07, 0.04, -0.4, 0, Math.PI * 2); ctx.fill();
    // Ceja (cresta oscura) y ojo rojo que brilla
    ctx.fillStyle = '#16521f'; ctx.beginPath(); ctx.moveTo(0.35, -0.6); ctx.quadraticCurveTo(0.85, -0.78, 1.25, -0.48); ctx.quadraticCurveTo(0.85, -0.55, 0.45, -0.42); ctx.closePath(); ctx.fill();
    const gl = 0.75 + Math.sin(t * 4) * 0.25;
    ctx.fillStyle = 'rgba(255,60,30,' + 0.35 * gl + ')'; ctx.beginPath(); ctx.ellipse(0.82, -0.36, 0.34, 0.2, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.eye; ctx.beginPath(); ctx.ellipse(0.82, -0.36, 0.2, 0.1, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(0.86, -0.38, 0.06, 0.035, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 0.045; ctx.strokeStyle = '#5a0a05'; ctx.beginPath(); ctx.ellipse(0.82, -0.36, 0.2, 0.1, -0.15, 0, Math.PI * 2); ctx.stroke();
    // Bigotes largos que ondean
    ctx.strokeStyle = '#1b5e25'; ctx.lineWidth = 0.08;
    for (const [y0, k] of [[-0.05, 0], [0.08, 1]]) {
      const wv = Math.sin(t * 2.2 + k * 1.7);
      ctx.beginPath(); ctx.moveTo(2.0, y0);
      ctx.bezierCurveTo(1.3, -0.9 - k * 0.3 + wv * 0.3, 0.2, -1.4 + wv * 0.4, -1.4 - k * 0.4, -0.9 + wv * 0.6 + k * 0.5);
      ctx.bezierCurveTo(-2.2, -0.6 + wv * 0.5, -2.8, -1.1, -3.2 - k * 0.3, -0.6 + wv * 0.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Bola de dragón (para la invocación): n estrellas */
  function ball(ctx, x, y, r, n, glow) {
    if (glow) { const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 3); g.addColorStop(0, 'rgba(255,190,60,' + 0.5 * glow + ')'); g.addColorStop(1, 'rgba(255,150,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill(); }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(0.18, '#ffe27a'); g.addColorStop(0.6, '#ffa21a'); g.addColorStop(1, '#b84a00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8141c';
    const pos = [[[0, 0]], [[-.3, -.15], [.3, .15]], [[0, -.32], [-.3, .2], [.3, .2]], [[-.28, -.28], [.28, -.28], [-.28, .28], [.28, .28]], [[0, 0], [-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]], [[-.3, -.32], [.3, -.32], [-.3, 0], [.3, 0], [-.3, .32], [.3, .32]], [[0, 0], [0, -.38], [0, .38], [-.33, -.19], [.33, -.19], [-.33, .19], [.33, .19]]][n - 1];
    for (const [sx, sy] of pos) star(ctx, x + sx * r, y + sy * r, r * 0.17);
  }
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  return { draw, spine, spline, at, ball };
})();
