/* Dopple cymatics engine.
 * Turns voice features into a symmetrical standing-wave pattern, after the
 * CymaScope idea: a steady tone makes a stable mandala, so a voice is first
 * reduced to a few smoothed values, then drawn with two layers:
 *   1. a Chladni field  Z = cos(nπx)cos(mπy) − cos(mπx)cos(nπy), folded into a
 *      k-fold kaleidoscope so it reads as a mandala; bright where Z ≈ 0
 *   2. harmonograph rings  r(θ) = R + A1·sin(n1·θ + φ1) + A2·cos(n2·θ + φ2)
 * Pitch → symmetry (petals), harmonics → wave modes and ring detail,
 * volume → size and energy. Integers are quantised with hysteresis and
 * continuous values are lerped, so the shape glides instead of flickering.
 */
(function (root) {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const norm = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

  // ---- Voice features → pattern parameters --------------------------------

  /** Map raw features to target pattern values (not yet smoothed). */
  function target({ f0 = 160, centroid = 1500, rms = 0.05 }) {
    const p = norm(f0, 80, 320);
    const h = norm(centroid, 400, 3600);
    const e = norm(rms, 0.005, 0.25);
    return {
      petals: lerp(5, 12, p), // symmetry order (k)
      n: lerp(2, 6, h), // Chladni modes
      m: lerp(3, 9, 1 - Math.abs(h - p)),
      detail: lerp(9, 22, h), // harmonograph n2
      energy: e,
    };
  }

  /** Quantise with hysteresis so integers don't flicker on small jitter. */
  function quantise(prev, value, margin = 0.18) {
    if (prev == null) return Math.round(value);
    if (value > prev + 0.5 + margin || value < prev - 0.5 - margin) return Math.round(value);
    return prev;
  }

  /** A smoother that follows targets over time. */
  function createSmoother(initial) {
    const s = Object.assign({ petals: 7, n: 3, m: 5, detail: 14, energy: 0.4 }, initial || {});
    const q = { petals: Math.round(s.petals), n: Math.round(s.n), m: Math.round(s.m), detail: Math.round(s.detail) };
    return {
      update(t, amount = 0.1) {
        for (const k of ['petals', 'n', 'm', 'detail']) s[k] = lerp(s[k], t[k], amount);
        s.energy = lerp(s.energy, t.energy, amount * 1.6);
        q.petals = quantise(q.petals, s.petals);
        q.n = quantise(q.n, s.n);
        q.m = quantise(q.m, s.m);
        if (q.m === q.n) q.m = q.n + 1; // equal modes cancel out
        q.detail = quantise(q.detail, s.detail);
        return this.value();
      },
      value() {
        return { petals: q.petals, n: q.n, m: q.m, detail: q.detail, energy: s.energy };
      },
    };
  }

  // ---- Drawing ------------------------------------------------------------

  // Fields are cached per shape (energy rounded to 1/24) and rotated when
  // drawn, so a spinning pattern only recomputes when the voice changes it.
  const fieldCache = new Map();
  const FIELD_CACHE_MAX = 48;

  /** Render the folded Chladni field into an offscreen canvas. */
  function chladniField(size, p, palette) {
    const energy = Math.round(clamp(p.energy, 0, 1) * 24) / 24;
    const key = [palette.field.join(','), size, Math.max(3, p.petals), p.n, p.m, energy].join('|');
    const hit = fieldCache.get(key);
    if (hit) { fieldCache.delete(key); fieldCache.set(key, hit); return hit; }
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(size, size) : Object.assign(document.createElement('canvas'), { width: size, height: size });
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const k = Math.max(3, p.petals);
    const wedge = TAU / k;
    const eps = 0.06 + 0.05 * (1 - energy);
    const [r1, g1, b1] = palette.field;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const ux = (x / (size - 1)) * 2 - 1;
        const uy = (y / (size - 1)) * 2 - 1;
        const r = Math.hypot(ux, uy);
        const i = (y * size + x) * 4;
        if (r > 1) { d[i + 3] = 0; continue; }
        // Fold the angle into one mirrored wedge → k-fold mandala symmetry.
        let th = Math.atan2(uy, ux);
        th = ((th % wedge) + wedge) % wedge;
        th = Math.abs(th - wedge / 2);
        const fx = r * Math.cos(th) * 0.92;
        const fy = r * Math.sin(th) * 0.92;
        const z = Math.cos(p.n * Math.PI * fx) * Math.cos(p.m * Math.PI * fy) - Math.cos(p.m * Math.PI * fx) * Math.cos(p.n * Math.PI * fy);
        const glow = Math.exp(-(z * z) / (eps * eps));
        const vignette = Math.pow(Math.max(0, 1 - r / 0.94), 0.9);
        const a = clamp(glow * vignette * (0.55 + 0.6 * energy), 0, 1);
        d[i] = r1; d[i + 1] = g1; d[i + 2] = b1; d[i + 3] = a * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    fieldCache.set(key, c);
    if (fieldCache.size > FIELD_CACHE_MAX) fieldCache.delete(fieldCache.keys().next().value);
    return c;
  }

  const PALETTES = {
    signal: { field: [0, 224, 212], ring: '0,224,212', accent: '180,247,74', core: '240,237,234' },
    muted: { field: [120, 140, 145], ring: '150,165,170', accent: '170,180,185', core: '200,205,207' },
  };

  /**
   * Draw a cymatic pattern.
   * @param ctx    2D context (draw on a dark background)
   * @param cx,cy  centre, radius in px
   * @param p      { petals, n, m, detail, energy }
   * @param opts   { phase, palette: 'signal'|'muted', fieldRes, rings, glow,
   *                 softGlow: cheaper ring glow for large animated canvases }
   */
  function draw(ctx, cx, cy, radius, p, opts = {}) {
    const phase = opts.phase || 0;
    const palette = PALETTES[opts.palette || 'signal'];
    const rings = opts.rings ?? 12;
    const glow = opts.glow ?? 1;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 0. Faint water-dish glow
    const dish = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    dish.addColorStop(0, `rgba(${palette.ring},${0.10 * glow})`);
    dish.addColorStop(0.6, `rgba(${palette.ring},${0.04 * glow})`);
    dish.addColorStop(1, `rgba(${palette.ring},0)`);
    ctx.fillStyle = dish;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();

    // 1. Chladni field
    const res = opts.fieldRes || 220;
    const field = chladniField(res, p, palette);
    ctx.globalAlpha = 0.85 * glow;
    ctx.imageSmoothingEnabled = true;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-phase * 0.35);
    ctx.drawImage(field, -radius, -radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.globalAlpha = 1;

    // 2. Harmonograph rings, all locked to the same k-fold symmetry so they
    //    interlace into rosettes instead of tangling.
    const steps = 900;
    const k = Math.max(3, p.petals);
    for (let i = 0; i < rings; i++) {
      const t = (i + 1) / rings;
      const R = radius * (0.14 + 0.8 * t);
      const A1 = R * (0.035 + 0.06 * p.energy) * (i % 2 ? 0.8 : 1);
      const A2 = R * (0.008 + 0.018 * p.energy);
      const n1 = k * (i % 3 === 2 ? 2 : 1);
      const n2 = k * Math.max(2, Math.round(p.detail / k));
      const off = (i % 2) * (Math.PI / k); // alternate rings sit half a petal apart
      ctx.beginPath();
      for (let s2 = 0; s2 <= steps; s2++) {
        const th = (s2 / steps) * TAU;
        const r = R + A1 * Math.cos(n1 * (th + off) + phase * k * 0.02) + A2 * Math.cos(n2 * (th + off) - phase * 0.3);
        const x = cx + r * Math.cos(th + phase * 0.05);
        const y = cy + r * Math.sin(th + phase * 0.05);
        s2 ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      const accent = i === Math.floor(rings * 0.45);
      const alpha = (accent ? 0.75 : 0.12 + 0.3 * (1 - Math.abs(t - 0.5) * 1.4)) * glow;
      const colour = accent ? palette.accent : palette.ring;
      const width = Math.max(0.7, radius / 300) * (accent ? 1.5 : 1);
      if (opts.softGlow) {
        // Cheaper than shadowBlur: a wide faint stroke under the line.
        ctx.strokeStyle = `rgba(${colour},${Math.max(0.015, alpha * 0.09)})`;
        ctx.lineWidth = width + radius * 0.032 * glow;
        ctx.stroke();
        ctx.strokeStyle = `rgba(${colour},${Math.max(0.02, alpha * 0.18)})`;
        ctx.lineWidth = width + radius * 0.012 * glow;
        ctx.stroke();
      } else {
        ctx.shadowColor = `rgba(${colour},${0.8 * glow})`;
        ctx.shadowBlur = radius * 0.025 * glow;
      }
      ctx.strokeStyle = `rgba(${colour},${Math.max(0.05, alpha)})`;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // 3. Dish edge and core
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.995, 0, TAU);
    ctx.strokeStyle = `rgba(${palette.ring},${0.22 * glow})`;
    ctx.lineWidth = Math.max(1, radius / 200);
    ctx.stroke();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.07);
    g.addColorStop(0, `rgba(${palette.core},${0.5 * glow})`);
    g.addColorStop(1, `rgba(${palette.core},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.07, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // ---- Audio feature extraction (Web Audio) -------------------------------

  /** Pitch in Hz from a time-domain frame (YIN), or 0 when quiet or unvoiced. */
  function pitch(buf, sampleRate, threshold = 0.15) {
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    if (Math.sqrt(rms / n) < 0.01) return 0;
    const minLag = Math.floor(sampleRate / 400);
    const maxLag = Math.min(Math.floor(sampleRate / 70), Math.floor(n / 2));
    const w = n - maxLag;
    const cm = new Float32Array(maxLag + 2);
    let run = 0;
    cm[0] = 1;
    for (let tau = 1; tau <= maxLag + 1 && tau < n - w; tau++) {
      let d = 0;
      for (let i = 0; i < w; i++) { const x = buf[i] - buf[i + tau]; d += x * x; }
      run += d;
      cm[tau] = run ? (d * tau) / run : 1;
    }
    for (let tau = minLag; tau <= maxLag; tau++) {
      if (cm[tau] < threshold) {
        while (tau + 1 <= maxLag && cm[tau + 1] < cm[tau]) tau++;
        if (tau >= maxLag) return 0; // still falling at the edge: no clear period
        const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1];
        const shift = (a - 2 * b + c) ? (a - c) / (2 * (a - 2 * b + c)) : 0;
        return sampleRate / (tau + shift);
      }
    }
    return 0;
  }

  /**
   * Spectral centroid in Hz: where the energy in the voice sits, between
   * 80 Hz and 8 kHz. Takes an AnalyserNode's frequency data in decibels
   * (getFloatFrequencyData) or as bytes (getByteFrequencyData, mapped back to
   * decibels with the analyser's default -100 to -30 dB range).
   */
  function centroid(freq, sampleRate, minDb = -100, maxDb = -30) {
    const binHz = sampleRate / 2 / freq.length;
    const lo = Math.max(1, Math.floor(80 / binHz)), hi = Math.min(freq.length - 1, Math.ceil(8000 / binHz));
    const bytes = freq instanceof Uint8Array;
    let num = 0, den = 0;
    for (let i = lo; i <= hi; i++) {
      const db = bytes ? minDb + (freq[i] / 255) * (maxDb - minDb) : freq[i];
      if (!isFinite(db)) continue;
      const amp = Math.pow(10, db / 20);
      num += i * binHz * amp;
      den += amp;
    }
    return den ? num / den : 0;
  }

  function rmsOf(buf) {
    let s = 0;
    for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  }

  root.Cymatics = { target, createSmoother, draw, pitch, centroid, rmsOf, quantise, PALETTES };
})(typeof window !== 'undefined' ? window : globalThis);
