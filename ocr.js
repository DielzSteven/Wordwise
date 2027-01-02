// This file runs twice: on the page, and again in the background (a worker) so the page stays usable during a scan.
const PAGE = typeof document !== 'undefined';
if (!PAGE) importScripts('shapes.js'); // on the page, index.html loads it
const OCR = (() => {
  const canvas = (w = 1, h = 1) => {
    if (!PAGE) return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const N = 20,
    AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  //['bold 100px Arial','bold 100px Helvetica','bold 100px "Liberation Sans"','bold 100px Roboto','100px Arial','500 100px Montserrat','700 100px Montserrat','500 100px Poppins','600 100px "Avenir Next"','500 100px Futura'];
  const c1 = canvas(),
    c2 = canvas();
  let TPL = null;
  function bbox(L, W, x0, y0, x1, y1, thr) {
    let a = 1e9,
      b = 1e9,
      c = -1,
      d = -1;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        if (L[y * W + x] < thr) {
          if (x < a) a = x;
          if (x > c) c = x;
          if (y < b) b = y;
          if (y > d) d = y;
        }
    return c < 0 ? null : { x: a, y: b, w: c - a + 1, h: d - b + 1 };
  }
  function norm(L, W, b, thr) {
    c1.width = b.w;
    c1.height = b.h;
    const x1 = c1.getContext('2d');
    const id = x1.createImageData(b.w, b.h);
    for (let y = 0; y < b.h; y++)
      for (let x = 0; x < b.w; x++) {
        const v = L[(b.y + y) * W + b.x + x] < thr ? 0 : 255,
          i = (y * b.w + x) * 4;
        id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
        id.data[i + 3] = 255;
      }
    x1.putImageData(id, 0, 0);
    c2.width = c2.height = N;
    const x2 = c2.getContext('2d', { willReadFrequently: true });
    x2.fillStyle = '#fff';
    x2.fillRect(0, 0, N, N);
    x2.imageSmoothingEnabled = true;
    x2.imageSmoothingQuality = 'high';
    const s = (N - 2) / Math.max(b.w, b.h),
      w = b.w * s,
      h = b.h * s;
    x2.drawImage(c1, (N - w) / 2, (N - h) / 2, w, h);
    const d = x2.getImageData(0, 0, N, N).data,
      v = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) v[i] = 1 - d[i * 4] / 255;
    return { v, a: b.w / b.h };
  }
  // each line of letters in shapes.js: the letter, then a byte for width against height and two dots to a byte, 0 to 15 for how dark
  const unpack = list =>
    list
      .trim()
      .split('\n')
      .map(line => {
        const [ch, code] = line.split(' '),
          s = atob(code),
          v = new Float32Array(N * N);
        for (let i = 0; i < (N * N) / 2; i++) {
          const x = s.charCodeAt(1 + i);
          v[2 * i] = (x >> 4) / 15;
          v[2 * i + 1] = (x & 15) / 15;
        }
        return { ch, a: Math.exp((s.charCodeAt(0) - 128) / 40), v };
      });
  async function templates() {
    if (!TPL) TPL = unpack(SHAPES.letters);
    return TPL;
  }
  function classify(s, only) {
    return classifyD(s, only)[0];
  }
  // 5x5 summary of a 20x20 letter. Comparing summaries gives a misfit the full comparison can never beat, so most letters are skipped
  function coarse(v) {
    const q = new Float32Array(25);
    for (let i = 0; i < N * N; i++) q[((i / 80) | 0) * 5 + ((i % N) >> 2)] += v[i] / 4;
    return q;
  }
  function classifyD(s, only) {
    let best = '?',
      bd = 1e9;
    const a = s.v,
      qa = coarse(a),
      n = TPL.length,
      lb = new Float32Array(n);
    let first = -1;
    for (let k = 0; k < n; k++) {
      const t = TPL[k];
      if (only && !only.includes(t.ch)) {
        lb[k] = Infinity;
        continue;
      }
      const r = Math.log(s.a / t.a),
        qb = t.q || (t.q = coarse(t.v));
      let d = 30 * r * r;
      for (let i = 0; i < 25; i++) {
        const e = qa[i] - qb[i];
        d += e * e;
      }
      lb[k] = d;
      if (first < 0 || d < lb[first]) first = k;
    }
    const full = k => {
      const t = TPL[k],
        b = t.v,
        r = Math.log(s.a / t.a);
      let d = 30 * r * r;
      for (let i = 0; i < a.length && d < bd; i += 20)
        for (let j = i; j < i + 20; j++) {
          const e = a[j] - b[j];
          d += e * e;
        }
      if (d < bd) {
        bd = d;
        best = t.ch;
      }
    };
    if (first >= 0) full(first);
    for (let k = 0; k < n; k++) if (k !== first && lb[k] < bd + 0.01) full(k);
    return [best, bd];
  }
  // not sure of a letter: it fits no letter well, or the next-best letter fits nearly as well (U and V, O and Q…)
  // measured on your screenshots: letters read right fit under 25 and beat the next letter by 5 or more (O and Q are the closest)
  function unsure(ch, d, ch2, d2) {
    if (ch === '?') return true;
    const g = d2 - d;
    return d >= 30 || g < 4 || (g < 10 && d > 12);
  }
  function classifyD2(s) {
    const r = classifyD(s);
    if (r[0] === '?') return [r[0], r[1], '?', 1e9];
    const q = classifyD(s, AZ.replace(r[0], ''));
    return [r[0], r[1], q[0], q[1]];
  }
  function runs(p, gap) {
    const m = Math.max(...p),
      out = [];
    let s = -1,
      last = -9;
    for (let i = 0; i < p.length; i++)
      if (p[i] > 0) {
        if (s < 0 || i - last > gap + 1) {
          if (s >= 0) out.push([s, last]);
          s = i;
        }
        last = i;
      }
    if (s >= 0) out.push([s, last]);
    return out.map(([a, b]) => ({ a, b, ink: p.slice(a, b + 1).reduce((x, y) => x + y, 0) }));
  }
  // a blob of ink in the word list can hold several letters. Letters that only overlap (the A and T in PAT) are
  // pulled apart as separate shapes; letters that really touch (TT, RTY…) are cut where they read best.
  function glyphs(P, W, b, TT) {
    const w = b.w,
      h = b.h,
      lab = new Int32Array(w * h),
      st = [],
      tall = [];
    let id = 0;
    for (let p = 0; p < w * h; p++) {
      if (lab[p] || P[(b.y + ((p / w) | 0)) * W + b.x + (p % w)] >= TT) continue;
      id++;
      let x0 = w,
        x1 = -1,
        y0 = h,
        y1 = -1;
      st.push(p);
      lab[p] = id;
      while (st.length) {
        const q = st.pop(),
          x = q % w,
          y = (q / w) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        for (let dy = -1; dy < 2; dy++)
          for (let dx = -1; dx < 2; dx++) {
            const u = x + dx,
              v = y + dy;
            if (u < 0 || v < 0 || u >= w || v >= h) continue;
            const r = v * w + u;
            if (!lab[r] && P[(b.y + v) * W + b.x + u] < TT) {
              lab[r] = id;
              st.push(r);
            }
          }
      }
      if (y1 - y0 + 1 >= 0.6 * h) tall.push({ id, x0, x1 });
    }
    if (tall.length < 2) return cutUp(P, W, b, TT);
    // one letter with a hairline gap (a K's stem and arms) also looks like two shapes: keep it whole if it reads better that way
    if (w < 1.1 * h) {
      const one = classifyD(norm(P, W, b, TT));
      let d = 0;
      for (const t of tall) {
        const m = new Float32Array(w * h).fill(255);
        for (let p = 0; p < w * h; p++) if (lab[p] === t.id) m[p] = 0;
        d += classifyD(norm(m, w, bbox(m, w, 0, 0, w, h, 128), 128))[1] + 8;
      }
      if (one[1] + 8 <= d) return one[0];
    }
    return tall
      .sort((a, c) => a.x0 + a.x1 - c.x0 - c.x1)
      .map(t => {
        const m = new Float32Array(w * h).fill(255);
        for (let p = 0; p < w * h; p++)
          if (lab[p] === t.id) m[p] = P[(b.y + ((p / w) | 0)) * W + b.x + (p % w)];
        return cutUp(m, w, bbox(m, w, 0, 0, w, h, TT), TT);
      })
      .join('');
  }
  function cutUp(P, W, b, TT) {
    const one = classifyD(norm(P, W, b, TT)),
      w = b.w,
      h = b.h;
    if (w < 1.05 * h) return one[0];
    const col = [];
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let y = b.y; y < b.y + h; y++) if (P[y * W + b.x + x] < TT) n++;
      col.push(n);
    }
    // places worth cutting: thin spots, thinnest first, spaced out so long blobs stay quick
    const gap = Math.max(1, Math.round(h / 16)),
      cuts = [0, w];
    for (const x of col
      .map((n, x) => x)
      .filter(x => x > 0.12 * h && x < w - 0.12 * h && col[x] <= 0.5 * h)
      .sort((p, q) => col[p] - col[q]))
      if (cuts.every(c => Math.abs(c - x) >= gap)) cuts.push(x);
    cuts.sort((p, q) => p - q);
    // best way to split the whole blob: total misfit of the letters, plus a charge for each letter and for ink cut through
    const best = [{ d: 0, s: '', m: 0 }];
    for (let j = 1; j < cuts.length; j++) {
      best[j] = null;
      for (let i = 0; i < j; i++) {
        const pw = cuts[j] - cuts[i];
        if (!best[i] || pw < 0.12 * h || pw > 1.8 * h) continue;
        const q = bbox(P, W, b.x + cuts[i], b.y, b.x + cuts[j], b.y + h, TT);
        if (!q || q.h < 0.6 * h) continue;
        const r = classifyD(norm(P, W, q, TT)),
          d = best[i].d + r[1] + 8 + (cuts[j] < w ? (20 * col[cuts[j]]) / h : 0);
        if (!best[j] || d < best[j].d) best[j] = { d, s: best[i].s + r[0], n: (best[i].n || 0) + 1 };
      }
    }
    const z = best[cuts.length - 1];
    return z && z.n > 1 && (w > 1.8 * h || z.d < one[1] + 8) ? z.s : one[0];
  }
  function lightPanel(D, W, H) {
    const L = new Float32Array(W * H),
      br = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const r = D[i * 4],
        g = D[i * 4 + 1],
        b = D[i * 4 + 2];
      L[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      br[i] = L[i] > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 45 ? 1 : 0;
    }
    // largest bright panel = the grid
    const lab = new Int32Array(W * H),
      st = new Int32Array(W * H);
    let id = 0,
      grid = null;
    for (let p = 0; p < W * H; p++) {
      if (!br[p] || lab[p]) continue;
      id++;
      let n = 0,
        top = 0,
        x0 = 1e9,
        y0 = 1e9,
        x1 = -1,
        y1 = -1;
      st[top++] = p;
      lab[p] = id;
      while (top) {
        const q = st[--top],
          x = q % W,
          y = (q - x) / W;
        n++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        for (const r of [q - 1, q + 1, q - W, q + W]) {
          if (r < 0 || r >= W * H || lab[r] || !br[r]) continue;
          if ((r === q - 1 && x === 0) || (r === q + 1 && x === W - 1)) continue;
          lab[r] = id;
          st[top++] = r;
        }
      }
      const w = x1 - x0 + 1,
        h = y1 - y0 + 1;
      if (w > 0.4 * W && n / (w * h) > 0.5 && (!grid || w * h > grid.w * grid.h))
        grid = { id, x: x0, y: y0, w, h };
    }
    if (!grid) throw new Error('No letter grid found');
    // mask everything outside the grid panel
    const G = new Float32Array(W * H).fill(255);
    for (let y = grid.y; y < grid.y + grid.h; y++) {
      let a = -1,
        b = -1;
      for (let x = grid.x; x < grid.x + grid.w; x++)
        if (lab[y * W + x] === grid.id) {
          if (a < 0) a = x;
          b = x;
        }
      if (a >= 0)
        for (let x = a; x <= b; x++) {
          const i = y * W + x,
            r = D[i * 4],
            gg = D[i * 4 + 1],
            bb = D[i * 4 + 2];
          // a strongly coloured, not dark pixel is a found-word highlight (a blue bar over a whole row), not ink: letters are dark
          G[i] = L[i] > 80 && Math.max(r, gg, bb) - Math.min(r, gg, bb) > 110 ? 255 : L[i];
        }
    }
    for (let x = grid.x; x < grid.x + grid.w; x++) {
      let a = -1,
        b = -1;
      for (let y = grid.y; y < grid.y + grid.h; y++)
        if (lab[y * W + x] === grid.id) {
          if (a < 0) a = y;
          b = y;
        }
      for (let y = grid.y; y < grid.y + grid.h; y++) if (y < a || y > b) G[y * W + x] = 255;
    }
    const T = 130,
      px = new Array(W).fill(0),
      py = new Array(H).fill(0);
    for (let y = grid.y; y < grid.y + grid.h; y++)
      for (let x = grid.x; x < grid.x + grid.w; x++) if (G[y * W + x] < T) py[y]++;
    const keep = r => {
      const m = Math.max(...r.map(z => z.ink));
      return r.filter(z => z.ink > 0.08 * m);
    };
    const med = a => {
      const b = a.slice().sort((x, y) => x - y);
      return b[b.length >> 1];
    };
    // letter rows have similar height and ink; drop decorations (snow, trees) that leak into the panel
    let rows = keep(runs(py, 2));
    if (rows.length > 2) {
      const mh = med(rows.map(r => r.b - r.a + 1)),
        mi = med(rows.map(r => r.ink));
      rows = rows.filter(r => {
        const h = r.b - r.a + 1;
        return h > 0.55 * mh && h < 1.6 * mh && r.ink > 0.3 * mi;
      });
    }
    // columns measured only inside the letter rows
    for (const r of rows)
      for (let y = r.a; y <= r.b; y++)
        for (let x = grid.x; x < grid.x + grid.w; x++) if (G[y * W + x] < T) px[x]++;
    let cols = keep(runs(px, 2));
    let clear = 0;
    const ds = [],
      d2 = [];
    const grows = rows.map(r =>
      cols
        .map(c => {
          const b = bbox(G, W, c.a, r.a, c.b + 1, r.b + 1, T);
          if (!b) {
            ds.push(1e9);
            d2.push(['?', 1e9]);
            return '?';
          }
          const z = classifyD2(norm(G, W, b, T));
          ds.push(z[1]);
          d2.push([z[2], z[3]]);
          if (z[1] < GOOD) clear++;
          return z[0];
        })
        .join(''),
    );
    if (!rows.length || !cols.length) throw new Error('No letters found');
    // word list: the light panel just above the grid
    // limit it to the grid's letter span (plus a little), so background at the screen edges is ignored
    const pit = cols.length > 1 ? (cols[cols.length - 1].a - cols[0].a) / (cols.length - 1) : 40;
    const XA = Math.max(grid.x, Math.round(cols[0].a - 0.25 * pit)),
      XB = Math.min(grid.x + grid.w, Math.round(cols[cols.length - 1].b + 0.25 * pit));
    const lf = y => {
      let n = 0;
      for (let x = XA; x < XB; x++) if (L[y * W + x] > 110) n++;
      return n / (XB - XA);
    };
    // a line full of T's is mostly ink across the crossbars: step over a short dip like that, but stop at a real edge
    const dip = Math.max(3, Math.round(0.008 * W));
    let y = grid.y - 1,
      wb = 0,
      wt = 0;
    // a strip too thin to hold a word (the soft edge or shadow of the grid panel) isn't the word list: look above it
    while (y > 0 && wb - wt < 0.015 * H) {
      while (y > 0 && lf(y) < 0.5 && grid.y - y < 0.15 * H) y--;
      if (lf(y) < 0.5) break;
      wb = y;
      while (y > 0) {
        if (lf(y) >= 0.5) {
          y--;
          continue;
        }
        let k = 0;
        while (k <= dip && y - k > 0 && lf(y - k) < 0.5 && lf(y - k) >= 0.25) k++;
        if (k && k <= dip && lf(y - k) >= 0.5) y -= k;
        else break;
      }
      wt = y + 1;
    }
    const words = [],
      boxes = [];
    if (wb - wt > 10) {
      const P = new Float32Array(W * H).fill(255);
      for (let y = wt; y <= wb; y++) {
        let a = -1,
          b = -1;
        for (let x = XA; x < XB; x++)
          if (L[y * W + x] > 110) {
            if (a < 0) a = x;
            b = x;
          }
        if (a >= 0) for (let x = a; x <= b; x++) P[y * W + x] = L[y * W + x];
      }
      // ink cutoff adapts to the text colour (dark ink on a panel, or pale pink on white pills)
      const pv = [];
      for (let y = wt; y <= wb; y += 2)
        for (let x = XA; x < XB; x += 2) {
          const v = P[y * W + x];
          if (v < 255) pv.push(v);
        }
      pv.sort((a, b) => a - b);
      const dk = pv[Math.floor(pv.length * 0.01)] || 0,
        bg = pv[pv.length >> 1] || 255;
      const TT = Math.max(100, Math.min(175, dk + 0.5 * (bg - dk))),
        qy = new Array(H).fill(0);
      for (let y = wt; y <= wb; y++) for (let x = XA; x < XB; x++) if (P[y * W + x] < TT) qy[y]++;
      const lns = keep(runs(qy, 2)).filter(l => l.b - l.a >= 5),
        lmh = lns.length ? med(lns.map(l => l.b - l.a + 1)) : 0;
      for (const ln of lns) {
        const h = ln.b - ln.a + 1;
        if (h < 0.6 * lmh || h > 1.8 * lmh) continue;
        const qx = new Array(W).fill(0);
        for (let y = ln.a; y <= ln.b; y++) for (let x = XA; x < XB; x++) if (P[y * W + x] < TT) qx[x]++;
        let cur = '',
          prev = null,
          from = 0;
        const add = () => {
          words.push(cur);
          boxes.push({ x: from, y: ln.a, w: prev - from + 1, h });
        };
        for (const r of runs(qx, 1)) {
          const b = bbox(P, W, r.a, ln.a, r.b + 1, ln.b + 1, TT);
          if (!b || b.h < 0.45 * h) continue;
          if (prev !== null) {
            const g = r.a - prev;
            if (g > 0.9 * h) {
              add();
              cur = '';
            } else if (g > 0.47 * h) cur += ' ';
          }
          if (!cur) from = r.a;
          cur += glyphs(P, W, b, TT);
          prev = r.b;
        }
        if (cur) add();
      }
    }
    const n = rows.length * cols.length,
      mid = r => (r.a + r.b) / 2,
      hp = pit / 2;
    return {
      rows: grows,
      n,
      clear,
      ds,
      d2,
      words: words.map((w, i) => ({ w: w.trim(), b: boxes[i] })).filter(o => o.w),
      x0: mid(cols[0]) - hp,
      x1: mid(cols[cols.length - 1]) + hp,
      y0: rows[0].a - 0.4 * hp,
      y1: rows[rows.length - 1].b + 0.4 * hp,
    };
  }
  // ---- any colours: find the grid and words by shape, not brightness ----
  // Games change their colours often, so this reader never asks "is it light?". It looks for letter-sized shapes that
  // stand out from whatever is right around them (darker or lighter, in any colour channel), sitting in even rows and columns.
  const GOOD = 32; // a letter whose misfit is under this was read clearly
  const median = a => {
    const b = a.slice().sort((x, y) => x - y);
    return b[b.length >> 1];
  };
  // the picture as plain numbers: brightness first, then red, green, blue; odd views are flipped so letters are always the darker part.
  // views 8 and up look at a smaller area around each point, for small pills on a very different background
  function views(D, W, H) {
    const N = W * H,
      memo = [];
    return k => {
      if (memo[k]) return memo[k];
      const c = (k & 7) >> 1,
        inv = k & 1,
        A = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const p = i * 4,
          v = c ? D[p + c - 1] : 0.299 * D[p] + 0.587 * D[p + 1] + 0.114 * D[p + 2];
        A[i] = inv ? 255 - v : v;
      }
      // shapes clearly darker than the area around them, judged by how much that area varies (so a pill's edge isn't ink)
      const r = Math.round((k > 7 ? 0.014 : 0.035) * W),
        w1 = W + 1,
        S = new Float64Array(w1 * (H + 1)),
        Q = new Float64Array(w1 * (H + 1)),
        m = new Uint8Array(N);
      for (let y = 0; y < H; y++) {
        let s = 0,
          q = 0;
        for (let x = 0; x < W; x++) {
          const v = A[y * W + x],
            i = (y + 1) * w1 + x + 1;
          s += v;
          q += v * v;
          S[i] = S[i - w1] + s;
          Q[i] = Q[i - w1] + q;
        }
      }
      for (let y = 0; y < H; y++) {
        const a = Math.max(0, y - r) * w1,
          b = Math.min(H, y + r + 1) * w1;
        for (let x = 0; x < W; x++) {
          const l = Math.max(0, x - r),
            e = Math.min(W, x + r + 1),
            n = ((b - a) / w1) * (e - l),
            u = (S[b + e] - S[a + e] - S[b + l] + S[a + l]) / n,
            d = u - A[y * W + x];
          if (d < 9) continue;
          const z = (Q[b + e] - Q[a + e] - Q[b + l] + Q[a + l]) / n - u * u;
          if (d * d > 0.49 * z) m[y * W + x] = 1;
        }
      }
      const cs = [],
        st = new Int32Array(N);
      for (let p = 0; p < N; p++) {
        if (m[p] !== 1) continue;
        let top = 0,
          n = 0,
          x0 = W,
          x1 = 0,
          y0 = H,
          y1 = 0;
        st[top++] = p;
        m[p] = 2;
        while (top) {
          const q = st[--top],
            x = q % W,
            y = (q - x) / W;
          n++;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          if (x > 0 && m[q - 1] === 1) {
            m[q - 1] = 2;
            st[top++] = q - 1;
          }
          if (x < W - 1 && m[q + 1] === 1) {
            m[q + 1] = 2;
            st[top++] = q + 1;
          }
          if (y > 0 && m[q - W] === 1) {
            m[q - W] = 2;
            st[top++] = q - W;
          }
          if (y < H - 1 && m[q + W] === 1) {
            m[q + W] = 2;
            st[top++] = q + W;
          }
        }
        const w = x1 - x0 + 1,
          h = y1 - y0 + 1;
        if (
          h > 0.011 * W &&
          h < 0.11 * W &&
          w < 12 * h &&
          w > 0.08 * h &&
          n > 0.1 * w * h &&
          !(n > 0.88 * w * h && w > 0.6 * h)
        )
          cs.push({ x: x0, y: y0, w, h, n, cx: x0 + w / 2, cy: y0 + h / 2 });
      }
      return (memo[k] = { A, cs });
    };
  }
  // redraw one shape in black on white, cutting halfway between its own colour and the colour right around it
  function redraw(A, W, H, c) {
    if ('m' in c) return c;
    const x0 = Math.max(0, c.x - 2),
      y0 = Math.max(0, c.y - 2),
      x1 = Math.min(W, c.x + c.w + 2),
      y1 = Math.min(H, c.y + c.h + 2),
      w = x1 - x0,
      h = y1 - y0,
      ins = [],
      rim = [];
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        (x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1 ? rim : ins).push(A[y * W + x]);
    ins.sort((p, q) => p - q);
    const t = (ins[Math.floor(ins.length * 0.06)] + median(rim)) / 2,
      m = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) m[y * w + x] = A[(y + y0) * W + x + x0] < t ? 0 : 255;
    c.m = m;
    c.mw = w;
    c.b = bbox(m, w, 0, 0, w, h, 128);
    return c;
  }
  // the likeliest letter heights in a set of shapes
  function heights(cs) {
    const n = {};
    for (const c of cs) {
      const k = Math.round(Math.log(c.h) / 0.08);
      n[k] = (n[k] || 0) + 1;
    }
    return Object.keys(n)
      .map(k => [Math.exp(k * 0.08), (n[k] || 0) + (n[+k + 1] || 0) + (n[+k - 1] || 0)])
      .filter(z => z[1] >= 6)
      .sort((a, b) => b[1] - a[1])
      .map(z => z[0]);
  }
  function inRows(cs, h) {
    const s = cs.slice().sort((a, b) => a.cy - b.cy),
      rows = [];
    for (const c of s) {
      const r = rows[rows.length - 1];
      if (r && c.cy - r.y < 0.4 * h) {
        r.c.push(c);
        r.y = r.c.reduce((t, q) => t + q.cy, 0) / r.c.length;
      } else rows.push({ y: c.cy, c: [c] });
    }
    for (const r of rows) r.c.sort((a, b) => a.cx - b.cx);
    return rows;
  }
  // evenly spaced positions that the most values sit on, e.g. the centres of the columns
  function ladder(v, step, tol) {
    let best = null;
    for (const s of v) {
      let a = s,
        b = s,
        hit = 0;
      const near = t => {
          const z = v.filter(q => Math.abs(q - t) < tol * step);
          return z.length ? median(z) : null;
        },
        out = [s];
      for (const dir of [-1, 1]) {
        let t = s,
          miss = 0;
        const add = [];
        while (miss < 2) {
          const q = near(t + dir * step);
          if (q === null) {
            miss++;
            t += dir * step;
            add.push(t);
          } else {
            miss = 0;
            t = q;
            add.push(t);
          }
        }
        while (miss--) add.pop();
        if (dir < 0) out.unshift(...add.reverse());
        else out.push(...add);
      }
      hit = v.filter(q => out.some(t => Math.abs(q - t) < tol * step)).length;
      if (!best || hit > best.hit) best = { hit, at: out };
    }
    return best ? best.at : [];
  }
  // read one square of the grid on its own: whatever doesn't match the colour at the square's edge is the letter
  function square(A, W, H, cx, cy, rx, ry, h) {
    const x0 = Math.max(0, Math.round(cx - rx)),
      y0 = Math.max(0, Math.round(cy - ry)),
      x1 = Math.min(W, Math.round(cx + rx)),
      y1 = Math.min(H, Math.round(cy + ry)),
      w = x1 - x0,
      hh = y1 - y0,
      n = w * hh;
    if (w < 6 || hh < 6) return null;
    const hist = new Float64Array(256);
    let sum = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const v = Math.max(0, Math.min(255, Math.round(A[y * W + x])));
        hist[v]++;
        sum += v;
      }
    let a = 0,
      sa = 0,
      t = 0,
      bv = 0;
    for (let v = 0; v < 256; v++) {
      a += hist[v];
      sa += v * hist[v];
      if (!a || a === n) continue;
      const d = sa / a - (sum - sa) / (n - a),
        z = a * (n - a) * d * d;
      if (z > bv) {
        bv = z;
        t = v;
      }
    }
    const dark = new Uint8Array(n);
    let mid = 0,
      mn = 0;
    for (let y = 0; y < hh; y++)
      for (let x = 0; x < w; x++) {
        const d = A[(y + y0) * W + x + x0] <= t ? 1 : 0;
        dark[y * w + x] = d;
        if (Math.abs(x - w / 2) < 0.36 * w && Math.abs(y - hh / 2) < 0.42 * hh) {
          mid += d;
          mn++;
        }
      }
    // the letter covers less than half of the middle of its square
    const ink = mid < mn / 2 ? 1 : 0,
      cs = comps(
        dark.map(d => (d === ink ? 1 : 0)),
        w,
        hh,
        0,
        0,
        w,
        hh,
      ),
      c = cs.out
        .filter(
          c =>
            c.h > 0.75 * h &&
            c.h < 1.35 * h &&
            Math.abs(c.x + c.w / 2 - w / 2) < 0.25 * w &&
            Math.abs(c.y + c.h / 2 - hh / 2) < 0.25 * hh,
        )
        .sort((p, q) => q.n - p.n)[0];
    if (!c) return null;
    const m = new Float32Array(n).fill(255);
    for (let i = 0; i < n; i++) if (cs.lab[i] === c.id) m[i] = 0;
    return classifyD2(norm(m, w, c, 128));
  }
  function anyGrid(view, W, H) {
    let best = null;
    for (let k = 0; k < 8; k++) {
      const { A, cs } = view(k);
      const one = cs.filter(c => c.w < 1.8 * c.h);
      for (const h of heights(one).slice(0, 8)) {
        const S = one.filter(c => Math.abs(c.h - h) < 0.2 * h);
        // rows of separate letters: in a grid they sit well apart, in a word they're close together
        const rows = inRows(S, h)
          .map(r => {
            const g = r.c
              .slice(1)
              .map((c, i) => c.cx - r.c[i].cx)
              .filter(d => d > 0.5 * h)
              .sort((a, b) => a - b);
            return { ...r, p: g.length ? g[Math.floor(g.length * 0.4)] : 0 };
          })
          .filter(r => r.c.length >= 3 && r.p > 1.12 * h && r.p < 7 * h);
        if (rows.length < 3) continue;
        const p = median(rows.map(r => r.p)),
          R = rows.filter(r => Math.abs(r.p - p) < 0.15 * p);
        if (R.length < 3) continue;
        const gy = R.slice(1)
            .map((r, i) => r.y - R[i].y)
            .sort((a, b) => a - b),
          q = gy[Math.floor(gy.length * 0.4)];
        if (q < 1.1 * h) continue;
        const X = ladder(
            R.flatMap(r => r.c.map(c => c.cx)),
            p,
            0.22,
          ),
          Y0 = ladder(
            R.map(r => r.y),
            q,
            0.2,
          );
        if (X.length < 3 || Y0.length < 3) continue;
        const at = (L, x, y, hh) => {
          let z = null;
          for (const c of L)
            if (
              Math.abs(c.cx - x) < 0.3 * p &&
              Math.abs(c.cy - y) < 0.3 * q &&
              c.h > 0.75 * hh &&
              c.h < 1.35 * hh &&
              (!z || c.n > z.n)
            )
              z = c;
          return z;
        };
        // keep only the rows and columns that really hold letters
        const has = Y0.map(y => X.map(x => !!(at(one, x, y, h) || at(view(k ^ 1).cs, x, y, h)))),
          Y = Y0.filter((y, i) => has[i].filter(Boolean).length >= 0.5 * X.length),
          XX = X.filter((x, j) => has.filter(r => r[j]).length >= 0.3 * Y.length);
        if (Y.length < 3 || XX.length < 3 || (best && Y.length * XX.length < best.score)) continue;
        let good = 0,
          bad = 0;
        const ds = [],
          d2 = [];
        const text = Y.map(y =>
          XX.map(x => {
            let c = at(one, x, y, h),
              v = k;
            // a letter on a highlighted word can be lighter when the rest are darker
            if (!c) {
              c = at(view(k ^ 1).cs, x, y, h);
              v = k ^ 1;
            }
            let r = null;
            if (c) {
              redraw(view(v).A, W, H, c);
              if (c.b) r = c.one || (c.one = classifyD2(norm(c.m, c.mw, c.b, 128)));
            }
            if (!r || r[1] >= GOOD) {
              const z = square(view(0).A, W, H, x, y, 0.44 * p, 0.44 * q, h);
              if (z && (!r || z[1] < r[1])) r = z;
            }
            if (!r) {
              bad++;
              ds.push(1e9);
              d2.push(['?', 1e9]);
              return '?';
            }
            ds.push(r[1]);
            d2.push([r[2], r[3]]);
            r[1] < GOOD * 1.6 ? good++ : bad++;
            return r[0];
          }).join(''),
        );
        const n = Y.length * XX.length,
          score = good - 2 * bad;
        if (score > 0 && (!best || score > best.score))
          best = {
            rows: text,
            score,
            n,
            ds,
            d2,
            h,
            p,
            q,
            x0: XX[0] - p / 2,
            x1: XX[XX.length - 1] + p / 2,
            y0: Y[0] - q / 2,
            y1: Y[Y.length - 1] + q / 2,
          };
      }
      // every letter read clearly: no need to try other colour channels
      if (best && best.n >= 25 && best.score >= 0.97 * best.n) break;
    }
    return best;
  }
  // the end of a pill can look like an extra I or J beside a word
  function trimEnds(o, fit) {
    if (fit(o.w) < 1)
      for (const z of [o.w.replace(/ .$/, ''), o.w.replace(/^. /, '')])
        if (z !== o.w && fit(z) === 1) {
          o.w = z;
          break;
        }
    return o;
  }
  // how well a word fits the grid: 1 = it's there, part marks for a long word with a letter or two misread
  function fitter(rows) {
    const R = rows.length,
      at = (r, c) => (r >= 0 && r < R ? rows[r][c] || '' : ''),
      DD = [
        [0, 1],
        [1, 0],
        [1, 1],
        [-1, 1],
        [0, -1],
        [-1, 0],
        [-1, -1],
        [1, -1],
      ],
      memo = {};
    return w => {
      const k = w.replace(/[^A-Z?]/g, ''),
        n = k.length;
      if (n < 3) return 0;
      if (k in memo) return memo[k];
      let m = n;
      for (let r = 0; r < R && m; r++)
        for (let c = 0; c < rows[r].length && m; c++)
          for (const [a, b] of DD) {
            if (!at(r + (n - 1) * a, c + (n - 1) * b)) continue;
            let d = 0;
            for (let i = 0; i < n && d < m; i++) if (at(r + i * a, c + i * b) !== k[i]) d++;
            if (d < m) m = d;
          }
      return (memo[k] = m === 0 ? 1 : n >= 5 && m <= Math.floor(n / 4) ? 0.6 : 0);
    };
  }
  const listScore = (ws, fit) => ws.reduce((t, w) => t + (fit(w) || -0.25), 0);
  function anyWords(view, W, H, g, fit) {
    let best = null;
    const all = [];
    // word lists sit close to the grid; adverts and logos further off are skipped
    const outside = c =>
      (c.cy < g.y0 || c.cy > g.y1 || c.cx < g.x0 || c.cx > g.x1) &&
      c.cy > g.y0 - 0.3 * H &&
      c.cy < g.y1 + 0.3 * H;
    for (const k of [0, 1, 8, 9, 2, 3, 4, 5, 6, 7]) {
      const { A, cs } = view(k),
        out = cs.filter(outside);
      for (const h of heights(out).slice(0, 6)) {
        const S = out.filter(c => c.h > 0.8 * h && c.h < 1.3 * h);
        const lines = inRows(S, h)
          .map(r => {
            const ws = [];
            let cur = null;
            for (const c of r.c.slice().sort((a, b) => a.x - b.x)) {
              if (cur && c.x - cur.x1 < 0.9 * h) {
                cur.c.push(c);
                cur.x1 = Math.max(cur.x1, c.x + c.w);
              } else ws.push((cur = { c: [c], x0: c.x, x1: c.x + c.w }));
            }
            return { y: r.y, ws: ws.filter(w => w.x1 - w.x0 > 1.2 * h) };
          })
          .filter(l => l.ws.length);
        for (const l of lines) {
          for (const w of l.ws) {
            let s = '',
              e = null;
            for (const c of w.c) {
              redraw(A, W, H, c);
              if (!c.b) continue;
              if (e !== null && c.x - e > 0.47 * h) s += ' ';
              s += c.s || (c.s = glyphs(c.m, c.mw, c.b, 128));
              e = Math.max(e || 0, c.x + c.w);
            }
            const ys = w.c.map(c => c.y),
              ye = w.c.map(c => c.y + c.h);
            Object.assign(w, {
              w: s.trim(),
              b: { x: w.x0, y: Math.min(...ys), w: w.x1 - w.x0, h: Math.max(...ye) - Math.min(...ys) },
            });
            w.f = fit(trimEnds(w, fit).w);
            if (/^. | .$/.test(w.w) && w.w.length < 6) w.f = 0;
          }
          // three letters can match by luck, so they count for half
          l.f = l.ws.reduce((t, w) => t + w.f * (w.w.replace(/[^A-Z]/g, '').length > 3 ? 1 : 0.5), 0);
          l.ok = l.f >= 0.5 * l.ws.length;
        }
        // the word list is the block of lines whose words are in the grid; titles, scores and adverts aren't
        let run = [],
          runs = [];
        for (const l of lines) {
          if (!l.ok) continue;
          const z = run[run.length - 1];
          if (z && l.y - z.y > 6 * h) {
            runs.push(run);
            run = [];
          }
          run.push(l);
        }
        runs.push(run);
        for (const r of runs) {
          if (!r.length) continue;
          const a = r[0].y,
            b = r[r.length - 1].y,
            gap = r.length > 1 ? Math.min(...r.slice(1).map((l, i) => l.y - r[i].y)) : 2 * h;
          // a line that fits poorly still counts if it's inside the block or directly under it (a title sits above)
          const blk = lines.filter(
            l => l.y >= a && (l.y <= b || (l.f > 0 && l.y - b < 1.15 * gap && l.y < g.y0)),
          );
          const ws = blk.flatMap(l => {
              const every = l.ws.every(w => w.f === 1);
              return l.ws
                .filter(w => w.w.replace(/[^A-Z]/g, '').length > 2)
                .map(w => Object.assign(w, { every }));
            }),
            sc = listScore(
              ws.map(w => w.w),
              fit,
            );
          all.push({ ws, sc, a: a - 0.7 * h, b: blk[blk.length - 1].y + 0.7 * h, h });
          if (!best || sc > best.sc) best = all[all.length - 1];
        }
      }
      if (
        best &&
        k > 1 &&
        k & 1 &&
        best.ws.length > 2 &&
        (best.ws.every(w => w.f === 1) || (k > 7 && best.ws.length > 4 && best.sc > 0.8 * best.ws.length))
      )
        break;
    }
    if (!best || best.sc <= 0) return null;
    // words in another colour (already found, or every pill different) come from the other views
    const L = best.ws.slice();
    for (const o of all)
      for (const w of o.ws) {
        const y = w.b.y + w.b.h / 2;
        if (w.f < 1 || w.b.h < 0.75 * best.h || w.b.h > 1.45 * best.h || /(^| ). ?.?$|^. /.test(w.w))
          continue;
        // above or below the block, only take a line that fits completely (a title rarely does)
        if ((y < best.a || y > best.b) && !(w.every && y > best.a - 2 * best.h && y < best.b + 2 * best.h))
          continue;
        const hit = L.filter(
          v =>
            v.b.x < w.b.x + w.b.w && w.b.x < v.b.x + v.b.w && Math.abs(v.b.y + v.b.h / 2 - y) < 0.6 * w.b.h,
        );
        if (!hit.length) L.push(w);
        else if (
          hit.every(v => v.f < 1 || w.w.length > v.w.length) &&
          (hit.length < 2 || w.w.length >= hit.reduce((t, v) => t + v.w.length, 0))
        ) {
          L[L.indexOf(hit[0])] = w;
          for (const v of hit.slice(1)) L.splice(L.indexOf(v), 1);
        }
      }
    L.sort((a, b) =>
      Math.abs(a.b.y + a.b.h / 2 - b.b.y - b.b.h / 2) > 0.6 * a.b.h ? a.b.y - b.b.y : a.b.x - b.b.x,
    );
    // drop smudges read as the same letter over and over (WWW)
    return L.filter(w => w.w && (w.f || new Set(w.w.replace(/ /g, '')).size > 2));
  }
  async function read(file) {
    await templates();
    const img = await createImageBitmap(file);
    const sc = Math.min(1, 1400 / img.width),
      W = Math.round(img.width * sc),
      H = Math.round(img.height * sc);
    const cv = canvas(W, H),
      cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    if (img.close) img.close();
    const D = cx.getImageData(0, 0, W, H).data,
      view = views(D, W, H);
    // quick way first: dark letters on a light panel. If anything looks off, read it again by shape and keep the better result
    let g = null;
    try {
      g = lightPanel(D, W, H);
    } catch (e) {}
    if (!g || g.rows.length < 2 || g.rows[0].length < 3 || g.clear < g.n) {
      const a = anyGrid(view, W, H);
      // both ways found the same grid: swap in a letter only where the first reading was doubtful and the second is much clearer. Otherwise keep the grid with more clear letters
      if (a && g && a.rows.length === g.rows.length && a.rows[0].length === g.rows[0].length) {
        const c = g.rows[0].length;
        const tk = (y, x) => g.ds[y * c + x] >= GOOD && a.ds[y * c + x] < 0.6 * g.ds[y * c + x];
        const nd = g.ds.slice(),
          n2 = (g.d2 || []).slice();
        g.rows.forEach((r, y) =>
          [...r].forEach((ch, x) => {
            if (tk(y, x)) {
              nd[y * c + x] = a.ds[y * c + x];
              if (a.d2) n2[y * c + x] = a.d2[y * c + x];
            }
          }),
        );
        g.rows = g.rows.map((r, y) => [...r].map((ch, x) => (tk(y, x) ? a.rows[y][x] : ch)).join(''));
        g.ds = nd;
        g.d2 = n2;
      } else if (
        a &&
        (!g ||
          a.ds.filter(d => d < GOOD).length - 2 * a.ds.filter(d => d >= GOOD).length >
            g.clear - 2 * (g.n - g.clear))
      )
        g = { ...a, words: g ? g.words : [] };
    }
    if (!g) throw new Error('No letter grid found');
    const fit = fitter(g.rows);
    let list = g.words.map(o => trimEnds(o, fit));
    // re-reading the whole list another way is slow (half a minute on some phones). Skip it when just one word is off by a letter: the page fixes that spelling to the grid and asks you to check it
    const off = list.filter(o => fit(o.w) !== 1),
      near = list.length >= 5 && off.length === 1 && fit(off[0].w) > 0;
    if (!near && (list.length < 3 || off.length)) {
      const a = anyWords(view, W, H, g, fit);
      if (
        a &&
        listScore(
          a.map(o => o.w),
          fit,
        ) >
          listScore(
            list.map(o => o.w),
            fit,
          )
      )
        list = a;
    }
    // a small cut-out of word i from the screenshot, so a doubtful word can be checked by eye
    const cut = i => {
      const b = list[i].b,
        m = Math.round(0.35 * b.h),
        x = Math.max(0, b.x - m),
        y = Math.max(0, b.y - m),
        w = Math.min(W - x, b.w + 2 * m),
        h = Math.min(H - y, b.h + 2 * m),
        c = canvas(w, h);
      c.getContext('2d').drawImage(cv, x, y, w, h, 0, 0, w, h);
      return c;
    };
    const out = { grid: g.rows.join('\n'), words: list.map(o => o.w) };
    {
      const C = g.rows[0].length;
      out.soft = [];
      out.cells = (g.ds || []).map((d, i) => {
        const ch = g.rows[(i / C) | 0][i % C],
          q = (g.d2 || [])[i] || ['?', 1e9];
        return [ch, Math.round(d), q[0], Math.round(q[1])];
      });
      out.cells.forEach((c, i) => {
        if (unsure(c[0], c[1], c[2], c[3])) out.soft.push(i);
      });
    }
    if (PAGE) return { ...out, pic: i => cut(i).toDataURL('image/jpeg', 0.8) };
    // in the background, only make the cut-outs that can be needed: words that aren't in the grid exactly as read
    out.pics = await Promise.all(
      list.map(async (o, i) => {
        if (fit(o.w) === 1) return '';
        const a = new Uint8Array(
          await (await cut(i).convertToBlob({ type: 'image/jpeg', quality: 0.8 })).arrayBuffer(),
        );
        return 'data:image/jpeg;base64,' + btoa(String.fromCharCode(...a));
      }),
    );
    return out;
  }

  // ---- letter dice screenshot: dice letters + board (rows, bonus squares, filled rows) ----
  function comps(mask, W, H, x0, y0, x1, y1) {
    const lab = new Int32Array(W * H),
      st = [],
      out = [];
    let id = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const p = y * W + x;
        if (!mask[p] || lab[p]) continue;
        id++;
        let n = 0,
          a = x,
          b = y,
          c = x,
          d = y;
        st.push(p);
        lab[p] = id;
        while (st.length) {
          const q = st.pop(),
            qx = q % W,
            qy = (q - qx) / W;
          n++;
          if (qx < a) a = qx;
          if (qx > c) c = qx;
          if (qy < b) b = qy;
          if (qy > d) d = qy;
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const nx = qx + dx,
              ny = qy + dy;
            if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1) continue;
            const r = ny * W + nx;
            if (mask[r] && !lab[r]) {
              lab[r] = id;
              st.push(r);
            }
          }
        }
        out.push({ id, n, x: a, y: b, w: c - a + 1, h: d - b + 1 });
      }
    return { out, lab };
  }
  // digits for the scores at the top, drawn at run time from the phone's own fonts
  let DGT = null;
  function digitTemplates() {
    if (DGT) return DGT;
    DGT = SHAPES.scores
      .trim()
      .split('\n')
      .map(line => {
        const [ch, a, v] = line.split(' ');
        return { ch, a: +a, v: Float32Array.from(v, q => q / 9) };
      });
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    const x = c.getContext('2d', { willReadFrequently: true });
    for (const f of [
      'bold 110px sans-serif',
      '800 110px sans-serif',
      '600 110px sans-serif',
      'bold 110px Arial',
      'bold 110px Helvetica',
      'bold 110px Roboto',
      'bold 110px "Avenir Next"',
      'bold 110px Verdana',
    ])
      for (const d of '0123456789') {
        x.fillStyle = '#fff';
        x.fillRect(0, 0, 160, 160);
        x.fillStyle = '#000';
        x.font = f;
        x.textBaseline = 'alphabetic';
        x.fillText(d, 20, 130);
        const D = x.getImageData(0, 0, 160, 160).data,
          Lc = new Float32Array(160 * 160);
        for (let i = 0; i < Lc.length; i++) Lc[i] = D[i * 4];
        const b = bbox(Lc, 160, 0, 0, 160, 160, 128);
        if (b) DGT.push({ ch: d, ...norm(Lc, 160, b, 128) });
      }
    return DGT;
  }
  function digitOf(s) {
    let best = '?',
      bd = 1e9;
    for (const t of DGT) {
      let d = 0;
      for (let i = 0; i < s.v.length; i++) {
        const e = s.v[i] - t.v[i];
        d += e * e;
      }
      const r = Math.log(s.a / t.a);
      d += 30 * r * r;
      if (d < bd) {
        bd = d;
        best = t.ch;
      }
    }
    return [best, bd];
  }
  // the two big numbers above the board: your score on the left, theirs on the right
  function readScores(L, W, H, yEnd) {
    digitTemplates();
    if (yEnd < 20) return null;
    const r = Math.max(8, Math.round(0.04 * W)),
      I = new Float64Array((W + 1) * (yEnd + 1));
    for (let y = 0; y < yEnd; y++) {
      let rs = 0;
      for (let x = 0; x < W; x++) {
        rs += L[y * W + x];
        I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + rs;
      }
    }
    const box = (x, y) => {
      const a = Math.max(0, x - r),
        b = Math.max(0, y - r),
        c = Math.min(W, x + r + 1),
        d = Math.min(yEnd, y + r + 1);
      return (
        (I[d * (W + 1) + c] - I[b * (W + 1) + c] - I[d * (W + 1) + a] + I[b * (W + 1) + a]) /
        ((c - a) * (d - b))
      );
    };
    const m = new Uint8Array(W * H);
    for (let y = 0; y < yEnd; y++)
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        if (L[p] > box(x, y) + 30 && L[p] > 140) m[p] = 1;
      }
    const { out, lab } = comps(m, W, H, 0, 0, W, yEnd);
    const ch = out
      .filter(
        c =>
          c.h > 0.03 * W && c.h < 0.075 * W && c.w > 0.008 * W && c.w < 1.1 * c.h && c.n > 0.15 * c.w * c.h,
      )
      .map(c => {
        const Wt = new Float32Array(c.w * c.h).fill(255);
        for (let y = 0; y < c.h; y++)
          for (let x = 0; x < c.w; x++) if (lab[(c.y + y) * W + c.x + x] === c.id) Wt[y * c.w + x] = 0;
        const nv = norm(Wt, c.w, { x: 0, y: 0, w: c.w, h: c.h }, 128);
        let [d, dist] = digitOf(nv);
        // 3 and 5 look alike: a 5 has a stroke down the left side near the top, a 3 is open there
        if (d === '3' || d === '5') {
          let ink = 0,
            t = 0;
          const x0 = Math.round(10 - 10 * Math.min(1, nv.a)) + 1;
          for (let y = 5; y <= 8; y++)
            for (let x = x0; x < x0 + 3; x++) {
              ink += nv.v[y * 20 + x];
              t++;
            }
          d = ink / t > 0.45 ? '5' : '3';
        }
        return { ...c, d, dist, cy: c.y + c.h / 2 };
      })
      .filter(c => c.dist < 200);
    // join digits that sit side by side into numbers
    ch.sort((a, b) => a.x - b.x);
    const groups = [];
    for (const c of ch) {
      const g = groups.find(g => {
        const l = g[g.length - 1];
        return (
          Math.abs(l.cy - c.cy) < 0.3 * l.h &&
          Math.abs(l.h - c.h) < 0.25 * l.h &&
          c.x - (l.x + l.w) < 0.8 * l.h &&
          c.x > l.x
        );
      });
      if (g) g.push(c);
      else groups.push([c]);
    }
    // a digit that can't be read must not just vanish (15 would turn into 5): leave the whole number out, so the page asks for it
    const sure = groups
      .filter(g => g.some(c => c.dist < 60))
      .filter(g => {
        const m = Math.max(...g.map(c => c.h));
        return g.every(c => c.dist < 60 || c.h < 0.9 * m);
      })
      .map(g => g.filter(c => c.dist < 60));
    const nums = sure
      .map(g => ({
        v: +g.map(c => c.d).join(''),
        h: g[0].h,
        cy: g[0].cy,
        cx: (g[0].x + g[g.length - 1].x + g[g.length - 1].w) / 2,
        len: g.length,
      }))
      .filter(n => n.len <= 4);
    let best = null;
    for (const a of nums)
      for (const b of nums) {
        if (a.cx >= 0.5 * W || b.cx <= 0.5 * W) continue;
        if (Math.abs(a.cy - b.cy) > 0.5 * a.h || Math.abs(a.h - b.h) > 0.2 * a.h) continue;
        const sz = a.h + b.h;
        if (!best || sz > best.sz) best = { sz, me: a.v, them: b.v };
      }
    return best ? [best.me, best.them] : null;
  }
  async function readDice(file) {
    await templates();
    const img = await createImageBitmap(file);
    const sc = Math.min(1, 1200 / img.width),
      W = Math.round(img.width * sc),
      H = Math.round(img.height * sc);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    const D = cx.getImageData(0, 0, W, H).data,
      N = W * H,
      R = new Uint8Array(N),
      G = new Uint8Array(N),
      B = new Uint8Array(N),
      L = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      R[i] = D[i * 4];
      G[i] = D[i * 4 + 1];
      B[i] = D[i * 4 + 2];
      L[i] = 0.299 * R[i] + 0.587 * G[i] + 0.114 * B[i];
    }
    // board panel: the big near-white panel
    const pm = new Uint8Array(N);
    for (let i = 0; i < N; i++) pm[i] = R[i] > 190 && G[i] > 228 && B[i] > 238 ? 1 : 0;
    const P = comps(pm, W, H, 0, 0, W, H);
    const panel = P.out.filter(c => c.w > 0.5 * W && c.h > 0.15 * H).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (!panel) throw new Error('No board found');
    // cells: anything that isn't panel background, left of the score column
    const x0 = panel.x + 8,
      x1 = panel.x + Math.round(0.8 * panel.w),
      y0 = panel.y,
      y1 = Math.min(H, panel.y + panel.h + Math.round(0.2 * panel.w)),
      cm = new Uint8Array(N);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (!pm[y * W + x]) cm[y * W + x] = 1;
    const py = new Array(H).fill(0);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) py[y] += cm[y * W + x];
    const pmax = Math.max(...py.slice(y0, y1)),
      rowsR = runs(
        py.map(v => (v > 0.12 * pmax && v < 0.97 * (x1 - x0) ? v : 0)),
        1,
      ).filter(r => r.b - r.a > 0.04 * panel.w);
    const med = a => {
      a.sort((p, q) => p - q);
      return a[a.length >> 1];
    };
    if (!rowsR.length) throw new Error('No board rows found');
    // cell size from the top row's columns, then split any runs where rows touch
    const r0 = rowsR[0],
      p0 = new Array(W).fill(0);
    for (let y = r0.a; y <= r0.b; y++) for (let x = x0; x < x1; x++) p0[x] += cm[y * W + x];
    // square size and spacing, measured over every row
    const wsA = [],
      dsA = [];
    for (const r of rowsR) {
      const hh = r.b - r.a + 1,
        pr = new Array(W).fill(0);
      for (let y = r.a; y <= r.b; y++) for (let x = x0; x < x1; x++) pr[x] += cm[y * W + x];
      const cc = runs(
        pr.map(v => (v > 0.3 * Math.min(hh, 0.12 * panel.w) ? v : 0)),
        0,
      ).filter(c => c.b - c.a > 0.04 * panel.w && c.b - c.a < 0.15 * panel.w);
      cc.forEach((c, i) => {
        wsA.push(c.b - c.a + 1);
        if (i) dsA.push(c.a - cc[i - 1].a);
      });
    }
    const h0 = wsA.length ? med(wsA) : Math.round(0.1 * panel.w);
    const dsOk = dsA.filter(d => d >= h0 * 1.02 && d <= h0 * 1.35);
    const cp = dsOk.length ? med(dsOk) : Math.round(h0 * 1.1);
    const singles = rowsR.filter(r => r.b - r.a + 1 < h0 * 1.25);
    const rp =
      singles.length > 1
        ? med(
            singles
              .slice(1)
              .map((r, i) => r.a - singles[i].a)
              .filter(d => d < h0 * 1.6 && d > h0),
          )
        : 0;
    const pitch = rp || h0 * 1.22;
    const rowsS = [];
    for (const r of rowsR) {
      const hh = r.b - r.a + 1,
        k = Math.max(1, Math.round((hh + pitch - h0) / pitch));
      for (let j = 0; j < k; j++) {
        const a = Math.round(r.a + j * pitch);
        rowsS.push({ a, b: Math.min(r.b, a + h0 - 1) });
      }
    }
    // read one square: '' empty, '#' a letter tile, or its bonus label
    const PROTO = [
      [210, 131, 195, 'QW'],
      [171, 193, 112, 'TL'],
      [98, 164, 216, 'DL'],
      [129, 198, 190, 'QL'],
      [225, 119, 103, 'DW'],
      [240, 165, 80, 'TW'],
    ];
    function cell(ca, cb, ra, rb) {
      const h = rb - ra + 1,
        rr = [],
        gg = [],
        bb = [],
        ix0 = ca + Math.round((cb - ca) * 0.15),
        ix1 = cb - Math.round((cb - ca) * 0.15),
        iy0 = ra + Math.round(h * 0.15),
        iy1 = rb - Math.round(h * 0.15);
      for (let y = iy0; y <= iy1; y += 2)
        for (let x = ix0; x <= ix1; x += 2) {
          const p = y * W + x;
          rr.push(R[p]);
          gg.push(G[p]);
          bb.push(B[p]);
        }
      const mr = med(rr),
        mg = med(gg),
        mb = med(bb);
      if (mr > 200 && mg > 160 && mb < 160 && mr - mb > 70) return '#';
      if (Math.max(mr, mg, mb) - Math.min(mr, mg, mb) < 45 && mr > 170) return '';
      // while you build a word, the game shows it in every row in light blue: that's an empty square (on a bonus square the blue takes the bonus colour, read below)
      if (Math.hypot(mr - 162, mg - 197, mb - 234) < 22) return '';
      const near = PROTO.map(([a1, b1, c1, n]) => [Math.hypot(a1 - mr, b1 - mg, c1 - mb), n]).sort(
        (p, q) => p[0] - q[0],
      )[0];
      if (near[0] < 35 && near[1] !== 'TW') return near[1];
      const Wt = new Float32Array(N).fill(255);
      let any = 0;
      const ia = ca + Math.round((cb - ca) * 0.08),
        ib = cb - Math.round((cb - ca) * 0.08),
        ya = ra + Math.round(h * 0.12),
        yb = rb - Math.round(h * 0.12);
      for (let y = ya; y <= yb; y++)
        for (let x = ia; x <= ib; x++) {
          const p = y * W + x;
          if (R[p] > 222 && G[p] > 222 && B[p] > 222) {
            Wt[p] = 0;
            any = 1;
          }
        }
      if (any) {
        const qx = new Array(W).fill(0);
        for (let y = ya; y <= yb; y++) for (let x = ia; x <= ib; x++) if (Wt[y * W + x] < 128) qx[x]++;
        const ch = runs(qx, 0)
          .map(z => ({ ...z, bb: bbox(Wt, W, z.a, ya, z.b + 1, yb + 1, 128) }))
          .filter(z => z.bb && z.bb.h > 0.2 * h && z.bb.h < 0.7 * h);
        if (ch.length >= 2)
          return (
            classify(norm(Wt, W, ch[0].bb, 128), 'DTQ') +
            classify(norm(Wt, W, ch[ch.length - 1].bb, 128), 'LW')
          );
      }
      return near[1];
    }
    const pack = list => {
      const rows = [],
        used = [];
      for (const cs of list) {
        const f = cs.filter(x => x === '#').length;
        rows.push(cs.map(x => (x === '#' ? '' : x)));
        used.push(f === 0 ? 0 : f === cs.length ? 1 : 2);
      }
      return { rows, used };
    };
    // 1) find rows and squares directly
    let found = [],
      prevN = 0,
      sa0 = null;
    for (const r of rowsS) {
      const h = r.b - r.a + 1,
        px = new Array(W).fill(0);
      for (let y = r.a; y <= r.b; y++) for (let x = x0; x < x1; x++) px[x] += cm[y * W + x];
      const segs = runs(
        px.map(v => (v > 0.4 * h ? v : 0)),
        0,
      ).filter(c => c.b - c.a > 0.3 * h);
      const cells = [];
      if (segs.length) {
        const sa = segs[0].a,
          sb = segs[segs.length - 1].b,
          k = Math.round((sb - sa + 1 + cp - h0) / cp);
        if (k <= 9)
          for (let j = 0; j < k; j++) {
            const a = Math.round(sa + j * cp);
            cells.push({ a, b: a + h0 - 1 });
          }
      }
      const fill = c => {
        let n = 0,
          t = 0;
        for (let y = r.a; y <= r.b; y += 2)
          for (let x = c.a; x <= c.b; x += 2) {
            t++;
            n += cm[y * W + x];
          }
        return n / t;
      };
      if (cells.length < 3 || cells.some(c => fill(c) < 0.7)) continue;
      prevN = cells.length;
      if (sa0 === null) sa0 = cells[0].a;
      found.push({ r, cs: cells.map(c => cell(c.a, c.b, r.a, r.b)) });
    }
    // 2) the usual 3-4-5-6-7 board: if rows were missed, lay the grid out from the top row instead
    const std = found.length === 5 && found.every((f, i) => f.cs.length === 3 + i);
    let out,
      rowC = null;
    const incr = found.every((f, i) => i === 0 || f.cs.length === found[i - 1].cs.length + 1);
    // rows can be any length (3-3-4-5-5 boards too); only fill in the grid when a 3-4-5-6-7 board lost rows
    if (std || !found.length || found[0].cs.length !== 3 || !incr || found.length >= 5) {
      out = pack(found.map(f => f.cs));
      rowC = found.map(f => (f.r.a + f.r.b) / 2);
    } else {
      const ra = found[0].r.a,
        rowP = rp || cp * 1.093,
        list = [];
      for (let j = 0; j < 5; j++) {
        const a = Math.round(ra + j * rowP),
          cs = [];
        for (let i = 0; i < 3 + j; i++) {
          const ca = Math.round(sa0 + i * cp);
          cs.push(cell(ca, ca + h0 - 1, a, a + h0 - 1));
        }
        list.push(cs);
      }
      out = pack(list);
      rowC = [0, 1, 2, 3, 4].map(j => ra + j * rowP + h0 / 2);
    }
    const rows = out.rows,
      used = out.used;
    if (!rows.length) throw new Error('No board rows found');
    // dice: big yellow faces below the board
    const by = panel.y + panel.h,
      ym = new Uint8Array(N);
    for (let y = by; y < H; y++)
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        ym[p] = R[p] > 200 && G[p] > 140 && B[p] < 170 && R[p] - B[p] > 70 ? 1 : 0;
      }
    // dice side by side in the word you're building touch, and are found as one wide piece: split it back into dice
    const pieces = comps(ym, W, H, 0, by, W, H).out.filter(
        c => c.w > 0.08 * W && c.h > 0.05 * W && c.h < 0.3 * W && c.w < 0.95 * W && c.n > 0.4 * c.w * c.h,
      ),
      ones = pieces.filter(c => c.w < 1.3 * c.h).map(c => c.w),
      unit = ones.length ? med(ones) : 0.14 * W;
    const dice = pieces
      .flatMap(c => {
        const k = Math.round(c.w / unit);
        if (k < 2) return c.w < 0.3 * W ? [c] : [];
        if (k > 8) return [];
        return Array.from({ length: k }, (_, i) => ({
          ...c,
          x: c.x + Math.round((i * c.w) / k),
          w: Math.round(c.w / k),
        }));
      })
      .sort((a, b) => (Math.abs(a.y - b.y) > a.h * 0.5 ? a.y - b.y : a.x - b.x));
    let rack = '';
    const rackD = [];
    for (const d of dice) {
      const dm = new Uint8Array(N);
      for (let y = d.y; y < d.y + d.h; y++)
        for (let x = d.x; x < d.x + d.w; x++) {
          const p = y * W + x;
          dm[p] = L[p] < 140 && R[p] > B[p] ? 1 : 0;
        }
      const k = comps(dm, W, H, d.x, d.y, d.x + d.w, d.y + d.h);
      const big = k.out.filter(c => c.h > 0.3 * d.h).sort((a, b) => b.n - a.n)[0];
      if (!big) continue;
      if (
        k.out.some(
          c =>
            c !== big &&
            c.h < 0.25 * d.h &&
            c.h > 0.06 * d.h &&
            c.w / c.h > 0.6 &&
            c.w / c.h < 1.6 &&
            c.n > 0.6 * c.w * c.h &&
            c.y >= big.y + big.h - 2 &&
            c.y + c.h / 2 < d.y + 0.9 * d.h &&
            Math.abs(c.x + c.w / 2 - (big.x + big.w / 2)) < 0.2 * big.w,
        )
      ) {
        rack += '?';
        continue;
      }
      // straighten: tilt of the die's top edge
      const tops = [];
      for (let x = d.x + Math.round(d.w * 0.25); x < d.x + Math.round(d.w * 0.75); x++) {
        for (let y = d.y; y < d.y + d.h; y++)
          if (ym[y * W + x]) {
            tops.push([x, y]);
            break;
          }
      }
      let ang = 0;
      if (tops.length > 4) {
        const n = tops.length,
          mx = tops.reduce((s, p) => s + p[0], 0) / n,
          my = tops.reduce((s, p) => s + p[1], 0) / n;
        let sxy = 0,
          sxx = 0;
        for (const [x, y] of tops) {
          sxy += (x - mx) * (y - my);
          sxx += (x - mx) ** 2;
        }
        ang = Math.atan2(sxy, sxx);
        if (Math.abs(ang) > 0.35) ang = 0;
      }
      const S = Math.ceil(Math.hypot(big.w, big.h)) + 6,
        Qb = new Float32Array(S * S).fill(255),
        ccx = big.x + big.w / 2,
        ccy = big.y + big.h / 2,
        co = Math.cos(-ang),
        si = Math.sin(-ang);
      for (let y = big.y; y < big.y + big.h; y++)
        for (let x = big.x; x < big.x + big.w; x++) {
          if (k.lab[y * W + x] !== big.id) continue;
          const u = (x - ccx) * co - (y - ccy) * si + S / 2,
            v = (x - ccx) * si + (y - ccy) * co + S / 2;
          for (const [du, dv] of [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1],
          ]) {
            const iu = Math.floor(u) + du,
              iv = Math.floor(v) + dv;
            if (iu >= 0 && iu < S && iv >= 0 && iv < S) Qb[iv * S + iu] = 0;
          }
        }
      let qb = bbox(Qb, S, 0, 0, S, S, 128);
      if (!qb) continue;
      // the point value (like 12) can touch the letter's top-right corner: trim rows at the top that only have ink on the right
      {
        const lim = Math.round(0.35 * qb.h),
          xl = qb.x + Math.round(0.55 * qb.w);
        let cut = 0;
        for (let y = qb.y; y < qb.y + lim; y++) {
          let left = 0;
          for (let x = qb.x; x < xl; x++)
            if (Qb[y * S + x] < 128) {
              left = 1;
              break;
            }
          if (left) break;
          cut++;
        }
        if (cut > 2 && cut < lim) {
          const q2 = bbox(Qb, S, 0, qb.y + cut, S, qb.y + qb.h, 128);
          if (q2 && q2.h > 0.6 * qb.h) qb = q2;
        }
      }
      {
        const z = classifyD2(norm(Qb, S, qb, 128));
        rack += z[0];
        rackD.push([z[0], Math.round(z[1]), z[2], Math.round(z[3])]);
      }
    }
    const unrolled = rack.includes('?');
    rack = rack.replace(/\?/g, '');
    const rackSoft = [];
    rackD.forEach((c, i) => {
      if (unsure(c[0], c[1], c[2], c[3])) rackSoft.push(i);
    });
    // re-rolls left: the Roll button (the white pill under the dice) shows one blue square for each free re-roll left
    let rolls = null;
    try {
      const y0 = dice.length ? Math.max(...dice.map(d => d.y + d.h)) : by,
        wm = new Uint8Array(N);
      for (let y = y0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const p = y * W + x;
          wm[p] = R[p] > 200 && G[p] > 220 && B[p] > 240 ? 1 : 0;
        }
      const pill = comps(wm, W, H, 0, y0, W, H)
        .out.filter(c => c.w > 0.3 * W && c.w < 0.8 * W && c.h > 0.04 * W && c.h < 0.12 * W && c.w > 3 * c.h)
        .sort((a, b) => b.w * b.h - a.w * a.h)[0];
      if (pill) {
        const sm = new Uint8Array(N);
        for (let y = pill.y; y < pill.y + pill.h; y++)
          for (let x = pill.x; x < pill.x + pill.w; x++) {
            const p = y * W + x;
            sm[p] =
              R[p] > 75 && R[p] < 145 && G[p] > 130 && G[p] < 190 && B[p] > 200 && B[p] - R[p] > 75 ? 1 : 0;
          }
        const sq = comps(sm, W, H, pill.x, pill.y, pill.x + pill.w, pill.y + pill.h).out.filter(
          c =>
            c.w > 0.025 * W &&
            c.w < 0.09 * W &&
            c.h > 0.025 * W &&
            c.h < 0.09 * W &&
            c.w < 1.4 * c.h &&
            c.h < 1.4 * c.w &&
            c.n > 0.7 * c.w * c.h,
        );
        if (sq.length <= 2) rolls = sq.length;
      }
    } catch (e) {}
    let scores = null;
    try {
      scores = readScores(L, W, H, panel.y);
    } catch (e) {}
    // opponent's moves: filled boxes in the "Them" column (right of the board) have a thick blue outline
    let them = null,
      themRows = null;
    try {
      const x0 = panel.x + panel.w + Math.round(0.01 * W);
      if (W - x0 > 0.06 * W) {
        const runs = [];
        let st = -1;
        for (let y = panel.y; y <= panel.y + panel.h; y++) {
          let n = 0;
          if (y < panel.y + panel.h)
            for (let x = x0; x < W; x++) {
              const i = y * W + x;
              if (B[i] > R[i] + 60 && B[i] > G[i] + 20 && L[i] < 170) n++;
            }
          if (n > 2 && st < 0) st = y;
          else if (n <= 2 && st >= 0) {
            runs.push({ h: y - st, c: (st + y) / 2 });
            st = -1;
          }
        }
        const full = runs.filter(r => r.h >= 0.045 * W && r.h <= 0.12 * W);
        them = full.length;
        // which of their rows are filled: match each filled box to the nearest board row
        if (rowC && rowC.length === rows.length) {
          themRows = rows.map(() => 0);
          for (const f of full) {
            let bi = 0,
              bd = 1e9;
            rowC.forEach((c, i) => {
              const d = Math.abs(c - f.c);
              if (d < bd) {
                bd = d;
                bi = i;
              }
            });
            themRows[bi] = 1;
          }
        }
      }
    } catch (e) {}
    return { rack, rows, used, unrolled, scores, them, themRows, rolls, rackD, rackSoft };
  }
  // every letter's misfit, best first: lets the page swap a misread letter for the next-best one to make a real word
  let TPLG = null;
  function guessLetters() {
    if (!TPLG) TPLG = TPL.concat(unpack(SHAPES.rounded));
    return TPLG;
  }
  function rankD(s) {
    const a = s.v,
      out = [];
    for (const t of guessLetters()) {
      const b = t.v,
        r = Math.log(s.a / t.a);
      let d = 30 * r * r;
      for (let i = 0; i < a.length; i++) {
        const e = a[i] - b[i];
        d += e * e;
      }
      out.push([t.ch, d]);
    }
    const best = {};
    for (const [c, d] of out) if (!(c in best) || d < best[c]) best[c] = d;
    return Object.entries(best).sort((p, q) => p[1] - q[1]);
  }
  // Guess word: Words With Friends' Guess the Word, or Wordle. Finds the coloured tiles of each guess, reads their letters,
  // and for Words With Friends also the next row's bonus squares and the 3-star target.
  async function readGuess(file) {
    await templates();
    const img = await createImageBitmap(file);
    const sc = Math.min(1, 1200 / img.width),
      W = Math.round(img.width * sc),
      H = Math.round(img.height * sc);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    const D = cx.getImageData(0, 0, W, H).data,
      N = W * H,
      L = new Float32Array(N),
      K = new Uint8Array(N);
    // each pixel's colour family: 1 grey, 2 orange, 3 yellow, 4 green, 5 blue, 6 pale blue (Words With Friends' empty squares)
    for (let i = 0; i < N; i++) {
      const r = D[i * 4],
        g = D[i * 4 + 1],
        b = D[i * 4 + 2],
        mx = Math.max(r, g, b),
        mn = Math.min(r, g, b);
      L[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      if (mx - mn < 22) {
        if (mx > 40 && mx < 200) K[i] = 1;
        continue;
      }
      const s = (mx - mn) / mx;
      let h =
        mx === r
          ? (60 * (g - b)) / (mx - mn)
          : mx === g
            ? 120 + (60 * (b - r)) / (mx - mn)
            : 240 + (60 * (r - g)) / (mx - mn);
      if (h < 0) h += 360;
      if (s > 0.25 && mx > 90) K[i] = h < 38 ? 2 : h < 68 ? 3 : h < 170 ? 4 : h < 265 ? 5 : 0;
      else if (s > 0.13 && s <= 0.25 && mx > 200 && h > 190 && h < 240) K[i] = 6;
    }
    const med = a => {
      a.sort((p, q) => p - q);
      return a[a.length >> 1];
    };
    // squares: blobs of one colour family about the size of a tile
    const sq = [];
    for (let k = 1; k <= 6; k++) {
      const m = new Uint8Array(N);
      for (let i = 0; i < N; i++) m[i] = K[i] === k ? 1 : 0;
      for (const c of comps(m, W, H, 0, 0, W, H).out) {
        const a = c.w / c.h;
        if (c.w < 0.05 * W || c.w > 0.22 * W || a < 0.75 || a > 1.33 || c.n < 0.45 * c.w * c.h) continue;
        sq.push({ ...c, k });
      }
    }
    // what's on each square: one letter, a bonus label (two letters, like TL), or nothing
    const read = q => {
      const ix0 = q.x + Math.round(0.1 * q.w),
        ix1 = q.x + q.w - Math.round(0.1 * q.w),
        iy0 = q.y + Math.round(0.1 * q.h),
        iy1 = q.y + q.h - Math.round(0.1 * q.h);
      const ls = [],
        cs = [[], [], []];
      for (let y = iy0; y < iy1; y += 2)
        for (let x = ix0; x < ix1; x += 2) {
          const p = y * W + x;
          if (K[p] === q.k) {
            ls.push(L[p]);
            cs[0].push(D[p * 4]);
            cs[1].push(D[p * 4 + 1]);
            cs[2].push(D[p * 4 + 2]);
          }
        }
      if (ls.length < 20) return null;
      const Lt = med(ls),
        col = cs.map(med);
      let dark = 0,
        light = 0;
      for (let y = iy0; y < iy1; y++)
        for (let x = ix0; x < ix1; x++) {
          const d = L[y * W + x] - Lt;
          if (d > 50) light++;
          else if (d < -50) dark++;
        }
      const pol = light > dark ? 1 : -1,
        gm = new Uint8Array(N);
      for (let y = iy0; y < iy1; y++)
        for (let x = ix0; x < ix1; x++) {
          const p = y * W + x,
            d = L[p] - Lt;
          if (pol * d > 50) gm[p] = 1;
        }
      const { out, lab } = comps(gm, W, H, ix0, iy0, ix1, iy1);
      const big = out.filter(c => c.h > 0.3 * q.h && c.n > 10).sort((a, b) => a.x - b.x);
      const shape = c => {
        const Wt = new Float32Array(c.w * c.h).fill(255);
        for (let y = 0; y < c.h; y++)
          for (let x = 0; x < c.w; x++) if (lab[(c.y + y) * W + c.x + x] === c.id) Wt[y * c.w + x] = 0;
        return norm(Wt, c.w, { x: 0, y: 0, w: c.w, h: c.h }, 128);
      };
      const o = { col, pol, cx: q.x + q.w / 2, cy: q.y + q.h / 2, w: q.w, h: q.h, k: q.k };
      if (big.length === 1) {
        o.alt = rankD(shape(big[0])).slice(0, 4);
        o.ch = o.alt[0][0];
      } else if (big.length === 2 && pol > 0)
        o.bonus = classify(shape(big[0]), 'DTQ') + classify(shape(big[1]), 'LW');
      else if (!big.length) o.empty = 1;
      else return null;
      return o;
    };
    const cells = sq.map(read).filter(Boolean);
    // the same square can be found twice (a tile's edge in another colour): keep the bigger one
    cells.sort((a, b) => b.w * b.h - a.w * a.h);
    const uniq = [];
    for (const c of cells)
      if (!uniq.some(u => Math.abs(u.cx - c.cx) < 0.4 * u.w && Math.abs(u.cy - c.cy) < 0.4 * u.h))
        uniq.push(c);
    // rows of five letter tiles, evenly spaced
    const letters = uniq.filter(c => c.ch).sort((a, b) => a.cy - b.cy),
      rows = [];
    for (const c of letters) {
      const r = rows.find(
        r => Math.abs(r[0].cy - c.cy) < 0.35 * r[0].h && Math.abs(r[0].h - c.h) < 0.25 * r[0].h,
      );
      if (r) r.push(c);
      else rows.push([c]);
    }
    const good = rows
      .map(r => r.sort((a, b) => a.cx - b.cx))
      .filter(r => {
        if (r.length !== 5) return false;
        const g = r.slice(1).map((c, i) => c.cx - r[i].cx);
        return Math.min(...g) > 0.9 * r[0].w && Math.max(...g) < 1.3 * Math.min(...g);
      });
    // white letters on coloured tiles is Wordle; dark letters on light tiles is Words With Friends
    const all = good.flat();
    if (!all.length && !uniq.some(c => c.bonus)) throw new Error('No guesses found');
    const game = all.length ? (all.filter(c => c.pol > 0).length > all.length / 2 ? 'wordle' : 'wwf') : 'wwf';
    const state = c => {
      const k = c.k;
      if (game === 'wwf') return k === 3 || k === 2 ? 1 : k === 4 ? 2 : 0;
      return k === 4 || k === 2 ? 2 : k === 3 || k === 5 ? 1 : 0;
    };
    const out = {
      game,
      rows: good.map(r => ({
        w: r.map(c => c.ch).join(''),
        c: r.map(state),
        alt: r.map(c => c.alt),
        soft: r
          .map((c, i) => {
            const al = c.alt || [];
            return al.length && unsure(al[0][0], al[0][1], al[1] ? al[1][0] : '?', al[1] ? al[1][1] : 1e9)
              ? i
              : -1;
          })
          .filter(i => i >= 0),
      })),
    };
    if (game === 'wwf' && good.length)
      try {
        const ks = readKeys(D, L, W, H, good[good.length - 1][0].cy + good[good.length - 1][0].h);
        if (ks) out.keys = ks;
      } catch (e) {}
    // a gap where a row should be: something covers it
    const size = all.length ? med(all.map(c => c.h)) : 0,
      ys = good.map(r => r[0].cy);
    if (good.length > 1) {
      const p = med(ys.slice(1).map((y, i) => y - ys[i]));
      out.gap = ys.slice(1).some((y, i) => y - ys[i] > 1.5 * p);
      out.pitch = p;
    }
    if (game === 'wwf') {
      // the next row's bonus squares
      const colsX = good.length ? [0, 1, 2, 3, 4].map(i => med(good.map(r => r[i].cx))) : null,
        pitch = out.pitch || (size ? 1.15 * size : 0);
      let band = null;
      if (good.length) {
        const y = ys[ys.length - 1] + pitch;
        band = uniq.filter(c => !c.ch && Math.abs(c.cy - y) < 0.35 * c.h);
      } else {
        const sqs = uniq.filter(c => c.bonus || c.empty).sort((a, b) => a.cy - b.cy);
        if (sqs.length) {
          const y0 = sqs.find(c => c.bonus);
          if (y0) {
            const top = sqs.filter(c => Math.abs(c.cy - sqs[0].cy) < 0.35 * c.h);
            band = top.length >= 3 ? top : null;
          }
        }
      }
      if (band && band.length) {
        const xs = colsX || (band.length === 5 ? band.map(c => c.cx).sort((a, b) => a - b) : null);
        if (xs) {
          const b = [0, 0, 0, 0, 0];
          let ok = true;
          for (const c of band) {
            let bi = 0;
            xs.forEach((x, i) => {
              if (Math.abs(x - c.cx) < Math.abs(xs[bi] - c.cx)) bi = i;
            });
            if (Math.abs(xs[bi] - c.cx) > 0.35 * c.w) {
              ok = false;
              continue;
            }
            if (c.bonus) b[bi] = c.bonus === 'TL' ? 3 : c.bonus === 'DL' ? 2 : 0;
          }
          if (ok) out.bonus = b;
        }
      }
      // the 3-star target: "Score 69 pts to earn", the number near the middle of the bar above the board
      try {
        const sq = uniq.filter(c => c.bonus || c.empty),
          top = good.length
            ? good[0][0].cy - good[0][0].h / 2
            : Math.min(...(sq.length ? sq : uniq).map(c => c.cy - c.h / 2));
        /* blank board: the top of the squares, not of some other shape above them */ out.target = readTarget(
          L,
          W,
          H,
          Math.max(0, Math.round(top - 0.6 * W)),
          Math.round(top - 0.05 * W),
        );
      } catch (e) {}
    }
    return out;
  }
  // the game's own keyboard: which letters it has greyed out. The keys sit in three rows centred on the screen (10, 9 and 7 plus delete), so the white ones
  // give the spacing and the rest follow. Returns {grey,open} or null when the keyboard isn't clearly there
  function readKeys(D, L, W, H, y0) {
    y0 = Math.round(y0);
    const m = new Uint8Array(W * H);
    for (let y = y0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const p = y * W + x,
          i = p * 4,
          mx = Math.max(D[i], D[i + 1], D[i + 2]),
          mn = Math.min(D[i], D[i + 1], D[i + 2]);
        if (mn > 222 && mx - mn < 16) m[p] = 1;
      }
    const keys = comps(m, W, H, 0, y0, W, H)
      .out.filter(
        c => c.w > 0.03 * W && c.w < 0.12 * W && c.h > 0.7 * c.w && c.h < 2 * c.w && c.n > 0.45 * c.w * c.h,
      )
      .map(c => ({ ...c, cx: c.x + c.w / 2, cy: c.y + c.h / 2 }));
    if (keys.length < 8) return null;
    const h = keys.map(c => c.h).sort((a, b) => a - b)[keys.length >> 1],
      rows = [];
    for (const c of keys.filter(c => Math.abs(c.h - h) < 0.2 * h).sort((a, b) => a.cy - b.cy)) {
      const r = rows.find(r => Math.abs(r.cy - c.cy) < 0.3 * h);
      if (r) r.k.push(c);
      else rows.push({ cy: c.cy, k: [c] });
    }
    const good = rows.filter(r => r.k.length >= 2);
    if (good.length !== 3) return null;
    const gaps = [];
    for (const r of good) {
      r.k.sort((a, b) => a.cx - b.cx);
      r.k.slice(1).forEach((c, i) => gaps.push(c.cx - r.k[i].cx));
    }
    const p = Math.min(...gaps),
      pit = gaps.filter(g => g < 1.3 * p).sort((a, b) => a - b),
      pitch = pit[pit.length >> 1];
    const kw = keys[0].w,
      out = { grey: '', open: '' };
    for (const [r, [ls, n]] of [
      ['QWERTYUIOP', 10],
      ['ASDFGHJKL', 9],
      ['ZXCVBNM', 8],
    ].map((v, i) => [good[i], v])) {
      // the white keys must land on the places worked out from the centre, or this isn't the layout we think it is
      const at = i => W / 2 + (i - (n - 1) / 2) * pitch;
      for (const c of r.k) {
        const i = (c.cx - W / 2) / pitch + (n - 1) / 2;
        if (Math.abs(i - Math.round(i)) > 0.2) return null;
      }
      for (let i = 0; i < ls.length; i++) {
        const cx = at(i),
          cs = [[], [], []];
        for (let y = Math.round(r.cy - 0.36 * h); y < r.cy + 0.36 * h; y += 2)
          for (let x = Math.round(cx - 0.36 * kw); x < cx + 0.36 * kw; x += 2) {
            const q = (y * W + x) * 4;
            for (let j = 0; j < 3; j++) cs[j].push(D[q + j]);
          }
        const [R, G, B] = cs.map(a => a.sort((u, v) => u - v)[a.length >> 1]),
          mx = Math.max(R, G, B),
          mn = Math.min(R, G, B);
        if (mn > 215 && mx - mn < 24) out.open += ls[i];
        else if (B === mx && B - R > 40 && B > 190) out.grey += ls[i];
      }
    }
    return out;
  }
  function readTarget(L, W, H, y0, y1) {
    digitTemplates();
    const m = new Uint8Array(W * H);
    for (let y = y0; y < y1; y++)
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        if (L[p] > 200) m[p] = 1;
      }
    const { out, lab } = comps(m, W, H, 0, y0, W, y1);
    const ch = out
      .filter(c => c.h > 0.007 * W && c.h < 0.05 * W && c.w > 0.003 * W && c.w < 1.1 * c.h)
      .map(c => {
        const Wt = new Float32Array(c.w * c.h).fill(255);
        for (let y = 0; y < c.h; y++)
          for (let x = 0; x < c.w; x++) if (lab[(c.y + y) * W + c.x + x] === c.id) Wt[y * c.w + x] = 0;
        const nv = norm(Wt, c.w, { x: 0, y: 0, w: c.w, h: c.h }, 128);
        let [d, dist] = digitOf(nv);
        if (d === '3' || d === '5') {
          let ink = 0,
            t = 0;
          const x0 = Math.round(10 - 10 * Math.min(1, nv.a)) + 1;
          for (let y = 5; y <= 8; y++)
            for (let x = x0; x < x0 + 3; x++) {
              ink += nv.v[y * 20 + x];
              t++;
            }
          d = ink / t > 0.45 ? '5' : '3';
        }
        return { ...c, d, dist, cy: c.y + c.h / 2 };
      });
    // words: shapes side by side; a number is a word whose every shape looks like a digit
    ch.sort((a, b) => a.x - b.x);
    const groups = [];
    for (const c of ch) {
      const g = groups.find(g => {
        const l = g[g.length - 1];
        return Math.abs(l.cy - c.cy) < 0.35 * l.h && c.x - (l.x + l.w) < 0.45 * l.h && c.x > l.x;
      });
      if (g) g.push(c);
      else groups.push([c]);
    }
    const nums = groups
      .filter(
        g =>
          g.length >= 1 &&
          g.length <= 3 &&
          g.every(c => c.dist < 60 && Math.abs(c.h - g[0].h) < 0.15 * g[0].h),
      )
      .map(g => ({
        v: +g.map(c => c.d).join(''),
        cx: (g[0].x + g[g.length - 1].x + g[g.length - 1].w) / 2,
        h: g[0].h,
      }))
      .filter(n => n.cx > 0.3 * W && n.cx < 0.68 * W && n.v >= 10);
    if (!nums.length) return null;
    nums.sort((a, b) => Math.abs(a.cx - 0.48 * W) - Math.abs(b.cx - 0.48 * W));
    return nums[0].v;
  }
  // Gold Word: one row of big squares (light blue, or a bonus colour; bigger than Letter dice squares) and 7 tiles under it. Returns the row, or null when the picture has no such row
  async function goldRow(file) {
    await templates();
    const img = await createImageBitmap(file);
    const sc = Math.min(1, 1200 / img.width),
      W = Math.round(img.width * sc),
      H = Math.round(img.height * sc);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    const D = cx.getImageData(0, 0, W, H).data,
      N = W * H;
    const P = [
      [196, 222, 247, ''],
      [176, 203, 110, 'TL'],
      [171, 193, 112, 'TL'],
      [98, 164, 216, 'DL'],
      [129, 198, 190, 'QL'],
      [210, 131, 195, 'QW'],
      [225, 119, 103, 'DW'],
      [235, 147, 97, 'TW'],
      [240, 165, 80, 'TW'],
    ];
    const m = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      const r = D[i * 4],
        g = D[i * 4 + 1],
        b = D[i * 4 + 2];
      for (const c of P)
        if (Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]) < 40) {
          m[i] = 1;
          break;
        }
    }
    const sq = comps(m, W, H, 0, Math.round(0.3 * H), W, Math.round(0.9 * H)).out.filter(
      c => c.w > 0.1 * W && c.w < 0.17 * W && c.w / c.h > 0.8 && c.w / c.h < 1.25 && c.n > 0.38 * c.w * c.h,
    );
    // the row: the most squares of the same size side by side
    let best = null;
    for (const a of sq) {
      const row = sq
        .filter(c => Math.abs(c.y + c.h / 2 - a.y - a.h / 2) < 0.25 * a.h && Math.abs(c.w - a.w) < 0.15 * a.w)
        .sort((p, q) => p.x - q.x);
      if (row.length >= 4 && (!best || row.length > best.length)) best = row;
    }
    if (!best) return null;
    const gaps = best.slice(1).map((c, i) => c.x - best[i].x),
      pitch = median(gaps);
    if (gaps.some(g => Math.abs(g - pitch) > 0.2 * pitch)) return null;
    const med = a => {
      a.sort((p, q) => p - q);
      return a[a.length >> 1];
    };
    const row = best.map(c => {
      const rr = [],
        gg = [],
        bb = [];
      for (let y = c.y + Math.round(0.15 * c.h); y < c.y + 0.85 * c.h; y += 2)
        for (let x = c.x + Math.round(0.15 * c.w); x < c.x + 0.85 * c.w; x += 2) {
          const p = (y * W + x) * 4;
          rr.push(D[p]);
          gg.push(D[p + 1]);
          bb.push(D[p + 2]);
        }
      const mc = [med(rr), med(gg), med(bb)],
        nr = P.map(q => [Math.hypot(q[0] - mc[0], q[1] - mc[1], q[2] - mc[2]), q[3]]).sort(
          (p, q) => p[0] - q[0],
        );
      let k = nr[0][1];
      // DW and TW are close in colour: read the first letter of the label
      if (k === 'TW' || k === 'DW') {
        const Wt = new Float32Array(N).fill(255);
        let any = 0;
        for (let y = c.y; y < c.y + c.h; y++)
          for (let x = c.x; x < c.x + c.w; x++) {
            const p = y * W + x;
            if (D[p * 4] > 225 && D[p * 4 + 1] > 215 && D[p * 4 + 2] > 205) {
              Wt[p] = 0;
              any = 1;
            }
          }
        if (any) {
          const qx = new Array(W).fill(0);
          for (let y = c.y; y < c.y + c.h; y++)
            for (let x = c.x; x < c.x + c.w; x++) if (Wt[y * W + x] < 128) qx[x]++;
          const ch = runs(qx, 0)
            .map(z => ({ ...z, bb: bbox(Wt, W, z.a, c.y, z.b + 1, c.y + c.h, 128) }))
            .filter(z => z.bb && z.bb.h > 0.2 * c.h && z.bb.h < 0.7 * c.h);
          if (ch.length >= 2) {
            const f = classify(norm(Wt, W, ch[0].bb, 128), 'DTQ');
            if (f === 'D' || f === 'T' || f === 'Q') k = f + 'W';
          }
        }
      }
      return k;
    });
    return row;
  }
  // the whole Gold Word screen: the row, and the tiles (read like the dice)
  async function readGold(file) {
    const row = await goldRow(file);
    if (!row) return null;
    let rack = '',
      rackSoft = [];
    try {
      const o = await readDice(file);
      rack = o.rack || '';
      rackSoft = o.rackSoft || [];
    } catch (e) {}
    return { row, rack, rackSoft };
  }
  return { read, readDice, readGuess, goldRow, readGold };
})();
if (!PAGE)
  onmessage = async e => {
    try {
      postMessage({ ok: await OCR.read(e.data) });
    } catch (err) {
      postMessage({ err: err.message });
    }
  };
else {
  // each scan gets its own worker: it frees its memory when done, and stop() ends it at once when a newer picture is chosen
  const here = OCR.read,
    src = document.currentScript && document.currentScript.src;
  OCR.read = file => {
    if (!src || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return here(file);
    let w, stop;
    const p = new Promise((ok, no) => {
      const end = () => {
          if (w) w.terminate();
          w = null;
        },
        onPage = () => {
          end();
          here(file).then(ok, no);
        };
      stop = () => {
        end();
        no(new Error('stopped'));
      };
      try {
        w = new Worker(src);
        w.onmessage = e => {
          const d = e.data;
          if (d.ok) {
            end();
            ok({ ...d.ok, pic: i => d.ok.pics[i] || '' });
          } else if (d.err === 'No letter grid found') {
            end();
            no(new Error(d.err));
          } else onPage();
        };
        // blocked or unsupported: do it on the page, the way it always worked
        w.onerror = e => {
          e.preventDefault();
          onPage();
        };
        w.postMessage(file);
      } catch (e) {
        onPage();
      }
    });
    p.stop = stop;
    return p;
  };
}
