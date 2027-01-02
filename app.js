// The games: what you type or scan, the solvers and what the page shows. Reading the pictures is in ocr.js
{
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const store = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
  const D = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
    [0, -1],
    [-1, 0],
    [-1, -1],
    [1, -1],
  ];
  const COLS = [
    '#ff5c8a',
    '#2fb8ff',
    '#ffb020',
    '#3ccf7a',
    '#a46bff',
    '#ff7a1a',
    '#00c2b8',
    '#e94bd8',
    '#7fb800',
    '#ff4d4d',
    '#4d7cff',
    '#c79a00',
    '#14b86e',
    '#d14dff',
    '#ff8fb0',
  ];

  // hero art
  {
    const g = ['WORDQS', 'PANIME', 'HLYCBA', 'UFKERR', 'GJONXC', 'ZTILEH'],
      s = 60;
    const bars = [
      [0, 0, 0, 3, '#5b4bff'],
      [0, 3, 3, 3, '#ff7a2f'],
      [0, 5, 5, 5, '#3ccf7a'],
      [5, 1, 5, 4, '#2fb8ff'],
    ];
    $('heroart').innerHTML =
      bars
        .map(
          ([r1, c1, r2, c2, col]) =>
            `<line x1="${c1 * s + 30}" y1="${r1 * s + 30}" x2="${c2 * s + 30}" y2="${r2 * s + 30}" stroke="${col}" stroke-opacity=".3" stroke-width="46" stroke-linecap="round"/>`,
        )
        .join('') +
      g
        .map((r, i) =>
          [...r]
            .map(
              (ch, j) =>
                `<text x="${j * s + 30}" y="${i * s + 31}" text-anchor="middle" dominant-baseline="central" font-family="Manrope,sans-serif" font-weight="800" font-size="26" fill="currentColor">${ch}</text>`,
            )
            .join(''),
        )
        .join('');
  }

  // static content
  const I = {
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    eye: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.5 4v16M14.5 4v16M4 9.5h16M4 14.5h16"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  };
  $('feat').innerHTML = [
    [
      'cam',
      'Screenshot scanning',
      'Choose a screenshot and the letter grid and word list are read for you. No typing needed.',
    ],
    ['eye', 'Every direction', 'Words are found forwards, backwards, up, down and on all four diagonals.'],
    [
      'grid',
      'Slide words rounds',
      'Solve sliding-letter rounds from 3 letters up to 7, adding columns as the game does.',
    ],
    [
      'bolt',
      'Crossword and dice helpers',
      'Fill crossword gaps from a pattern like C_O_S, or scan your letter-dice game to find the top-scoring word for every row.',
    ],
    [
      'edit',
      'Easy to fix',
      'If a letter is misread, change it in one tap. The answers update straight away.',
    ],
    [
      'lock',
      'Private by design',
      'Screenshots are read on your device. Nothing is uploaded or stored on a server.',
    ],
  ]
    .map(
      ([i, h, p]) =>
        `<div class="card"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[i]}</svg></div><h3>${h}</h3><p>${p}</p></div>`,
    )
    .join('');
  $('faqs').innerHTML = [
    [
      'How does the screenshot scan work?',
      'WordWise finds the letter grid in your screenshot, whatever its colours, reads each letter by comparing its shape with common game fonts, then reads the word list above it. It all happens in your browser.',
    ],
    [
      'Which games does it work with?',
      'The scan works best with word search games that show the whole grid and the word list on one screen, in any colours. For any other layout, use "Type it in". The Slide words solver works for any game where columns of letters slide to make a word, and the crossword pattern finder works for any crossword or fill-the-gaps game.',
    ],
    [
      'What if a letter is read wrong?',
      'Tap "Type it in" to see the letters it read, and change any that are wrong. Answers update as you type. Scanned words are also checked against the grid, so small mistakes usually fix themselves.',
    ],
    [
      'Which dictionary does it use?',
      'ENABLE, a free public list of about 173,000 words that most letter-tile word games are based on. It leaves out abbreviations and names, so suggested words should be playable. Some games add their own newer slang, which may not be listed.',
    ],
    ['Is my screenshot uploaded anywhere?', 'No. The picture never leaves your device.'],
    [
      'Do you count visitors?',
      'Yes, anonymously. A small counter called GoatCounter shows how many people visit, and general details such as country, browser and the site they came from. It uses no cookies, and it never sees your screenshots or the letters you type.',
    ],
    ['Do I need an account?', 'No. The solver is free to use without signing up.'],
    [
      'Will there be a phone app?',
      'There\'s a test version for Android: <a href="https://github.com/DielzSteven/Wordwise/releases/latest/download/wordwise.apk">download the WordWise app</a>. It adds a "Last one" button that loads your newest screenshot with one tap. It needs your OK to see your photos, it only looks at screenshots, and they\'re still read on your phone. It isn\'t on the Play Store yet, so Android will warn you before installing it. An iPhone app is planned. Until then, you can put this page on your home screen, where it opens like an app and works without internet.',
    ],
  ]
    .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
    .join('');

  // mode tabs
  const tabs = (a, b, pa, pb, on) => {
    $(a).setAttribute('aria-selected', on);
    $(b).setAttribute('aria-selected', !on);
    if (pa) $(pa).hidden = !on;
    if (pb) $(pb).hidden = on;
  };
  let TAB = 5;
  const mode = m => {
    ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].forEach((t, i) => $(t).setAttribute('aria-selected', i + 1 === m));
    $('ws').hidden = m !== 1;
    $('ll').hidden = m !== 2;
    $('cw').hidden = m !== 3;
    $('dc').hidden = m !== 4;
    $('gw').hidden = m !== 5;
    $('sd').hidden = m !== 6;
    $('nolist').hidden = m === 6;
    TAB = m;
    if (m === 5) load5();
    else if (m === 6) sdDraw();
    else if (m > 1) {
      loadDict();
      ready();
    }
  };
  $('m1').onclick = () => mode(1);
  $('m2').onclick = () => mode(2);
  $('m3').onclick = () => mode(3);
  $('m4').onclick = () => mode(4);
  $('m5').onclick = () => mode(5);
  $('m6').onclick = () => mode(6);
  $('w1').onclick = () => {
    tabs('w1', 'w2', null, null, true);
    $('drop').hidden = false;
    $('edit').hidden = true;
  };
  $('w2').onclick = () => {
    tabs('w1', 'w2', null, null, false);
    $('drop').hidden = true;
    $('edit').hidden = false;
  };

  // ---- word search ----
  const ex = {
    g: 'EOEREVLOSEIS\nLTSALETTERRK\nIERSWNNSDTFF\nTMLCGRVOWELE\nEOLZELFFUHSW\nTUHTZFOLDOIO\nEWTCTURHDIAR\nAADTRNPEDPCD\nPAWIRAIWWBBE\nWSCOREEHYSDK\nBONUSGCSCANB\nWNRRPIBROLLA',
    w: 'LETTER, DICE, WORD, SEARCH, PUZZLE, SOLVE, PATTERN, ROLL, SCORE, BONUS, SCAN, GRID, CLUE, TILE, ANSWER, SHUFFLE, HINT, VOWEL',
  };
  // away for half an hour or more: start clean, so the last puzzle isn't in the way. Hopping to the game and back is much shorter than that, so nothing is lost
  // mid-puzzle, and the last one can be brought back. Examples nobody has replaced, and choices like Quick or Play it safe, stay as they are
  const AWAY = 18e5,
    FRESH = {
      'ws-solver3': [v => (v.g || v.w) && v.g !== ex.g, () => ({ g: '', w: '' })],
      'll-solver2': [
        v =>
          (v.found || (v.cols || []).some(Boolean)) &&
          (v.cols || []).join() !== 'RFTD,IAE,VDCR,IOT,FNTA,NUEG,DLT',
        () => ({ cols: ['', '', ''], found: '', len: 3 }),
      ],
      'cw-solver': [v => v.p || v.x || v.i || (v.b || []).some(Boolean), () => ({ p: '', x: '', i: '' })],
      'dice-solver': [
        v => (v.rack && v.rack !== 'BVESLIP') || (v.used || []).some(Boolean),
        () => ({ rack: '', rows: [3, 4, 5, 6, 7].map(n => Array(n).fill('')), used: [0, 0, 0, 0, 0] }),
      ],
      'gw-finder2': [
        v => (v.r || []).length || v.x || v.a || (v.g || []).some(Boolean) || (v.y || []).some(Boolean),
        v => ({
          wl: !!v.wl,
          rare: v.rare !== false,
          g: ['', '', '', '', ''],
          y: ['', '', '', '', ''],
          r: [],
        }),
      ],
    };
  const seen = () => store('ww-seen', Date.now()),
    stale = () => {
      const t = store('ww-seen');
      return !!t && Date.now() - t >= AWAY;
    };
  function startFresh() {
    const old = {};
    for (const k in FRESH) {
      const v = store(k);
      if (v && FRESH[k][0](v)) {
        old[k] = v;
        store(k, FRESH[k][1](v));
      }
    }
    if (Object.keys(old).length) store('ww-old', { old, show: true });
  }
  if (stale()) startFresh();
  seen();
  {
    const o = store('ww-old');
    if (o && o.show) {
      store('ww-old', { old: o.old, show: false });
      $('wfresh').hidden = false;
    }
  }
  $('wback').onclick = () => {
    const o = store('ww-old');
    if (o) for (const k in o.old) store(k, o.old[k]);
    try {
      localStorage.removeItem('ww-old');
    } catch (e) {}
    seen();
    location.reload();
  };
  $('wfx').onclick = () => {
    $('wfresh').hidden = true;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) seen();
    else if (stale()) {
      startFresh();
      seen();
      location.reload();
    } else seen();
  });
  addEventListener('pagehide', seen);
  {
    let t = 0;
    const use = () => {
      if (Date.now() - t > 2e4) {
        t = Date.now();
        seen();
      }
    };
    addEventListener('pointerdown', use, { passive: true });
    addEventListener('keydown', use);
  }
  const WS = store('ws-solver3') || ex;
  $('g').value = WS.g;
  $('w').value = WS.w;
  let res = [],
    sel = -1,
    cell = null;
  // words the scan wasn't sure of: w = the word now, was = what the scan read, pic = cut-out from the screenshot
  let chk = Array.isArray(WS.c) ? WS.c : [];
  // 1 while this puzzle came from a scan and its "safe to delete" note hasn't been closed
  let shot = WS.s ? 1 : 0;
  let wRefURL = null; // the screenshot being read, shown under the grid to compare
  // letters the scan wasn't sure of, by "row,column": what else each could be
  const WSOFT = new Map();
  const wSoftMsg = () =>
    WSOFT.size
      ? `${WSOFT.size} letter${WSOFT.size > 1 ? 's were' : ' was'} hard to read and ${WSOFT.size > 1 ? 'are' : 'is'} circled in red. Tap ${WSOFT.size > 1 ? 'each one' : 'it'} to check it.`
      : '';
  function wsolve() {
    const G = $('g')
      .value.toUpperCase()
      .split('\n')
      .map(r => r.replace(/[^A-Z?]/g, ''))
      .filter(Boolean); // ? = a letter the scan couldn't read
    const R = G.length,
      C = Math.max(0, ...G.map(r => r.length)),
      at = (r, c) => (r >= 0 && r < R && c >= 0 && c < G[r].length ? G[r][c] : '');
    const words = $('w')
      .value.toUpperCase()
      .split(/[,\n]+/)
      .map(x => x.trim())
      .filter(Boolean);
    res = words.map(w => {
      const k = w.replace(/[^A-Z]/g, '');
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++)
          for (const [dr, dc] of D) {
            let i = 0;
            while (i < k.length && at(r + i * dr, c + i * dc) === k[i]) i++;
            if (k && i === k.length)
              return { w, r, c, r2: r + (k.length - 1) * dr, c2: c + (k.length - 1) * dc };
          }
      return { w, miss: 1 };
    });
    chk = chk.filter(k => res.some(x => x.w === k.w));
    store('ws-solver3', { g: $('g').value, w: $('w').value, c: chk, s: shot });
    sel = -1;
    cell = null;
    $('wcell').hidden = true;
    $('grid').style.setProperty('--c', C);
    $('grid').innerHTML = G.map((r, y) =>
      [...r.padEnd(C, ' ')]
        .map((ch, x) => {
          const k = ch === '?' ? 'un' : WSOFT.has(y + ',' + x) ? 'dbt' : '';
          return `<b${k ? ` class="${k}"` : ''}>${esc(ch)}</b>`;
        })
        .join(''),
    ).join('');
    $('svg').setAttribute('viewBox', `0 0 ${C || 1} ${R || 1}`);
    $('svg').setAttribute('preserveAspectRatio', 'none');
    wdraw();
    cdraw();
    return res.filter(x => !x.miss).length;
  }
  function wdraw() {
    $('svg').innerHTML = res
      .map((x, i) =>
        x.miss || (sel >= 0 && sel !== i)
          ? ''
          : `<line x1="${x.c + 0.5}" y1="${x.r + 0.5}" x2="${x.c2 + 0.5}" y2="${x.r2 + 0.5}" stroke="${COLS[i % COLS.length]}" stroke-opacity=".45" stroke-width=".78" stroke-linecap="round"/>`,
      )
      .join('');
    {
      const f = res.filter(x => !x.miss).length,
        m = res.filter(x => x.miss).map(x => x.w);
      $('wprog').innerHTML = res.length
        ? `<b>${f} of ${res.length} found</b>${m.length ? ` · Not in the grid: ${m.map(esc).join(', ')}` : ''}`
        : '';
      $('wref').hidden = !(shot && wRefURL);
    }
    $('chips').innerHTML = res
      .map((x, i) => {
        const q = chk.some(k => k.w === x.w);
        return `<button class="chip${x.miss ? ' no' : q ? ' q' : ''}" data-i="${i}" aria-pressed="${sel === i}"${q ? ` aria-label="${esc(x.w)}, check this word"` : ''}>${x.miss ? '' : `<i style="background:${COLS[i % COLS.length]}"></i>`}<span class="wt">${esc(x.w)}</span>${q ? '<span class="qm" aria-hidden="true">?</span>' : ''}</button>`;
      })
      .join('');
  }
  $('chips').onclick = e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const i = +b.dataset.i;
    if (b.classList.contains('no')) {
      const j = chk.findIndex(k => k.w === res[i].w),
        c = $('wchk').querySelector(`[data-k="${j}"]`);
      if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    sel = sel === i ? -1 : i;
    wdraw();
  };
  // tap a letter: shows the words that run through it, and lets you correct it without retyping the grid
  const wRows = () =>
    $('g')
      .value.toUpperCase()
      .split('\n')
      .map(r => r.replace(/[^A-Z?]/g, ''))
      .filter(Boolean);
  const through = (r, c) =>
    res
      .map((x, i) => i)
      .filter(i => {
        const x = res[i];
        if (x.miss) return false;
        const n = Math.max(Math.abs(x.r2 - x.r), Math.abs(x.c2 - x.c)),
          a = Math.sign(x.r2 - x.r),
          b = Math.sign(x.c2 - x.c);
        for (let k = 0; k <= n; k++) if (x.r + k * a === r && x.c + k * b === c) return true;
        return false;
      });
  function cellDraw() {
    const el = $('wcell');
    $('grid')
      .querySelectorAll('.on')
      .forEach(b => b.classList.remove('on'));
    el.hidden = !cell;
    if (!cell) return;
    const [r, c] = cell,
      ch = (wRows()[r] || '')[c] || '',
      C = +$('grid').style.getPropertyValue('--c'),
      ws = through(r, c);
    $('grid').children[r * C + c].classList.add('on');
    const dz = WSOFT.get(r + ',' + c);
    el.innerHTML = wfill
      ? wLineTools(r, c)
      : (dz && ch !== '?'
          ? `<p class="dbtnote">This letter was hard to read. It looks like ${esc(ch)}${dz !== '?' ? `, but it could be ${esc(dz)}` : ''}. Which is it?</p><div class="fixchips">${[
              ch,
              dz,
            ]
              .filter((x, i, a) => x && x !== '?' && a.indexOf(x) === i)
              .map(x => `<button type="button" class="chip" data-fix="${esc(x)}">${esc(x)}</button>`)
              .join('')}</div>`
          : '') +
        `<p>${ch === '?' ? "The scan couldn't read this letter." : ws.length ? `<b>${ch}</b> is in ${ws.length === 1 ? 'this word' : 'these words'}:` : `<b>${ch}</b> isn't in any word found so far.`}</p>${ws.length ? `<div class="chips">${ws.map(i => `<button class="chip" data-i="${i}" aria-pressed="${sel === i}"><i style="background:${COLS[i % COLS.length]}"></i>${esc(res[i].w)}</button>`).join('')}</div>` : ''}${wfill ? '' : `<form><label for="wfix">Wrong letter?</label><input type="text" id="wfix" maxlength="1" value="${ch === '?' ? '' : ch}" aria-label="Correct letter for row ${r + 1}, column ${c + 1}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn o">Change</button></form>`}` +
        wLineTools(r, c);
  }
  // rows and columns: add one the scan missed (then type its letters in one go), or delete an extra one
  let wfill = null,
    wundo = null;
  function wLineTools(r, c) {
    const G = wRows(),
      C = Math.max(...G.map(x => x.length)),
      R = G.length;
    if (wfill) {
      const n = wfill.k === 'r' ? C : R,
        cur = wfill.k === 'r' ? G[wfill.i] : G.map(x => x[wfill.i] || '').join('');
      return `<form class="wline" data-line="1"><label for="wlin">Type the ${n} letters of the new ${wfill.k === 'r' ? `row, left to right` : `column, top to bottom`}</label><input type="text" id="wlin" maxlength="${n}" value="${esc(cur.replace(/\?/g, ''))}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${'?'.repeat(Math.min(n, 12))}"><button class="btn">Save</button></form>`;
    }
    return `<details class="wrc"><summary>A row or column missing, or one too many?</summary><div class="wrcb">
<button type="button" class="chip" data-op="ra">+ Row above</button><button type="button" class="chip" data-op="rb">+ Row below</button><button type="button" class="chip" data-op="rd">Delete this row</button>
<button type="button" class="chip" data-op="ca">+ Column left</button><button type="button" class="chip" data-op="cb">+ Column right</button><button type="button" class="chip" data-op="cd">Delete this column</button></div></details>`;
  }
  function wLineOp(op) {
    WSOFT.clear();
    const [r, c] = cell,
      G = wRows(),
      C = Math.max(...G.map(x => x.length)),
      R = G.length;
    wundo = $('g').value;
    let msg = '';
    if (op === 'ra' || op === 'rb') {
      const i = op === 'ra' ? r : r + 1;
      G.splice(i, 0, '?'.repeat(C));
      cell = [i, 0];
      wfill = { k: 'r', i };
      msg = `Added a row (row ${i + 1}).`;
    } else if (op === 'ca' || op === 'cb') {
      const i = op === 'ca' ? c : c + 1;
      for (let y = 0; y < R; y++) {
        const x = G[y].padEnd(C, '?');
        G[y] = x.slice(0, i) + '?' + x.slice(i);
      }
      cell = [0, i];
      wfill = { k: 'c', i };
      msg = `Added a column (column ${i + 1}).`;
    } else if (op === 'rd') {
      if (R < 2) return;
      G.splice(r, 1);
      cell = null;
      wfill = null;
      msg = `Deleted row ${r + 1}.`;
    } else if (op === 'cd') {
      if (C < 2) return;
      for (let y = 0; y < R; y++) G[y] = G[y].slice(0, c) + G[y].slice(c + 1);
      cell = null;
      wfill = null;
      msg = `Deleted column ${c + 1}.`;
    }
    const keep = cell;
    $('g').value = G.join('\n');
    wsolve();
    cell = keep;
    wdraw();
    cellDraw();
    $('wst').innerHTML =
      `${esc(msg)} ${wcount()}. <button type="button" class="chip" id="wundo">Undo</button>`;
    const l = $('wlin');
    if (l) l.focus();
  }
  $('grid').onclick = e => {
    const b = e.target.closest('b');
    if (!b || b.textContent === ' ') return;
    wfill = null;
    const i = [...$('grid').children].indexOf(b),
      C = +$('grid').style.getPropertyValue('--c'),
      r = Math.floor(i / C),
      c = i % C;
    if (cell && cell[0] === r && cell[1] === c) {
      cell = null;
      sel = -1;
    } else {
      cell = [r, c];
      const t = through(r, c);
      sel = t.length ? t[0] : -1;
    }
    wdraw();
    cellDraw();
  };
  $('wcell').onclick = e => {
    const fx = e.target.closest('[data-fix]');
    if (fx) {
      $('wfix').value = fx.dataset.fix;
      $('wcell').querySelector('form:not([data-line])').requestSubmit();
      return;
    }
    const o = e.target.closest('[data-op]');
    if (o) {
      wLineOp(o.dataset.op);
      return;
    }
    const b = e.target.closest('[data-i]');
    if (!b) return;
    sel = +b.dataset.i;
    wdraw();
    cellDraw();
  };
  $('wcell').addEventListener('focusin', e => {
    if (e.target.id === 'wfix') e.target.select();
  });
  $('wcell').onsubmit = e => {
    e.preventDefault();
    if (e.target.dataset.line) {
      const v = $('wlin')
          .value.toUpperCase()
          .replace(/[^A-Z?]/g, ''),
        G = wRows(),
        C = Math.max(...G.map(x => x.length)),
        f = wfill;
      if (f.k === 'r') G[f.i] = v.padEnd(C, '?').slice(0, C);
      else
        G.forEach((x, y) => {
          G[y] = x.slice(0, f.i) + (v[y] || '?') + x.slice(f.i + 1);
        });
      wfill = null;
      $('g').value = G.join('\n');
      wsolve();
      $('wst').textContent = `Saved the new ${f.k === 'r' ? 'row' : 'column'}. ${wcount()}.`;
      return;
    }
    const v = $('wfix')
        .value.toUpperCase()
        .replace(/[^A-Z]/g, ''),
      [r, c] = cell,
      G = wRows(),
      was = G[r][c];
    if (v) WSOFT.delete(r + ',' + c);
    if (!v || v === was) {
      cell = null;
      sel = -1;
      wsolve();
      wdraw();
      cellDraw();
      $('wst').textContent = wSoftMsg() || wcount();
      return;
    }
    const before = new Set(res.filter(x => !x.miss).map(x => x.w));
    G[r] = G[r].slice(0, c) + v + G[r].slice(c + 1);
    $('g').value = G.join('\n');
    wsolve();
    // a word that only went missing because of this letter doesn't need checking any more
    chk = chk.filter(k => {
      const x = res.find(x => x.w === k.w);
      return x.miss || k.was !== k.w;
    });
    wsolve();
    const now = res.filter(x => !x.miss && !before.has(x.w)).map(x => x.w);
    $('wst').textContent =
      `Changed ${was} to ${v}. ${wcount()}.${now.length ? ` New: ${now.join(', ')}.` : ''}`;
  };
  const wcount = () => `Found ${res.filter(x => !x.miss).length} of ${res.length} words`;
  $('wst').addEventListener('click', e => {
    if (e.target.id !== 'wundo' || wundo === null) return;
    $('g').value = wundo;
    wundo = null;
    wfill = null;
    wsolve();
    $('wst').textContent = `Undone. ${wcount()}.`;
  });
  // "Check these words" list: compare with the cut-out, then confirm, fix or remove
  const CMAX = 6,
    cbtn = (k, v) => (!v.trim() ? 'Remove' : v.trim().toUpperCase() === k.w ? "It's right" : 'Save');
  // only say the screenshot can go when nothing is left to check against it
  function shotNote() {
    const ok = shot && !chk.length && res.length && res.every(x => !x.miss);
    $('wdone').innerHTML = ok
      ? `<span><b>${res.length > 1 ? `All ${res.length} words found.` : 'Word found.'}</b> The puzzle stays here, so you can delete the screenshot.</span><button class="btn o" id="wgot">Got it</button>`
      : '';
  }
  $('wdone').onclick = e => {
    if (e.target.id !== 'wgot') return;
    shot = 0;
    wsolve();
  };
  $('wrefimg').onclick = () => $('wrefimg').classList.toggle('big');
  function cdraw() {
    const n = chk.length;
    shotNote();
    $('wchk').hidden = !n;
    $('wchk').innerHTML = n
      ? `<h3>Check ${n} word${n > 1 ? 's' : ''}</h3><p>${chk.some(k => k.pic) ? 'Compare with the picture from your screenshot.' : 'The scan may have misread these.'} Empty the box to remove a word.</p>` +
        chk
          .slice(0, CMAX)
          .map((k, i) => {
            const miss = res.find(x => x.w === k.w).miss,
              v = k.v ?? k.w;
            return `<div class="wck" data-k="${i}">${k.pic ? `<img src="${esc(k.pic)}" alt="This word in your screenshot">` : ''}<p>${miss ? `<b>${esc(k.w)}</b> ${k.tried ? "isn't in the grid either." : "isn't in the grid."}` : `The scan read <b>${esc(k.was)}</b>. Changed to <b>${esc(k.w)}</b> to match the grid.`}</p><form><input type="text" value="${esc(v)}" aria-label="Correct spelling of ${esc(k.w)}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn${cbtn(k, v) === 'Save' ? '' : ' o'}">${cbtn(k, v)}</button></form></div>`;
          })
          .join('') +
        (n > CMAX ? `<p>${n - CMAX} more after these.</p>` : '')
      : '';
  }
  $('wchk').oninput = e => {
    const c = e.target.closest('.wck'),
      k = chk[+c.dataset.k],
      b = c.querySelector('button');
    k.v = e.target.value;
    b.textContent = cbtn(k, k.v);
    b.classList.toggle('o', b.textContent !== 'Save');
  };
  $('wchk').onsubmit = e => {
    e.preventDefault();
    const c = e.target.closest('.wck'),
      i = +c.dataset.k,
      k = chk[i],
      v = (k.v ?? k.w)
        .toUpperCase()
        .replace(/[,\n]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (v === k.w) chk.splice(i, 1);
    else {
      const l = res.map(x => x.w),
        j = l.indexOf(k.w);
      if (v) l[j] = v;
      else l.splice(j, 1);
      $('w').value = l.join(', ');
      // keep it on the list if the new spelling isn't in the grid either
      chk[i] = { w: v, pic: k.pic, was: k.was, tried: 1 };
    }
    wsolve();
    const r = v && res.find(x => x.w === v);
    if (v !== k.w && r && !r.miss) {
      chk = chk.filter(x => x.w !== v);
      wsolve();
      sel = res.indexOf(res.find(x => x.w === v));
      wdraw();
    }
    $('wst').textContent = wcount() + (chk.length ? `. ${chk.length} left to check.` : '');
    const nx = $('wchk').querySelector(`[data-k="${Math.min(i, chk.length - 1, CMAX - 1)}"] button`);
    if (nx) nx.focus({ preventScroll: true });
    else if ($('wgot')) $('wgot').focus({ preventScroll: true });
  };
  $('g').oninput = () => {
    WSOFT.clear();
    wsolve();
    $('wst').textContent = wcount();
  };
  $('w').oninput = () => {
    wsolve();
    $('wst').textContent = wcount();
  };
  function lev(a, b) {
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const q = [i];
      for (let j = 1; j <= b.length; j++)
        q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = q;
    }
    return p[b.length];
  }
  // nudge a misread word to the closest run of letters in the grid: same length first, then one longer, and one shorter only for long words
  function snap(words, grid) {
    const G = grid.split('\n'),
      R = G.length,
      C = G[0] ? G[0].length : 0,
      at = (r, c) => (r >= 0 && r < R && c >= 0 && c < C ? G[r][c] : '');
    return words.map(w => {
      const k = w.replace(/[^A-Z]/g, '');
      let best = null,
        bm = 1e9,
        bs = 1e9;
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++)
          for (const [dr, dc] of D) {
            let t = '';
            for (let i = 0; i <= k.length; i++) {
              const ch = at(r + i * dr, c + i * dc);
              if (!ch) break;
              t += ch;
            }
            for (const L of [k.length, k.length + 1, k.length - 1]) {
              if (L < 3 || L > t.length || (L < k.length && k.length < 6)) continue;
              const m = lev(k, t.slice(0, L)),
                s = m + (L === k.length ? 0 : L > k.length ? 0.1 : 0.2);
              if (s < bs) {
                bs = s;
                bm = m;
                best = t.slice(0, L);
              }
            }
          }
      if (bm === 0 || bm > Math.max(1, Math.floor(k.length / 4))) return w;
      if (best.length !== k.length) return best;
      let j = 0;
      return [...w].map(ch => (/[A-Z]/.test(ch) ? best[j++] : ch)).join('');
    });
  }
  let job = 0,
    run = null,
    last = null;
  async function scan(f, cropped) {
    if (!f) return;
    if (!cropped) {
      if (wRefURL) URL.revokeObjectURL(wRefURL);
      wRefURL = URL.createObjectURL(f);
      $('wrefimg').src = wRefURL;
      $('wrefimg').classList.remove('big');
    }
    const my = ++job;
    if (run && run.stop) run.stop(); // a newer picture replaces the one being read
    if (!cropped) last = f;
    $('wcrop').hidden = true;
    $('wst').textContent = 'Reading your screenshot…';
    $('wst').classList.add('busy');
    shot = 0;
    wsolve();
    try {
      await new Promise(r => setTimeout(r, 30));
      if (my !== job) return;
      const o = await (run = OCR.read(f));
      if (my !== job) return;
      const fin = snap(o.words, o.grid);
      $('g').value = o.grid;
      $('w').value = fin.join(', ');
      chk = [];
      WSOFT.clear();
      {
        const C0 = o.grid.split('\n')[0].length;
        (o.soft || []).forEach(i => {
          const c = o.cells[i];
          if (c && c[0] !== '?') WSOFT.set(((i / C0) | 0) + ',' + (i % C0), c[2]);
        });
      }
      wsolve();
      shot = 1;
      // doubtful: the spelling was changed to fit the grid, or the word isn't in the grid at all
      fin.forEach((w, i) => {
        if ((w !== o.words[i] || (res.find(x => x.w === w) || {}).miss) && !chk.some(k => k.w === w))
          chk.push({ w, was: o.words[i], pic: o.pic(i) });
      });
      const n = wsolve();
      const G = o.grid.split('\n');
      $('wst').textContent = o.words.length
        ? `Read the grid (${G[0].length} across, ${G.length} down) and ${o.words.length} words. Found ${n} of them.${chk.length ? ` Please check ${chk.length}, below the grid.` : ''}${WSOFT.size ? ' ' + wSoftMsg() : ''}`
        : 'Read the grid, but not the word list. Tap "Type it in" and add the words.';
      // few words found usually means the wrong part of the picture was read
      $('wcrop').hidden = n >= 0.5 * res.length && res.length > 0;
      $('grid').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      if (my !== job) return;
      $('wst').textContent =
        'Couldn\'t find a letter grid in that picture. If it\'s a photo of the screen taken with a camera, use a screenshot instead (Android: press power and volume-down together. iPhone: side button and volume-up, or side button and Home on older models). Select the puzzle yourself, or tap "Type it in".';
      $('wcrop').hidden = false;
    } finally {
      if (my === job) {
        $('wst').classList.remove('busy');
        run = null;
      }
    }
  }
  // ---- select the puzzle yourself: drag a box over the part of the picture to read ----
  const cropBox = () => {
    let b,
      d = null;
    const dlg = $('crop'),
      stage = $('cstage'),
      img = $('cimg'),
      box = $('cbox'),
      cl = (v, a, z) => Math.max(a, Math.min(z, v)),
      MIN = 0.08;
    // the box is kept as fractions of the picture, so turning the phone doesn't move it
    const show = () => {
      for (const [k, v] of Object.entries({ left: b.x, top: b.y, width: b.w, height: b.h }))
        box.style[k] = v * 100 + '%';
      $('cgo').disabled = b.w < MIN || b.h < MIN;
    };
    const reset = () => {
      const tall = img.naturalHeight > 1.3 * img.naturalWidth;
      b = tall ? { x: 0.02, y: 0.3, w: 0.96, h: 0.63 } : { x: 0.25, y: 0.1, w: 0.5, h: 0.8 };
      show();
    };
    const at = e => {
      const r = stage.getBoundingClientRect();
      return [cl((e.clientX - r.left) / r.width, 0, 1), cl((e.clientY - r.top) / r.height, 0, 1)];
    };
    stage.onpointerdown = e => {
      if (e.button) return;
      e.preventDefault();
      stage.setPointerCapture(e.pointerId);
      const [x, y] = at(e),
        h = e.target.dataset.h;
      d = { m: h || (e.target === box ? 'move' : 'draw'), x, y, b: { ...b } };
    };
    stage.onpointermove = e => {
      if (!d) return;
      const [x, y] = at(e),
        dx = x - d.x,
        dy = y - d.y,
        o = d.b;
      if (d.m === 'draw') {
        if (Math.abs(dx) < 0.02 && Math.abs(dy) < 0.02) return;
        b = { x: Math.min(x, d.x), y: Math.min(y, d.y), w: Math.abs(dx), h: Math.abs(dy) };
      } else if (d.m === 'move') b = { ...o, x: cl(o.x + dx, 0, 1 - o.w), y: cl(o.y + dy, 0, 1 - o.h) };
      else {
        let l = o.x,
          t = o.y,
          r = o.x + o.w,
          q = o.y + o.h;
        if (d.m.includes('w')) l = cl(l + dx, 0, r - MIN);
        if (d.m.includes('e')) r = cl(r + dx, l + MIN, 1);
        if (d.m.includes('n')) t = cl(t + dy, 0, q - MIN);
        if (d.m.includes('s')) q = cl(q + dy, t + MIN, 1);
        b = { x: l, y: t, w: r - l, h: q - t };
      }
      show();
    };
    stage.onpointerup = stage.onpointercancel = () => {
      d = null;
    };
    const close = () => {
      if (dlg.close) dlg.close();
      else dlg.removeAttribute('open');
      URL.revokeObjectURL(img.src);
      img.removeAttribute('src');
    };
    $('creset').onclick = reset;
    $('ccancel').onclick = close;
    dlg.oncancel = e => {
      e.preventDefault();
      close();
    };
    $('cgo').onclick = () => {
      const W = img.naturalWidth,
        H = img.naturalHeight,
        w = b.w * W,
        h = b.h * H,
        z = Math.max(1, Math.min(3, 1100 / w)),
        c = document.createElement('canvas');
      // small selections are enlarged, because the scanner expects phone-sized letters
      c.width = Math.round(w * z);
      c.height = Math.round(h * z);
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, b.x * W, b.y * H, w, h, 0, 0, c.width, c.height);
      close();
      c.toBlob(f => scan(f, 1));
    };
    return f => {
      img.onload = () => {
        if (dlg.showModal) dlg.showModal();
        else dlg.setAttribute('open', '');
        reset();
      };
      img.src = URL.createObjectURL(f);
    };
  };
  const openCrop = cropBox();
  $('wcrop').onclick = () => {
    if (last) openCrop(last);
  };
  $('file').onchange = e => {
    scan(e.target.files[0]);
    e.target.value = '';
  };
  const dz = $('drop');
  dz.ondragover = e => {
    e.preventDefault();
    dz.classList.add('over');
  };
  dz.ondragleave = () => dz.classList.remove('over');
  dz.ondrop = e => {
    e.preventDefault();
    dz.classList.remove('over');
    scan(e.dataTransfer.files[0]);
  };
  {
    wsolve();
    $('wst').textContent = $('g').value === ex.g ? `Sample puzzle: f${wcount().slice(1)}` : wcount();
  }

  // ---- slide words ----
  const LS = store('ll-solver2') || {
    cols: ['RFTD', 'IAE', 'VDCR', 'IOT', 'FNTA', 'NUEG', 'DLT'],
    found: 'DIVINED DIVING',
    len: 7,
  };
  let CW = null,
    RW = null,
    CL = [],
    RL = [],
    loading = false;
  // words the game turned down. They're never suggested again on this device. Wordle has its own list, because it's a different game
  const NO = (x => ({ g: x.g || [], wl: x.wl || [] }))(store('ww-no') || {});
  let ALLW = null,
    ALL5 = null,
    no5 = '';
  function noApply() {
    if (ALLW) {
      const s = new Set(NO.g),
        f = w => !s.has(w);
      [CL, RL] = ALLW.map(l => (s.size ? l.filter(f) : l));
      CW = new Set(CL);
      RW = new Set(RL);
    }
    if (ALL5) {
      const l = GS.wl ? NO.wl : NO.g,
        s = new Set(l),
        f = w => !s.has(w);
      no5 = l.join();
      [GC5, GR5] = ALL5.map(l => (s.size ? l.filter(f) : l));
      GALL = new Set([...GC5, ...GR5]);
    }
  }
  const noDraw = () => {
    noApply();
    if (CW) {
      jlDraw();
      if (DMODE === 'gold') goldDraw();
      for (const [k, f] of [
        [2, lsolve],
        [3, csolve],
        [4, dsolve],
      ])
        if (solved.has(k)) f();
    }
    if (ALL5) gwRender();
    noList();
  };
  const noKey = () => (TAB === 5 && GS.wl ? 'wl' : 'g');
  function noAdd(w, k = noKey()) {
    w = w.toUpperCase();
    if (!/^[A-Z]{2,15}$/.test(w) || NO[k].includes(w)) return;
    NO[k].push(w);
    store('ww-no', NO);
    noDraw();
    noSay(`<b>${w}</b> won't be suggested again.`, 'Undo', () => {
      noDel(w, k);
      noSay('');
    });
  }
  function noDel(w, k) {
    NO[k] = NO[k].filter(x => x !== w);
    store('ww-no', NO);
    noDraw();
  }
  let noT = 0;
  function noSay(h, btn, go) {
    const e = $('nosay');
    e.hidden = !h;
    clearTimeout(noT);
    if (!h) return;
    e.innerHTML = `<span>${h}</span><button type="button">${btn}</button>`;
    e.lastChild.onclick = go;
    noT = setTimeout(() => noSay(''), 9000);
  }
  const noAsk = w => noSay(`Did your game turn down <b>${w}</b>?`, 'Not accepted', () => noAdd(w));
  const noBtn = w =>
    `<button type="button" class="nob" data-no="${w}" aria-label="${w} was not accepted">Not accepted</button>`;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-no]');
    if (!b) return;
    if (b.dataset.undo) undo();
    noAdd(b.dataset.no);
  });
  const LEX = JSON.stringify(['RFTD', 'IAE', 'VDCR', 'IOT', 'FNTA', 'NUEG', 'DLT']),
    isEx = () => JSON.stringify(LS.cols) === LEX;
  const lsave = () => {
    store('ll-solver2', LS);
    $('lex').hidden = !isEx();
  };
  // undo: each step knows how to put itself back
  const LU = [],
    lundo = f => {
      if (f) {
        LU.push(f);
        if (LU.length > 30) LU.shift();
      }
      document.querySelectorAll('.lundo').forEach(b => (b.hidden = !LU.length));
    };
  const lshow = () => {
    $('fnd').value = LS.found;
    drawCols();
    lsave();
    lsolve();
  };
  const lsnap = () => {
    const o = JSON.stringify(LS);
    return () => {
      Object.assign(LS, JSON.parse(o));
      $('lscan').textContent = '';
    };
  };
  document.querySelectorAll('.lundo').forEach(
    b =>
      (b.onclick = () => {
        const f = LU.pop();
        if (f) {
          f();
          lshow();
        }
        lundo();
      }),
  );
  let LSOFT = [];
  $('cols').addEventListener('click', e => {
    const b = e.target.closest('[data-lv]');
    if (!b) return;
    const i = +b.dataset.lc,
      j = +b.dataset.lj,
      v = b.dataset.lv,
      c = LS.cols[i] || '';
    LS.cols[i] = c.slice(0, j) + v + c.slice(j + 1);
    LSOFT = LSOFT.filter(z => !(z.c === i && z.j === j));
    lsave();
    drawCols();
    lsolve();
  });
  function drawCols() {
    LSOFT = LSOFT.filter(z => LS.cols[z.c] && LS.cols[z.c][z.j]);
    $('cols').innerHTML = LS.cols
      .map(
        (c, i) =>
          `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><label for="c${i}" style="flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--acc);color:#fff;font-weight:800;font-size:14px">${i + 1}</label><input type="text" id="c${i}" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" style="font-weight:800;letter-spacing:4px;font-size:20px;flex:1;min-width:0${LSOFT.some(z => z.c === i) ? ';box-shadow:0 0 0 3px #e0352b' : ''}">${LSOFT.filter(
            z => z.c === i,
          )
            .map(z => {
              const ch = c[z.j];
              return `<div class="fixchips" style="flex-basis:100%;margin:2px 0 4px 38px;align-items:center"><span class="dbtnote" style="font-size:14px">Letter ${z.j + 1} (${esc(ch)}) was hard to read. Which is it?</span>${[
                ch,
                z.alt,
              ]
                .filter((x, k, a) => x && x !== '?' && a.indexOf(x) === k)
                .map(
                  x =>
                    `<button type="button" class="chip" data-lc="${i}" data-lj="${z.j}" data-lv="${esc(x)}">${esc(x)}</button>`,
                )
                .join('')}</div>`;
            })
            .join('')}</div>`,
      )
      .join('');
    LS.cols.forEach((c, i) => {
      const el = $('c' + i);
      el.value = c;
      el.oninput = () => {
        el.value = el.value.replace(/[^a-z]/gi, '').toUpperCase();
        LS.cols[i] = el.value;
        const had = LSOFT.some(z => z.c === i);
        LSOFT = LSOFT.filter(z => z.c !== i);
        lsave();
        lsolve();
        if (had) drawCols();
      };
    });
  }
  function words(len) {
    const cols = LS.cols.slice(0, len).map(c => [...new Set(c.toUpperCase().replace(/[^A-Z]/g, ''))]);
    const out = new Set();
    if (cols.length < len || cols.some(x => !x.length)) return [];
    const rec = (i, w) => {
      if (i === len) {
        if (CW.has(w) || RW.has(w)) out.add(w);
        return;
      }
      for (const ch of cols[i]) rec(i + 1, w + ch);
    };
    rec(0, '');
    return [...out];
  }
  function lsolve() {
    if (!CW) return;
    const found = new Set(
      LS.found
        .toUpperCase()
        .split(/[^A-Z]+/)
        .filter(Boolean),
    );
    const lens = [];
    for (let l = 3; l <= LS.cols.length; l++) lens.push(l);
    if (!lens.includes(LS.len)) LS.len = lens[lens.length - 1] || 3;
    const left = l => words(l).filter(w => !found.has(w));
    $('rounds').innerHTML = lens
      .map(
        l =>
          `<button class="chip" data-l="${l}" aria-pressed="${l === LS.len}">${l} letters · ${left(l).length}</button>`,
      )
      .join('');
    const all = left(LS.len),
      com = all.filter(w => CW.has(w)).sort(),
      rar = all.filter(w => !CW.has(w)).sort();
    const chips = (l, st) =>
      `<div class="chips">${l.map(w => `<button class="chip" data-w="${esc(w)}" style="${st}">${esc(w)}</button>`).join('')}</div>`;
    $('lst').textContent =
      LS.cols.length < 3
        ? 'Add at least 3 columns to start.'
        : LS.cols.slice(0, LS.len).some(c => !c)
          ? 'Fill in every column to see words.'
          : `${all.length} ${LS.len}-letter word${all.length === 1 ? '' : 's'} to try`;
    $('lout').innerHTML =
      (com.length
        ? `<p class="fl" style="margin-top:8px">Common words</p>${chips(com, 'background:#ffc21a;color:#10144a')}`
        : '') + (rar.length ? `<p class="fl" style="margin-top:16px">Less common</p>${chips(rar, '')}` : '');
  }
  const unpack = s => {
    let p = '';
    return s.split(' ').map(t => (p = p.slice(0, parseInt(t[0], 36)) + t.slice(1)));
  }; // see build-dict.js
  const json = f =>
    fetch(f).then(r => {
      if (!r.ok) throw 0;
      return r.json();
    });
  // work out a game the first time it's opened, not all of them at once. The short wait lets the tab appear first
  const solved = new Set(),
    ready = () => {
      const m = TAB;
      if (!CW || solved.has(m)) return;
      solved.add(m);
      setTimeout(() => ({ 2: lsolve, 3: csolve, 4: dsolve })[m](), 30);
    };
  function loadDict() {
    if (CW || loading) return;
    loading = true;
    json('dict.json')
      .then(([c, r]) => {
        ALLW = [unpack(c), unpack(r)];
        noApply();
        if (TAB > 1 && TAB < 5) ready();
        if (DMODE === 'letters') jlDraw();
        if (DMODE === 'gold') goldDraw();
      })
      .catch(() => {
        loading = false;
        $('cst').textContent =
          $('dst').textContent =
          $('lst').textContent =
            'The dictionary did not load. Tap the tab again to retry.';
      });
  }
  let loading5 = false;
  function load5() {
    if (GC5 || loading5) return;
    loading5 = true;
    json('words5.json')
      .then(([c, r]) => {
        ALL5 = [c.split(' '), r.split(' ')];
        noApply();
        gwSolve();
      })
      .catch(() => {
        loading5 = false;
        $('gwhead').textContent = 'The words did not load. Tap Guess word again to retry.';
      });
  }
  $('rounds').onclick = e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    LS.len = +b.dataset.l;
    lsave();
    lsolve();
  };
  $('lout').onclick = e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const w = b.dataset.w;
    LS.found = (LS.found.trim() + ' ' + w).trim();
    $('fnd').value = LS.found;
    lsave();
    lsolve();
    lundo(() => {
      LS.found = LS.found
        .split(/[^A-Za-z]+/)
        .filter(x => x && x.toUpperCase() !== w)
        .join(' ');
    });
    noSay(`<b>${w}</b> is marked as found.`, 'Not accepted', () => {
      LS.found = LS.found
        .split(/[^A-Za-z]+/)
        .filter(x => x && x.toUpperCase() !== w)
        .join(' ');
      $('fnd').value = LS.found;
      lsave();
      noAdd(w);
    });
  };
  $('fnd').value = LS.found;
  $('fnd').oninput = () => {
    LS.found = $('fnd').value;
    lsave();
    lsolve();
  };
  $('add').onclick = () => {
    if (LS.cols.length >= 12) return;
    LS.cols.push('');
    LS.len = LS.cols.length;
    drawCols();
    lsave();
    lsolve();
    $('c' + (LS.cols.length - 1)).focus();
  };
  $('del').onclick = () => {
    if (!LS.cols.length) return;
    const c = LS.cols.pop(),
      n = LS.len;
    lundo(() => {
      LS.cols.push(c);
      LS.len = n;
    });
    LS.len = Math.min(LS.len, LS.cols.length);
    drawCols();
    lsave();
    lsolve();
  };
  const lblank = () => {
    lundo(lsnap());
    LS.cols = ['', '', ''];
    LS.len = 3;
    LS.found = '';
    lshow();
    if ($('ldrop').hidden) $('c0').focus();
    else {
      $('lscan').textContent = 'Cleared. Scan your new puzzle, or tap Undo to bring the last one back.';
      $('ldrop').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  $('clr').onclick = $('lexc').onclick = lblank;
  drawCols();

  // screenshot scan: find the yellow row, then the pale blue tiles stacked above and below it
  async function readSlide(file) {
    const img = await createImageBitmap(file),
      sc = Math.min(1, 1200 / img.width),
      W = Math.round(img.width * sc),
      H = Math.round(img.height * sc),
      N = W * H;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    const D = cx.getImageData(0, 0, W, H).data,
      lum = p => 0.299 * D[p * 4] + 0.587 * D[p * 4 + 1] + 0.114 * D[p * 4 + 2];
    // connected shapes inside a box, for every pixel that passes the test
    const shapes = (test, x0, y0, x1, y1) => {
      const w = x1 - x0,
        h = y1 - y0,
        m = new Uint8Array(w * h),
        out = [],
        st = [];
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) if (test((y + y0) * W + x + x0)) m[y * w + x] = 1;
      for (let i = 0; i < m.length; i++) {
        if (m[i] !== 1) continue;
        const px = [];
        let a = w,
          b = h,
          c = 0,
          d = 0;
        m[i] = 2;
        st.push(i);
        while (st.length) {
          const q = st.pop(),
            x = q % w,
            y = (q - x) / w;
          px.push(q);
          if (x < a) a = x;
          if (x > c) c = x;
          if (y < b) b = y;
          if (y > d) d = y;
          if (x > 0 && m[q - 1] === 1) {
            m[q - 1] = 2;
            st.push(q - 1);
          }
          if (x < w - 1 && m[q + 1] === 1) {
            m[q + 1] = 2;
            st.push(q + 1);
          }
          if (y > 0 && m[q - w] === 1) {
            m[q - w] = 2;
            st.push(q - w);
          }
          if (y < h - 1 && m[q + w] === 1) {
            m[q + w] = 2;
            st.push(q + w);
          }
        }
        if (px.length > 30)
          out.push({
            x: a + x0,
            y: b + y0,
            w: c - a + 1,
            h: d - b + 1,
            n: px.length,
            px: px.map(q => [(q % w) + x0, (q - (q % w)) / w + y0]),
          });
      }
      return out;
    };
    const pale = p => {
      const r = D[p * 4],
        g = D[p * 4 + 1],
        b = D[p * 4 + 2];
      return b > 215 && g > 185 && r > 145 && b >= r + 12 && g >= r - 4;
    };
    const lit = p => {
      const r = D[p * 4],
        g = D[p * 4 + 1],
        b = D[p * 4 + 2];
      return (r > 205 && g > 130 && b < 150 && r - b > 80) || (g > 170 && g - b > 50 && g - r > 40);
    };
    const tile = c =>
      c.w > 0.055 * W && c.w < 0.2 * W && c.h > 0.8 * c.w && c.h < 1.25 * c.w && c.n > 0.45 * c.w * c.h;
    // the dark letter in the middle of a tile
    const ink = t => {
      const x0 = t.x + Math.round(0.1 * t.w),
        x1 = t.x + Math.round(0.9 * t.w),
        y0 = t.y + Math.round(0.1 * t.h),
        y1 = t.y + Math.round(0.88 * t.h),
        v = [];
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) v.push(lum(y * W + x));
      v.sort((a, b) => a - b);
      const cut = 0.55 * v[Math.floor(v.length * 0.8)];
      const k = shapes(p => lum(p) < cut, x0, y0, x1, y1)
        .filter(c => c.h > 0.35 * t.h && c.h < 0.8 * t.h)
        .sort((a, b) => b.n - a.n)[0];
      return k || null;
    };
    const pick = test =>
      shapes(test, 0, 0, W, H)
        .filter(tile)
        .map(t => ({ ...t, px: 0, ink: ink(t), cx: t.x + t.w / 2, cy: t.y + t.h / 2 }))
        .filter(t => t.ink);
    const blue = pick(pale),
      rows = [];
    for (const t of pick(lit).sort((a, b) => a.cx - b.cx)) {
      const r = rows.find(r => Math.abs(r[0].cy - t.cy) < 0.12 * t.h && Math.abs(r[0].w - t.w) < 0.12 * t.w);
      if (r) r.push(t);
      else rows.push([t]);
    }
    // walk up and down from each yellow tile, one tile at a time
    const build = r =>
      r.map(t => {
        const near = blue.filter(
            b => Math.abs(b.cx - t.cx) < 0.2 * t.w && b.w > 0.75 * t.w && b.w < 1.1 * t.w,
          ),
          up = [],
          dn = [];
        let y = t.cy;
        for (const b of near.filter(b => b.cy < t.cy).sort((a, b) => b.cy - a.cy)) {
          if (y - b.cy > 1.5 * t.h) break;
          up.unshift(b);
          y = b.cy;
        }
        y = t.cy;
        for (const b of near.filter(b => b.cy > t.cy).sort((a, b) => a.cy - b.cy)) {
          if (b.cy - y > 1.5 * t.h) break;
          dn.push(b);
          y = b.cy;
        }
        return [...up, t, ...dn];
      });
    const best = rows
      .map(build)
      .map(c => ({ c, n: c.reduce((s, x) => s + x.length - 1, 0) }))
      .filter(x => x.n && x.c.length >= 3)
      .sort((a, b) => b.n - a.n)[0];
    if (!best) throw new Error('No letter columns found');
    // redraw the letters as a clean grid and let the word search reader recognise them
    const all = best.c.flat(),
      per = 8,
      S = 100,
      nr = Math.ceil(all.length / per),
      pad = 20,
      out = document.createElement('canvas');
    out.width = per * S + 2 * pad;
    out.height = nr * S + 4 * pad;
    const o = out.getContext('2d');
    o.fillStyle = '#000';
    o.fillRect(0, 0, out.width, out.height);
    o.fillStyle = '#fff';
    o.fillRect(5, 2 * pad, out.width - 10, nr * S + pad);
    for (let i = 0; i < nr * per; i++) {
      const k = (all[i] || all[0]).ink,
        c = document.createElement('canvas');
      c.width = k.w;
      c.height = k.h;
      const q = c.getContext('2d');
      q.fillStyle = '#000';
      for (const [x, y] of k.px) q.fillRect(x - k.x, y - k.y, 1, 1);
      const z = 62 / k.h,
        w = Math.min(84, k.w * z);
      o.drawImage(
        c,
        pad + ((i % per) + 0.5) * S - w / 2,
        2 * pad + 10 + Math.floor(i / per) * S + (S - 62) / 2,
        w,
        62,
      );
    }
    const rd = await OCR.read(await new Promise(r => out.toBlob(r))),
      txt = rd.grid.replace(/\n/g, '');
    if (txt.length !== nr * per) throw new Error('Could not read the letters');
    // letters it wasn't sure of: which column, which letter, and what else it could be
    const soft = [];
    let i = 0;
    const res = best.c.map((c, ci) =>
      c
        .map((_, j) => {
          if ((rd.soft || []).includes(i)) {
            const z = rd.cells[i];
            soft.push({ c: ci, j, alt: z ? z[2] : '?' });
          }
          return txt[i++];
        })
        .join(''),
    );
    res.soft = soft;
    return res;
  }
  async function slideScan(f) {
    if (!f) return;
    $('lscan').textContent = 'Reading your screenshot…';
    try {
      await new Promise(r => setTimeout(r, 30));
      const cols = await readSlide(f);
      // same puzzle if the columns we already had are still there (the game adds columns as you go)
      const key = c => [...c].sort().join(''),
        old = LS.cols.filter(Boolean),
        k = Math.min(old.length, cols.length),
        same = k > 0 && old.slice(0, k).every((c, i) => key(c) === key(cols[i])),
        had = !isEx() && LS.found.trim();
      lundo(lsnap());
      if (!same) {
        LS.found = '';
        $('fnd').value = '';
      }
      LS.cols = cols.slice();
      LSOFT = cols.soft || [];
      LS.len = cols.length;
      drawCols();
      lsave();
      lsolve();
      $('lscan').textContent =
        `Read ${cols.length} columns: ${cols.join(', ')}.${had ? (same ? ' Same puzzle, so your found words are kept.' : ' New puzzle, so the found words were cleared.') : ''} ${LSOFT.length ? ` ${LSOFT.length > 1 ? `${LSOFT.length} letters were` : 'One letter was'} hard to read: check the red boxes under Column letters.` : ' If a letter is wrong, fix it under Column letters.'}`;
      $('lscan').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      $('lscan').textContent =
        'Couldn\'t find the letter columns in that picture. If it\'s a photo of the screen taken with a camera, use a screenshot instead (Android: press power and volume-down together. iPhone: side button and volume-up, or side button and Home on older models). Try a full, uncropped screenshot of the game, or tap "Type it in".';
    }
  }
  function setLMode(m) {
    try {
      localStorage.setItem('slide-mode', m);
    } catch (e) {}
    $('lm1').setAttribute('aria-selected', m === 'scan');
    $('lm2').setAttribute('aria-selected', m === 'type');
    $('ldrop').hidden = $('lscan').hidden = m === 'type';
    $('lguide').hidden = m === 'scan';
    // scanning: words first. Typing: columns first.
    $('lbody').prepend($(m === 'scan' ? 'lans' : 'lcol'));
  }
  $('lm1').onclick = () => setLMode('scan');
  $('lm2').onclick = () => setLMode('type');
  $('lfile').onchange = e => {
    slideScan(e.target.files[0]);
    e.target.value = '';
  };
  {
    const z = $('ldrop');
    z.ondragover = e => {
      e.preventDefault();
      z.classList.add('over');
    };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => {
      e.preventDefault();
      z.classList.remove('over');
      slideScan(e.dataTransfer.files[0]);
    };
  }
  {
    let m = 'scan';
    try {
      if (localStorage.getItem('slide-mode') === 'type') m = 'type';
    } catch (e) {}
    setLMode(m);
    $('lex').hidden = !isEx();
  }

  // ---- crossword pattern finder ----
  const CS = Object.assign({ p: '', x: '', i: '' }, store('cw-solver'));
  $('pat').value = CS.p;
  $('exc').value = CS.x;
  $('inc').value = CS.i;
  // typed pattern -> letters, _ for one missing letter, * for any number
  function cwNorm(v) {
    v = v.toUpperCase().replace(/…/g, '...').replace(/—/g, '--');
    // "C _ O _ S": the spaces only separate the squares. "C O S": the spaces are the missing letters.
    if (/^\s*\S(\s+\S)+\s*$/.test(v) && /[_?.*\-–]/.test(v)) v = v.replace(/\s/g, '');
    return v.replace(/[\s.?\-–]/g, '_').replace(/[^A-Z_*]/g, '');
  }
  const CWMAX = 15,
    CWSTEP = 240;
  const cwFits = p => p.length >= 2 && p.length <= CWMAX && !p.includes('*');
  const cwSet = p => {
    CS.n = p.length;
    CS.b = [...p].map(c => (c === '_' ? '' : c));
  };
  if (!Array.isArray(CS.b)) {
    const p = cwNorm(CS.p);
    CS.b = [];
    CS.n = 5;
    CS.m = 'box';
    if (cwFits(p)) cwSet(p);
    else if (p) CS.m = 'type';
  }
  const cwPat = () => Array.from({ length: CS.n }, (_, i) => CS.b[i] || '_').join('');
  let cwLim = [60, 60];
  function cwDraw() {
    const t = CS.m === 'type';
    $('cwbox').hidden = t;
    $('cwpat').hidden = !t;
    $('cwm1').setAttribute('aria-selected', !t);
    $('cwm2').setAttribute('aria-selected', t);
    $('cwlen').innerHTML = Array.from(
      { length: CWMAX - 1 },
      (_, i) =>
        `<button data-n="${i + 2}" aria-label="${i + 2} letters" aria-pressed="${i + 2 === CS.n}">${i + 2}</button>`,
    ).join('');
    const b = $('cwb');
    b.style.setProperty('--cs', Math.min(8, CS.n));
    b.style.setProperty('--cl', CS.n);
    b.innerHTML = Array.from(
      { length: CS.n },
      (_, i) =>
        `<input type="text" data-i="${i}" value="${CS.b[i] || ''}" placeholder="${i + 1}" aria-label="Letter ${i + 1}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false">`,
    ).join('');
  }
  function csolve(keep) {
    const up = v => v.toUpperCase(),
      box = CS.m !== 'type';
    if (keep !== true) cwLim = [60, 60];
    const p = box ? cwPat() : cwNorm($('pat').value);
    const x = [...new Set(up($('exc').value).replace(/[^A-Z]/g, ''))],
      inc = up($('inc').value).replace(/[^A-Z]/g, '');
    CS.p = $('pat').value;
    CS.x = $('exc').value;
    CS.i = $('inc').value;
    store('cw-solver', CS);
    if (!CW) return;
    if (p.replace(/\*/g, '').length < 2) {
      $('cst').textContent = 'Type at least 2 letters or blanks, like C_O_S';
      $('cout').innerHTML = '';
      return;
    }
    const one = x.length ? `[^${x.join('')}]` : '[A-Z]';
    const re = new RegExp(
      '^' + [...p].map(ch => (ch === '_' ? one : ch === '*' ? one + '*' : ch)).join('') + '$',
    );
    const ok = w => {
      if (!re.test(w)) return false;
      let r = w;
      for (const ch of inc) {
        const k = r.indexOf(ch);
        if (k < 0) return false;
        r = r.slice(0, k) + r.slice(k + 1);
      }
      return true;
    };
    const star = p.includes('*'),
      lens = l => (star ? l.sort((a, b) => b.length - a.length) : l);
    const com = lens(CL.filter(ok)),
      rar = lens(RL.filter(ok)),
      n = com.length + rar.length;
    const byLen = (l, st) => {
      const g = {};
      l.forEach(w => (g[w.length] = g[w.length] || []).push(w));
      return Object.keys(g)
        .sort((a, b) => b - a)
        .map(
          n =>
            `${star ? `<p class="note" style="font-weight:800;margin-top:10px">${n} letters</p>` : ''}<div class="chips" style="margin-top:8px">${g[n].map(w => `<span class="chip" style="cursor:default;${st}">${esc(w)}</span>`).join('')}</div>`,
        )
        .join('');
    };
    const group = (l, k, name, st, mt) =>
      l.length
        ? `<p class="fl" style="margin-top:${mt}px">${name}</p>${byLen(l.slice(0, cwLim[k]), st)}${l.length > cwLim[k] ? `<button class="btn o" data-more="${k}" style="margin-top:12px">Show more (${(l.length - cwLim[k]).toLocaleString()} left)</button>` : ''}`
        : '';
    const fix = [
      x.length ? 'remove a letter from the "can\'t be in it" box' : '',
      inc ? 'remove a letter from the "must be in it" box' : '',
    ]
      .filter(Boolean)
      .join(', or ');
    const read = box ? '' : ` ${p}`,
      bare = !/[A-Z]/.test(p) && !x.length && !inc;
    $('cst').textContent = n
      ? `${n.toLocaleString()} ${n === 1 ? 'word fits' : 'words fit'}${read}${bare ? '. Add a letter you know to narrow them down.' : ''}`
      : `No words fit${read}. Check the letters${fix ? `, or ${fix}` : ''}. Names and phrases usually aren't in the word list.`;
    $('cout').innerHTML =
      group(com, 0, 'Common words', 'background:#ffc21a;color:#10144a', 8) +
      group(rar, 1, 'Less common', '', 16);
  }
  $('pat').oninput = $('exc').oninput = $('inc').oninput = () => csolve();
  $('cout').onclick = e => {
    const b = e.target.closest('[data-more]');
    if (!b) return;
    const k = b.dataset.more;
    cwLim[k] += CWSTEP;
    csolve(true);
    const m = $('cout').querySelector(`[data-more="${k}"]`);
    if (m) m.focus({ preventScroll: true });
  };
  $('cwlen').onclick = e => {
    const b = e.target.closest('[data-n]');
    if (!b) return;
    CS.n = +b.dataset.n;
    cwDraw();
    csolve();
    $('cwlen').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  };
  $('cwex').onclick = () => {
    CS.m = 'box';
    cwSet('C_OSSW_RD');
    $('exc').value = $('inc').value = '';
    cwDraw();
    csolve();
    $('cst').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('cwclr').onclick = () => {
    CS.b = [];
    $('exc').value = $('inc').value = '';
    cwDraw();
    csolve();
    $('cwb').firstChild.focus();
  };
  // switching keeps the letters: boxes become a pattern, and a pattern without * becomes boxes
  $('cwm1').onclick = () => {
    if (CS.m !== 'type') return;
    const p = cwNorm($('pat').value);
    if (cwFits(p)) cwSet(p);
    else if (!p) CS.b = [];
    CS.m = 'box';
    cwDraw();
    csolve();
  };
  $('cwm2').onclick = () => {
    if (CS.m === 'type') return;
    $('pat').value = /[A-Z]/.test(cwPat()) ? cwPat() : '';
    CS.m = 'type';
    cwDraw();
    csolve();
  };
  $('cwb').addEventListener('input', e => {
    const a = [...$('cwb').children],
      i = +e.target.dataset.i,
      raw = e.target.value;
    // pasted text or a whole word from the keyboard fills the boxes from here on
    const v =
      raw.length > 2 || e.inputType === 'insertFromPaste'
        ? cwNorm(raw).replace(/\*/g, '')
        : cwNorm(raw).replace(/\*/g, '').slice(-1);
    if (!v) CS.b[i] = '';
    [...v].forEach((c, k) => {
      if (i + k < CS.n) CS.b[i + k] = c === '_' ? '' : c;
    });
    a.forEach((el, k) => {
      const t = CS.b[k] || '';
      if (el.value !== t) el.value = t;
    });
    if (v) a[Math.min(i + v.length, CS.n - 1)].focus();
    csolve();
  });
  $('cwb').addEventListener('focusin', e => {
    if (e.target.select) e.target.select();
  });
  $('cwb').addEventListener('keydown', e => {
    const a = [...$('cwb').children],
      i = +e.target.dataset.i;
    if (e.key === 'Backspace' && !e.target.value && a[i - 1]) {
      e.preventDefault();
      CS.b[i - 1] = '';
      a[i - 1].value = '';
      a[i - 1].focus();
      csolve();
    } else if (e.key === 'ArrowLeft' && a[i - 1]) {
      e.preventDefault();
      a[i - 1].focus();
    } else if (e.key === 'ArrowRight' && a[i + 1]) {
      e.preventDefault();
      a[i + 1].focus();
    }
  });
  cwDraw();

  // ---- letter dice ----
  const VAL = {
    A: 1,
    B: 4,
    C: 4,
    D: 2,
    E: 1,
    F: 4,
    G: 3,
    H: 3,
    I: 1,
    J: 10,
    K: 5,
    L: 2,
    M: 4,
    N: 2,
    O: 1,
    P: 4,
    Q: 10,
    R: 1,
    S: 1,
    T: 1,
    U: 2,
    V: 5,
    W: 4,
    X: 8,
    Y: 3,
    Z: 10,
  };
  const BON = ['', 'DL', 'TL', 'QL', 'DW', 'TW', 'QW'],
    LM = { DL: 2, TL: 3, QL: 4 },
    WM = { DW: 2, TW: 3, QW: 4 };
  const BNAME = {
    '': 'No bonus',
    DL: 'Double letter',
    TL: 'Triple letter',
    QL: 'Quad letter',
    DW: 'Double word',
    TW: 'Triple word',
    QW: 'Quad word',
  };
  const PRESETS = [
    [3, 4, 5, 6, 7],
    [3, 3, 4, 5, 5],
  ];
  const DS = store('dice-solver') || {
    rack: 'BVESLIP',
    rows: [
      ['', '', ''],
      ['', '', '', 'QW'],
      ['TL', '', '', '', ''],
      ['', '', '', '', 'DL', ''],
      ['QL', '', '', '', '', '', ''],
    ],
    used: [0, 0, 0, 0, 0],
  };
  const DSOFT = { m: new Map(), at: -1, rack: null };
  const ROLLS = 2; // free re-rolls each round
  const fixDS = () => {
    if (![0, 1, 2].includes(DS.rl)) DS.rl = ROLLS;
    if (DS.oppRows === undefined) DS.oppRows = null;
    if (DS.me === undefined) DS.me = null;
    if (DS.opp === undefined) DS.opp = null;
    if (DS.om === undefined) DS.om = null;
    DS.used = DS.rows.map((r, i) => DS.used[i] || 0);
    DS.played = DS.rows.map((r, i) => (DS.played || [])[i] || '');
    DS.hist = DS.hist || [];
  };
  fixDS();
  let EDIT = false,
    DMODE = 'scan';
  try {
    const m = localStorage.getItem('dice-mode');
    if (m === 'type' || m === 'letters' || m === 'gold') DMODE = m;
  } catch (e) {}
  const dsave = () => store('dice-solver', DS);
  const mult = () => Math.min(DS.used.filter(Boolean).length + 1, DS.rows.length);
  $('rack').value = DS.rack;
  const reset = () => {
    for (const k in SHOW) delete SHOW[k];
  };
  function drawDice() {
    $('rackclr').hidden = !$('rack').value;
    drawMini(null);
    fixDS();
    if (DSOFT.rack !== DS.rack) {
      DSOFT.m.clear();
      DSOFT.at = -1;
    }
    $('tiles').innerHTML = [...DS.rack]
      .map(
        (ch, i) =>
          `<span class="tile${DSOFT.m.has(i) ? ' dbt' : ''}"${DSOFT.m.has(i) ? ` data-dz="${i}" role="button" tabindex="0" aria-label="${esc(ch)}, hard to read: tap to check it"` : ''}>${esc(ch)}<sup>${VAL[ch] ? VAL[ch] * mult() : ''}</sup></span>`,
      )
      .join('');
    dfixDraw();
    const F = DS.used.filter(u => u === 1).length,
      P = DS.used.filter(u => u === 2).length,
      bon = DS.rows.flat().filter(Boolean).length;
    $('bline').textContent =
      `${DS.rows.map(r => r.length).join('-')} · ${bon} bonus square${bon === 1 ? '' : 's'} · move ${mult()} of ${DS.rows.length}${F ? ` · ${F} full` : ''}${P ? ` · ${P} partly` : ''}`;
    if (DMODE === 'type') EDIT = true;
    $('bedit').hidden = DMODE === 'type';
    {
      const sz = document.querySelector('#bpanel .sizes');
      if (sz) sz.hidden = DMODE === 'type';
    }
    $('brd').classList.toggle('editing', EDIT);
    $('bpanel').hidden = !EDIT;
    $('bedit').textContent = EDIT ? 'Done' : 'Edit board';
    $('bedit').setAttribute('aria-expanded', EDIT);
    $('undo').hidden = !DS.hist.length;
    {
      const h = DS.hist[DS.hist.length - 1];
      $('undo').textContent = h && h.all ? 'Bring back last game' : 'Undo last move';
    }
    for (const b of $('rolls').querySelectorAll('button'))
      b.setAttribute('aria-pressed', +b.dataset.rl === DS.rl);
    $('rlnote').textContent = DS.rl ? '' : 'Free re-rolls used up. You can still roll for coins.';
    if (document.activeElement !== $('sme')) $('sme').value = DS.me ?? '';
    if (document.activeElement !== $('sop')) $('sop').value = DS.opp ?? '';
    {
      const n = DS.rows.length,
        k = mult();
      $('som').innerHTML =
        `<option value="">${k} (auto)</option>` +
        Array.from({ length: n + 1 }, (_, j) => j)
          .filter(j => j !== k)
          .map(j => `<option value="${j}">${j}</option>`)
          .join('');
      $('som').value = DS.om == null ? '' : String(DS.om);
    }
    $('brd').innerHTML = DS.rows
      .map((r, i) => {
        const pw = DS.played[i] || '';
        return `<div class="brow${DS.used[i] ? ' off' : ''}">${r
          .map((b, j) => {
            const ch = pw[j] || '',
              cls = ch ? 'cell tilef' : DS.used[i] && !pw ? 'cell done' : 'cell ' + b,
              txt = ch ? esc(ch) : DS.used[i] && !pw ? '' : b,
              lab = `Row ${i + 1} square ${j + 1}${b ? ', ' + BNAME[b] : ''}`;
            return EDIT
              ? `<button class="${cls}" data-r="${i}" data-c="${j}" aria-label="${lab}. Change bonus" aria-haspopup="menu">${txt}</button>`
              : `<span class="${cls}" aria-label="${lab}">${txt}</span>`;
          })
          .join(
            '',
          )}<button class="used u${DS.used[i] || 0}" data-u="${i}" aria-label="Row ${i + 1}: ${['open', 'full', 'partly filled'][DS.used[i] || 0]}. Tap to change">${['Open', 'Full', 'Partly'][DS.used[i] || 0]}</button></div>`;
      })
      .join('');
    if ($('presets'))
      $('presets').innerHTML = PRESETS.map(p => {
        const on = p.join() === DS.rows.map(r => r.length).join();
        return `<button class="chip preset" data-p="${p.join('-')}" aria-pressed="${on}"><span class="pv">${p.map(n => `<i style="width:${n * 5}px"></i>`).join('')}</span>${p.join('-')}</button>`;
      }).join('');
    const szh = DS.rows
      .map(
        (r, i) =>
          `<div class="szr"><span>Row ${i + 1}</span><button class="chip" data-sz="${i}" data-d="-1" aria-label="Remove a square from row ${i + 1}">−</button><b>${r.length}</b><button class="chip" data-sz="${i}" data-d="1" aria-label="Add a square to row ${i + 1}">+</button></div>`,
      )
      .join('');
    $('sz').innerHTML = szh;
    $('sz2').innerHTML =
      szh +
      `<div class="szadd"><button class="chip" data-row="1"${DS.rows.length >= 7 ? ' disabled' : ''}>+ Add a row</button><button class="chip" data-row="-1"${DS.rows.length <= 2 ? ' disabled' : ''}>− Remove last row</button></div>`;
  }
  function score(w, row) {
    let s = 0,
      m = 1;
    const k = mult();
    [...w].forEach((ch, i) => {
      const b = row[i] || '';
      s += (VAL[ch] || 0) * k * (LM[b] || 1);
      m *= WM[b] || 1;
    });
    return s * m;
  }
  const MS = { 2: 25, 4: 50, 5: 100 };
  const SHOW = {},
    DEF = { w: 8, r: 10 };
  let DN = 0,
    BEAT = true,
    SORT = 'best',
    LEN = 0;
  try {
    LEN = +localStorage.getItem('ww-dlen') || 0;
  } catch (e) {} // LEN: word length the re-roll lists show, 0 = all
  const SORTS = {
    best: (a, b) => b.e - a.e,
    chance: (a, b) => b.p - a.p || b.t - a.t,
    points: (a, b) => b.t - a.t || b.p - a.p,
  };
  const FQ = {
      E: 13,
      A: 9,
      I: 8,
      O: 8,
      T: 7,
      R: 6,
      S: 5,
      N: 5,
      D: 5,
      L: 4,
      U: 4,
      H: 4,
      G: 3,
      Y: 2,
      B: 2,
      C: 2,
      F: 2,
      M: 2,
      P: 2,
      W: 2,
      V: 2,
      K: 1,
      X: 1,
      J: 1,
      Q: 1,
      Z: 1,
    },
    FS = Object.values(FQ).reduce((a, b) => a + b, 0);
  // chance to roll every letter in `miss` with d dice over k re-rolls, keeping each needed letter as it turns up
  const HIT = new Map();
  function hit(miss, d, k) {
    if (!miss.length) return 1;
    if (k < 1 || d < miss.length) return 0;
    const key = miss.join('') + d + '/' + k;
    if (HIT.has(key)) return HIT.get(key);
    let st = new Map([[miss.join(''), 1]]);
    for (let j = 0; j < d; j++) {
      const nx = new Map(),
        add = (m, q) => nx.set(m, (nx.get(m) || 0) + q);
      for (const [m, q] of st) {
        let rest = 1;
        for (const ch of new Set(m)) {
          const f = FQ[ch] / FS;
          rest -= f;
          add(m.replace(ch, ''), q * f);
        }
        add(m, q * rest);
      }
      st = nx;
    }
    let t = 0;
    for (const [m, q] of st) t += q * hit([...m], d - (miss.length - m.length), k - 1);
    HIT.set(key, t);
    return t;
  }
  const pct = p => (p < 0.01 ? 'under 1%' : p > 0.99 ? 'over 99%' : Math.round(100 * p) + '%');
  const chance = (x, g = 0.2, f = 0.08) => [pct(x.p), x.p >= g ? 'g' : x.p >= f ? 'f' : 'l'];
  const overN = () =>
    !DS.rl ? 'on one more roll' : DS.rl === 1 ? 'on your last free re-roll' : `over your ${DS.rl} re-rolls`;
  // free re-rolls used up: the game still lets you roll for coins, so plan for one paid roll
  const RLn = () => DS.rl || 1;
  // which dice to re-roll: for each set of dice, the chance that the result lets you fill ANY open row (not just one hoped-for word)
  const AZL = Object.keys(FQ).sort(),
    LI = Object.fromEntries(AZL.map((c, i) => [c, i])),
    FP = AZL.map(c => FQ[c] / FS),
    ROLLQ = {};
  function sampleRolls(d) {
    if (ROLLQ[d]) return ROLLQ[d];
    let x = 12345 + d;
    const rnd = () => {
        x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
        return x / 4294967296;
      },
      out = [];
    for (let n = 0; n < 4000; n++) {
      const a = [];
      for (let j = 0; j < d; j++) {
        let u = rnd(),
          i = 0;
        while (i < 25 && (u -= FP[i]) > 0) i++;
        a.push(i);
      }
      out.push(a.sort((p, q) => p - q));
    }
    return (ROLLQ[d] = out);
  }
  const S4 = new Uint16Array(456976);
  let G4 = 0;
  function rollPlans(groups, far, k, onlyN) {
    const sets = new Map(),
      by = new Map();
    for (const g of groups.concat(far)) {
      const o = g.outs.join('');
      if (!by.has(o)) {
        by.set(o, []);
        sets.set(o, g.outs);
      }
      by.get(o).push(g);
    }
    const rk = [...DS.rack].sort();
    rk.forEach((a, i) => {
      if (!sets.has(a)) sets.set(a, [a]);
      rk.slice(i + 1).forEach(b => {
        if (!sets.has(a + b)) sets.set(a + b, [a, b]);
      });
    });
    const plans = [],
      lack = (D, o) => {
        const x = [];
        let i = 0;
        for (const ch of D) {
          while (i < o.length && o[i] < ch) i++;
          if (o[i] === ch) i++;
          else x.push(ch);
        }
        return x;
      }; // dice in D that a word still uses (both lists sorted)
    for (const D of sets.values()) {
      if (onlyN && D.length !== onlyN) continue;
      const d = D.length,
        gs = [],
        S1 = new Uint8Array(26),
        S2 = new Uint8Array(676),
        S3 = new Uint8Array(17576);
      if (++G4 > 65000) {
        S4.fill(0);
        G4 = 1;
      }
      for (const [o, list] of by) {
        const ex = lack(D, sets.get(o));
        if (ex.length > 3) continue;
        for (const g of list) {
          const n = g.n + ex.length;
          if (n > 4 || n > d) continue;
          if (!ex.length && g.ws) gs.push(g);
          const m = (ex.length ? [...g.miss, ...ex].sort() : g.miss).map(c => LI[c]);
          if (n === 1) S1[m[0]] = 1;
          else if (n === 2) S2[m[0] * 26 + m[1]] = 1;
          else if (n === 3) S3[(m[0] * 26 + m[1]) * 26 + m[2]] = 1;
          else S4[((m[0] * 26 + m[1]) * 26 + m[2]) * 26 + m[3]] = G4;
        }
      }
      const ok = a => {
        for (let i = 0; i < d; i++) {
          if (S1[a[i]]) return 1;
          for (let j = i + 1; j < d; j++) {
            const ab = a[i] * 26 + a[j];
            if (S2[ab]) return 1;
            for (let l = j + 1; l < d; l++) {
              const abc = ab * 26 + a[l];
              if (S3[abc]) return 1;
              for (let q = l + 1; q < d; q++) if (S4[abc * 26 + a[q]] === G4) return 1;
            }
          }
        }
        return 0;
      };
      let p1 = 0;
      if (d === 1) for (let a = 0; a < 26; a++) p1 += ok([a]) * FP[a];
      else if (d === 2)
        for (let a = 0; a < 26; a++)
          for (let b = a; b < 26; b++) p1 += ok([a, b]) * FP[a] * FP[b] * (a === b ? 1 : 2);
      else if (d === 3)
        for (let a = 0; a < 26; a++)
          for (let b = a; b < 26; b++)
            for (let c = b; c < 26; c++)
              p1 +=
                ok([a, b, c]) * FP[a] * FP[b] * FP[c] * (a === b && b === c ? 1 : a === b || b === c ? 3 : 6);
      else {
        const R = sampleRolls(d);
        for (const a of R) p1 += ok(a);
        p1 /= R.length;
      }
      let p = 1 - Math.pow(1 - p1, k);
      if (d === 2 && k >= 2) {
        const q = new Float64Array(26);
        for (let a = 0; a < 26; a++)
          for (let b = 0; b < 26; b++) q[a] += ok([Math.min(a, b), Math.max(a, b)]) * FP[b];
        p = p1;
        for (let a = 0; a < 26; a++)
          for (let b = 0; b < 26; b++) {
            const x = Math.min(a, b),
              y = Math.max(a, b);
            if (!ok([x, y])) p += FP[a] * FP[b] * Math.max(p1, q[a], q[b]);
          }
      }
      let s1n = 0,
        s2n = 0;
      for (let a = 0; a < 26; a++) s1n += S1[a];
      if (d >= 2) for (let a = 0; a < 676; a++) if (S2[a] && !S1[(a / 26) | 0] && !S1[a % 26]) s2n++;
      plans.push({ outs: D, n: d, p, p1, gs, s1n, s2n });
    }
    return plans.sort((a, b) => b.p - a.p || a.n - b.n);
  }
  const rr = x => x.outs.join(' + ');
  const shown = k => SHOW[k] || DEF[k[0]];
  const more = (k, total, cs) => {
    const n = shown(k);
    return total > n
      ? `<tr><td colspan="${cs}" class="moretd"><button class="more" data-k="${k}">Show ${Math.min(25, total - n)} more</button><button class="more" data-k="${k}" data-all="1">Show all ${total}</button></td></tr>`
      : '';
  };
  const playBtn = (x, i, lab) =>
    `<button class="play" data-pi="${i}" data-pw="${esc(x.w)}" aria-label="Play ${esc(x.w)} in row ${i + 1}">${lab || 'Play'}</button>`;
  // strategy: tiles are worth more each move, so big word multipliers pay most when played last
  const EXP = { 2: [5, 1], 3: [9.4, 1], 4: [10.6, 0.99], 5: [11, 0.96], 6: [11.1, 0.7], 7: [11.7, 0.18] }; // typical best word value at x1, and chance to fill, with 3 rolls (simulated)
  const exL = L => EXP[Math.min(7, Math.max(2, L))];
  const UPL = {
    302: 5.7,
    303: 11.6,
    304: 17.7,
    312: 2.6,
    313: 6.2,
    314: 10.4,
    322: 4.8,
    323: 10.0,
    324: 15.4,
    402: 5.0,
    403: 10.4,
    404: 15.9,
    412: 2.8,
    413: 6.4,
    414: 10.4,
    422: 4.0,
    423: 8.5,
    424: 13.2,
    432: 3.3,
    433: 7.1,
    434: 11.1,
    502: 4.0,
    503: 8.2,
    504: 12.5,
    512: 2.5,
    513: 5.5,
    514: 8.7,
    522: 3.5,
    523: 7.4,
    524: 11.4,
    532: 2.7,
    533: 5.7,
    534: 9.0,
    542: 2.4,
    543: 5.1,
    544: 7.9,
    602: 3.1,
    603: 6.3,
    604: 9.5,
    612: 1.9,
    613: 3.9,
    614: 5.9,
    622: 2.5,
    623: 5.1,
    624: 7.8,
    632: 2.3,
    633: 4.7,
    634: 7.2,
    642: 1.8,
    643: 3.6,
    644: 5.6,
    652: 1.7,
    653: 3.5,
    654: 5.4,
    702: 2.3,
    703: 4.6,
    704: 6.9,
    712: 1.6,
    713: 3.3,
    714: 4.9,
    722: 1.8,
    723: 3.5,
    724: 5.3,
    732: 1.9,
    733: 3.8,
    734: 5.7,
    742: 1.7,
    743: 3.3,
    744: 5.0,
    752: 1.4,
    753: 2.9,
    754: 4.3,
    762: 1.5,
    763: 3.0,
    764: 4.4,
  }; // extra points a letter-bonus square adds, by word length, square and multiplier (simulated: you pick the word that puts a good letter there)
  function rowVal(row, n) {
    let s = exL(n)[0],
      m = 1;
    const nn = Math.min(7, Math.max(3, n));
    for (let j = 0; j < n; j++) {
      const b = row[j] || '';
      if (LM[b]) s += UPL['' + nn + Math.min(j, nn - 1) + LM[b]] || 0;
      if (WM[b]) m *= WM[b];
    }
    return s * m;
  }
  function rowBase(row) {
    const L = row.length,
      P = exL(L)[1];
    return P * rowVal(row, L) + (1 - P) * rowVal(row, Math.max(2, L - 1));
  }
  const bonusOf = n => (n >= 2 ? 25 : 0) + (n >= 4 ? 50 : 0) + (n >= 5 ? 100 : 0);
  // ---- head-to-head: chance to win against the opponent ----
  const CVROW = 0.6,
    OPP0 = 0.85;
  function bonusMV(F, rows) {
    let d = [1];
    for (const r of rows) {
      const p = pAny(r.length, rows.length),
        nd = Array(d.length + 1).fill(0);
      d.forEach((q, k) => {
        nd[k] += q * (1 - p);
        nd[k + 1] += q * p;
      });
      d = nd;
    }
    let m = 0,
      m2 = 0;
    d.forEach((q, k) => {
      const b = bonusOf(F + k);
      m += q * b;
      m2 += q * b * b;
    });
    return [m, Math.max(0, m2 - m * m)];
  }
  function futureVar(rows, m0) {
    return rows
      .slice()
      .sort((a, c) => orderKey(a) - orderKey(c))
      .reduce((t, r, j) => t + (CVROW * rowBase(r) * (m0 + j)) ** 2, 0);
  }
  const PHI = z => {
    const t = 1 / (1 + 0.2316419 * Math.abs(z)),
      d = 0.3989423 * Math.exp((-z * z) / 2),
      p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  };
  function oppModel(kNow) {
    const n = DS.rows.length;
    const known =
      Array.isArray(DS.oppRows) &&
      DS.oppRows.length === n &&
      (DS.om == null || DS.om === DS.oppRows.filter(Boolean).length);
    const om = known ? DS.oppRows.filter(Boolean).length : Math.max(0, Math.min(n, DS.om ?? kNow));
    // each player has their own random board, so theirs isn't yours: same row lengths, and about as much bonus value as yours, spread evenly
    const blank = DS.rows.map(r => r.map(() => '')),
      bf =
        DS.rows.reduce((t, r) => t + rowBase(r), 0) /
        Math.max(
          1,
          blank.reduce((t, r) => t + rowBase(r), 0),
        );
    let done, open;
    if (known) {
      done = blank.filter((_, i) => DS.oppRows[i]);
      open = blank.filter((_, i) => !DS.oppRows[i]);
    } else {
      const ord = blank.slice().sort((a, c) => orderKey(a) - orderKey(c));
      done = ord.slice(0, om);
      open = ord.slice(om);
    }
    // what a typical player would have by now on those rows, and what's left for them
    const Ek = bf * futurePts(done, 1) + bonusOf(om);
    // their skill: nudged by how they've done so far, but gently, since one lucky roll shouldn't swing the forecast
    const s =
      om > 0 && Ek > 0
        ? Math.max(0.6, Math.min(1.2, OPP0 * Math.pow(Math.max(0.05, DS.opp / Ek), 0.3)))
        : OPP0;
    const Rp = bf * futurePts(open, om + 1),
      Rb = Math.max(0, expBonus(om, open) - bonusOf(om));
    const fut = s * Rp + Rb * Math.min(1, s + 0.1),
      sd =
        CVROW *
          s *
          bf *
          Math.sqrt(
            open
              .slice()
              .sort((a, c) => orderKey(a) - orderKey(c))
              .reduce((t, r, j) => t + (rowBase(r) * (om + 1 + j)) ** 2, 0),
          ) +
        0.45 * Rb;
    return { om, n, mean: DS.opp + fut, v: sd * sd + 1, fut, s, left: n - om };
  }
  const pAny = (L, k) => 1 - Math.pow(1 - exL(L)[1], Math.max(1, k));
  function expBonus(F, rows) {
    let d = [1];
    for (const r of rows) {
      const p = pAny(r.length, rows.length),
        nd = Array(d.length + 1).fill(0);
      d.forEach((q, k) => {
        nd[k] += q * (1 - p);
        nd[k + 1] += q * p;
      });
      d = nd;
    }
    return d.reduce((t, q, k) => t + q * bonusOf(F + k), 0);
  }
  const HARD = 7; // rows this long are hard to fill (about 1 in 5 turns), so plan them early
  const orderKey = row => (row.length >= HARD ? -1e6 + rowBase(row) : rowBase(row));
  function futurePts(rows, m0) {
    return rows
      .slice()
      .sort((a, c) => orderKey(a) - orderKey(c))
      .reduce((t, r, j) => t + rowBase(r) * (m0 + j), 0);
  }
  const bonTag = row => {
    const w = row.filter(b => WM[b]),
      l = row.filter(b => LM[b]);
    return w.length ? ` (${w.join(', ')})` : l.length ? ` (${l.join(', ')})` : '';
  };
  function dsolve() {
    if (!CW) return;
    const cnt = {};
    for (const ch of DS.rack) cnt[ch] = (cnt[ch] || 0) + 1;
    const fits = w => {
      const c = { ...cnt };
      for (const ch of w) {
        if (!c[ch]) return false;
        c[ch]--;
      }
      return true;
    };
    const allW = [...CL, ...RL].filter(w => w.length >= 3 && w.length <= DS.rack.length);
    const pool = allW.filter(fits);
    const F = DS.used.filter(u => u === 1).length,
      nb = Object.keys(MS)
        .map(Number)
        .find(k => k > F);
    const open = DS.used.filter(u => !u).length;
    const prog = `<div class="prog">Full rows: ${DS.rows.map((r, i) => `<i class="${i < F ? 'on' : ''}"></i>`).join('')} ${F} of ${DS.rows.length}${nb ? ` · next bonus +${MS[nb]} at ${nb} full rows` : ' · all bonuses earned'}</div>`;
    const tag = x => `<b>${esc(x.w)}</b>${x.rare ? ' <small class="rare">rare</small>' : ''}`;
    let totalW = 0;
    const bestFull = [],
      ALL = [];
    const openRows = DS.rows.map((r, i) => i).filter(i => !DS.used[i]),
      kNow = mult(),
      planMove = {};
    openRows
      .slice()
      .sort((a, b) => orderKey(DS.rows[a]) - orderKey(DS.rows[b]))
      .forEach((i, j) => (planMove[i] = kNow + j));
    const out = DS.rows
      .map((row, i) => {
        if (DS.used[i]) return '';
        const L = row.length;
        const all = pool
          .filter(w => w.length <= L)
          .map(w => {
            const full = w.length === L,
              s = score(w, row),
              bonus = full ? MS[F + 1] || 0 : 0;
            return { w, s, full, bonus, t: s + bonus, rare: !CW.has(w) };
          })
          .sort((a, b) => b.t - a.t || b.full - a.full || a.rare - b.rare);
        totalW += all.length;
        const bf = all.find(x => x.full),
          nf = all.filter(x => x.full).length;
        bestFull[i] = bf ? bf.t : -1;
        for (const x of all) ALL.push({ ...x, L, i });
        const list = all.slice(0, shown('w' + i));
        if (bf && !list.includes(bf)) list.push(bf);
        return `<tbody class="gb${GOPEN.has('w' + i) ? '' : ' shut'}" data-g="w${i}"><tr class="grp"><th colspan="4">${gtog('w' + i)}Row ${i + 1} · ${L} squares${
          row.some(Boolean)
            ? ' · ' +
              row
                .map((b, j) => (b ? b + ' on ' + (j + 1) : ''))
                .filter(Boolean)
                .join(', ')
            : ''
        }${openRows.length > 1 ? `<span class="pmove">${L >= HARD && !bf ? 'fill as soon as you can' : planMove[i] === kNow ? 'best played now' : 'best on move ' + planMove[i]}</span>` : ''}<span class="cnt">${all.length} words · ${nf} fill the row</span></th></tr>${list.length ? list.map((x, n) => `<tr${n === 0 ? ' class="top"' : ''}><td>${tag(x)}${noBtn(esc(x.w))}</td><td class="num">${x.t}${x.bonus ? `<small class="incl">incl. +${x.bonus}</small>` : ''}</td><td>${x.full ? '<span class="yes">Yes</span>' : '<span class="no2">No</span>'}</td><td class="pc">${playBtn(x, i)}</td></tr>`).join('') + more('w' + i, all.length, 4) + (bf ? '' : '<tr><td colspan="4" class="nt">No word fills this whole row with these letters.</td></tr>') : '<tr><td colspan="4" class="nt">No word fits this row with these letters.</td></tr>'}</tbody>`;
      })
      .join('');
    ALL.sort((a, b) => b.t - a.t || b.full - a.full || a.rare - b.rare);
    const fv = {};
    for (const i of openRows) {
      const rest = openRows.filter(j => j !== i).map(j => DS.rows[j]),
        fp = futurePts(rest, kNow + 1);
      fv[i] = [fp + expBonus(F, rest), fp + expBonus(F + 1, rest)];
    }
    for (const x of ALL) x.sv = x.s + fv[x.i][x.full ? 1 : 0];
    const seven = ALL.filter(x => x.full && x.L >= HARD); // a word that fills a 7-square row is rare: take it
    // a part-filled row can never be filled again, which gives up the +25 / +50 / +100 bonus: fill a row whenever you can
    const fullAll = ALL.filter(x => x.full),
      lastMove = openRows.length <= 1,
      spool = seven.length ? seven : fullAll.length || lastMove ? (fullAll.length ? fullAll : ALL) : ALL;
    const noFill = !fullAll.length && !lastMove,
      rollFirst = noFill;
    const adj = x => x.sv - (x.rare ? 3 : 0); // a rare word must be clearly better: the game may not take it, and it's harder to trust
    const evSmart = spool.reduce(
      (a, x) =>
        !a || adj(x) > adj(a) + 0.5 || (Math.abs(adj(x) - adj(a)) <= 0.5 && a.rare && !x.rare) ? x : a,
      null,
    );
    let smart = evSmart,
      OPP = null;
    const vsOn = DS.opp != null && DS.opp !== '' && openRows.length > 0;
    if (vsOn) {
      OPP = oppModel(kNow);
      const me = +DS.me || 0,
        F0 = F;
      const vv = {};
      for (const i of openRows) {
        const rest = openRows.filter(j => j !== i).map(j => DS.rows[j]);
        vv[i] = [bonusMV(F0, rest), bonusMV(F0 + 1, rest), futureVar(rest, kNow + 1)];
      }
      for (const x of ALL) {
        const b = vv[x.i][x.full ? 1 : 0];
        x.mean = me - bonusOf(F0) + x.sv;
        x.var = vv[x.i][2] + b[1];
        x.win = PHI((x.mean - OPP.mean) / Math.sqrt(x.var + OPP.v));
      }
      smart = spool.reduce(
        (a, x) =>
          !a ||
          x.win > a.win + 0.005 ||
          (Math.abs(x.win - a.win) <= 0.005 &&
            (adj(x) > adj(a) + 0.5 || (Math.abs(adj(x) - adj(a)) <= 0.5 && a.rare && !x.rare))) ||
          (x.win > a.win - 0.005 && a.rare && !x.rare && adj(x) >= adj(a) - 0.5)
            ? x
            : a,
        null,
      );
    }
    const best = ALL[0] || null,
      seen = new Set(),
      key = x => x.w + '|' + x.i;
    if (smart) seen.add(key(smart));
    const hi = best && !seen.has(key(best)) ? best : null;
    if (hi) seen.add(key(hi));
    const fill = ALL.find(x => x.full && !seen.has(key(x))) || null;
    if (fill) seen.add(key(fill));
    const safe =
      ALL.find(x => !x.rare && x.full && !seen.has(key(x))) ||
      ALL.find(x => !x.rare && !seen.has(key(x))) ||
      null;
    let smartWhy = '';
    if (smart) {
      const rest = openRows
          .filter(j => j !== smart.i)
          .sort((a, b) => orderKey(DS.rows[a]) - orderKey(DS.rows[b])),
        last = rest.filter(j => DS.rows[j].length < HARD).pop() ?? rest[rest.length - 1];
      const gain = best ? Math.round(smart.sv - best.sv) : 0;
      smartWhy = !rest.length
        ? 'Your last row, so this is simply the highest score.'
        : smart.full && smart.L >= HARD
          ? `Fills the 7-square row. 7-letter words are rare (about 1 turn in 5), so take it while you can.` +
            ` Then: ${rest.map((j, n) => `row ${j + 1}${bonTag(DS.rows[j])} on move ${kNow + 1 + n}`).join(', ')}.`
          : (best && key(best) === key(smart)
              ? 'Highest score now, and it keeps the best rows for later.'
              : smart.full && smart.L >= 6 && pAny(smart.L, openRows.length - 1) < 0.85
                ? `Fills your ${smart.L}-square row now. Even with ${openRows.length - 1} more moves to try, you'd only fill it about ${Math.round(10 * pAny(smart.L, openRows.length - 1))} times in 10, so take it while you have the word: it protects the +25 / +50 / +100 bonus. About ${gain} points better over the game than ${best.w} in row ${best.i + 1}.`
                : `Scores less now, but saves row ${last + 1}${bonTag(DS.rows[last])} for a later move, when tiles are worth more. About ${gain} points better over the game.`) +
            ` Then: ${rest.map((j, n) => `row ${j + 1}${bonTag(DS.rows[j])} on move ${kNow + 1 + n}`).join(', ')}.`;
      const alt = vsOn
        ? null
        : ALL.filter(x => x.i !== smart.i && x.sv >= smart.sv - 3).sort((a, b) => b.sv - a.sv)[0];
      if (alt && rest.length) smartWhy += ` Close call: ${alt.w} in row ${alt.i + 1} is about as good.`;
      if (vsOn && rest.length) {
        const pc = x => Math.round(100 * x.win),
          lead = Math.round(smart.mean - OPP.mean);
        if (evSmart && key(evSmart) !== key(smart) && pc(smart) > pc(evSmart)) {
          smartWhy =
            (smart.var < evSmart.var
              ? `You're on course to win by about ${lead} points, so this plays it safe. It locks in points and the row bonus instead of ${evSmart.w} in row ${evSmart.i + 1}, which scores a bit more on average but is riskier.`
              : `You're on course to lose by about ${-lead} points, so this takes a chance on a bigger finish. ${evSmart.w} in row ${evSmart.i + 1} scores a bit more on average but rarely catches up.`) +
            ` Chance to win: about ${pc(smart)}%, against ${pc(evSmart)}% with ${evSmart.w}.` +
            (smartWhy.includes(' Then:') ? smartWhy.slice(smartWhy.indexOf(' Then:')) : '');
        } else smartWhy += ` Chance to win with this: about ${pc(smart)}%.`;
      }
    }
    // re-roll ideas: every way to change 1, 2 or 3 dice to fill a row
    let rhtml = '',
      totalR = 0;
    const seven7 = {},
      rollAll = [],
      four = new Map(),
      lens = [...new Set(openRows.map(i => DS.rows[i].length))].sort((a, b) => a - b),
      LN = lens.includes(LEN) ? LEN : 0;
    DS.rows.forEach((row, i) => {
      if (DS.used[i] || DS.rack.length < 3) return;
      const L = row.length,
        g = {};
      for (const w of allW) {
        if (w.length !== L) continue;
        const c = { ...cnt },
          miss = [];
        for (const ch of w) {
          if (c[ch]) c[ch]--;
          else {
            miss.push(ch);
            if (miss.length > 4) break;
          }
        }
        if (!miss.length || miss.length > 4) continue;
        if (miss.length === 4) {
          if (rollFirst) {
            const o = Object.keys(c)
                .sort()
                .flatMap(k => Array(c[k]).fill(k)),
              m = miss.sort();
            ((fk = o.join('') + '>' + m.join('') + i), (old = four.get(fk)), (rw = !CW.has(w)));
            if (!old || (old.ws[0].rare && !rw))
              four.set(fk, {
                n: 4,
                i,
                outs: o,
                miss: m,
                ws: [{ w, rare: rw, t: score(w, row) + (MS[F + 1] || 0) }],
              });
          }
          continue;
        } // only the roll-first planner looks this far
        const t = score(w, row) + (MS[F + 1] || 0);
        const outs = Object.keys(c)
          .sort()
          .flatMap(k => Array(c[k]).fill(k));
        const k = miss.length + ':' + outs.join('') + '>' + [...miss].sort().join('');
        g[k] = g[k] || {
          n: miss.length,
          outs,
          miss: [...miss].sort(),
          t: 0,
          e: 0,
          p: hit([...miss].sort(), outs.length, RLn()),
          ws: [],
        };
        const rare = !CW.has(w);
        g[k].ws.push({ w, t, rare });
        g[k].t = Math.max(g[k].t, t);
        g[k].e = Math.max(g[k].e, t * g[k].p * (rare ? 0.4 : 1));
      }
      for (const x of Object.values(g)) rollAll.push({ ...x, i, L });
      const arr = Object.values(g)
        .filter(x => (!DN || x.n === DN) && (!BEAT || x.t > bestFull[i]))
        .sort(SORTS[SORT]);
      if (L >= HARD && arr.length) {
        const g1 = arr.slice().sort((a, b) => b.e - a.e)[0];
        g1.ws.sort((a, b) => a.rare - b.rare || b.t - a.t);
        seven7[i] = g1;
      }
      if (LN && L !== LN) return;
      totalR += arr.length;
      if (!arr.length) return;
      rhtml +=
        `<tbody class="gb${GOPEN.has('r' + i) ? '' : ' shut'}" data-g="r${i}"><tr class="grp"><th colspan="6">${gtog('r' + i)}Row ${i + 1} · ${L} squares<span class="cnt">${arr.length} ideas</span></th></tr>` +
        arr
          .slice(0, shown('r' + i))
          .map(x => {
            x.ws.sort((a, b) => a.rare - b.rare || b.t - a.t);
            const c = chance(x),
              ws =
                x.ws
                  .slice(0, 12)
                  .map(y => `<b>${esc(y.w)}</b>${y.rare ? ' <small class="rare">rare</small>' : ''}`)
                  .join(', ') +
                (x.ws.length > 12 ? ` <small class="rare">+${x.ws.length - 12} more</small>` : '');
            return `<tr><td class="m"><span class="swp">${esc(rr(x))} → ${x.miss.map(esc).join(' + ')}</span><small class="ch ${c[1]}">${c[0]}</small></td><td class="d">${esc(rr(x))}</td><td class="d"><b>${x.miss.map(esc).join(' + ')}</b></td><td>${ws}</td><td class="num">${x.t}</td><td class="d"><small class="ch ${c[1]}">${c[0]}</small></td></tr>`;
          })
          .join('') +
        more('r' + i, arr.length, 6) +
        '</tbody>';
    });
    // your idea: re-roll ONE die. For each die, the letters that would let you fill an open row, and the chance of rolling one of them
    const rollLen = LN ? rollAll.filter(x => x.L === LN) : rollAll,
      fillTxt = LN ? `fill a ${LN}-letter row` : 'fill a row';
    const oneDie = (() => {
      const dice = [...new Set(DS.rack)].sort(),
        m = Object.fromEntries(dice.map(d => [d, new Map()]));
      for (const x of rollLen) {
        if (x.n !== 1) continue;
        const b = x.ws.slice().sort((p, q) => p.rare - q.rare || q.t - p.t)[0];
        const tx = Math.max(...x.ws.map(y => y.t));
        for (const d of new Set(x.outs)) {
          const c = m[d].get(x.miss[0]);
          if (!c || (c.rare && !b.rare) || (c.rare === b.rare && b.t > c.t))
            m[d].set(x.miss[0], { ...b, i: x.i, tx: Math.max(tx, c ? c.tx : 0) });
          else c.tx = Math.max(c.tx, tx);
        }
      }
      return dice
        .map(d => {
          const ls = [...m[d].entries()].sort((a, b) => a[1].rare - b[1].rare || FQ[b[0]] - FQ[a[0]]),
            q = ls.reduce((t, [c]) => t + FQ[c] / FS, 0);
          return { d, ls, q, p: 1 - Math.pow(1 - q, RLn()), both: DS.rack.split(d).length > 2 };
        })
        .sort((a, b) => b.p - a.p || b.ls.length - a.ls.length || a.d.localeCompare(b.d));
    })();
    const oneHtml = oneDie.some(x => x.ls.length)
      ? `<h3 class="th3">Re-roll one die</h3><p class="note" style="margin:0 0 8px">Re-roll just one die. Each line shows how many different letters would then let you ${fillTxt}, and your chance of rolling one of them ${overN()}. More letters means a better chance.</p><div class="one1">${oneDie
          .map(x => {
            const c = chance(x, 0.5, 0.25),
              sh = x.ls.slice(0, 8);
            return x.ls.length
              ? `<div><div class="oh">Re-roll <span class="die">${esc(x.d)}</span>${x.both ? '<small style="display:inline;margin:0">(either one)</small>' : ''}<span class="n">${x.ls.length} letter${x.ls.length === 1 ? ' works' : 's work'}</span><span class="ch ${c[1]}">${c[0]}</span></div><small>${sh.map(([l, b]) => `<b>${esc(l)}</b> → ${esc(b.w)}${b.rare ? ' (rare)' : ''}, row ${b.i + 1}, ${b.t} pts`).join(' · ')}${x.ls.length > 8 ? ` · +${x.ls.length - 8} more` : ''}</small></div>`
              : `<div class="z"><div class="oh">Re-roll <span class="die">${esc(x.d)}</span><span class="n">no letter works</span></div></div>`;
          })
          .join('')}</div>`
      : `<h3 class="th3">Re-roll one die</h3><p class="note">Changing just one die can't ${fillTxt} with these letters. You'd need to re-roll two or more, so see the ideas below.</p>`;
    // two dice re-rolled together: two chances at the letters you need on every roll
    const twoDice =
      DS.rack.length >= 3 && openRows.length
        ? rollPlans(rollLen, [], RLn(), 2)
            .filter(x => x.p > 0)
            .slice(0, 3)
        : [];
    const bestOne = Math.max(0, ...oneDie.map(x => x.p));
    const hopes = x => {
      const seen = new Set();
      return x.gs
        .map(g => ({ g, b: g.ws.slice().sort((a, c) => a.rare - c.rare || c.t - a.t)[0] }))
        .sort((a, c) => a.g.n - c.g.n || a.b.rare - c.b.rare || c.b.t - a.b.t)
        .filter(({ g }) => {
          const k = g.miss.join('');
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .slice(0, 4);
    };
    const twoHtml = twoDice.length
      ? `<h3 class="th3">Re-roll two dice</h3><p class="note" style="margin:0 0 8px">Re-roll two dice together and keep the rest. Each roll gives you two chances at a letter you need, and some words need both.${DS.rl > 1 ? ' After a miss, keep a die that helps and re-roll the other.' : ''}</p><div class="one1">${twoDice
          .map(x => {
            const c = chance(x, 0.5, 0.25),
              h = hopes(x);
            return `<div><div class="oh">Re-roll ${x.outs.map(d => `<span class="die">${esc(d)}</span>`).join(' + ')}<span class="n"></span><span class="ch ${c[1]}">${c[0]}</span></div><small>${x.p > bestOne + 0.005 ? '<b>Better than re-rolling one die.</b> ' : ''}${x.s1n ? `${x.s1n === 1 ? '1 letter works' : x.s1n + ' letters work'} on either die` : ''}${x.s1n && x.s2n ? ', plus ' : ''}${x.s2n ? `${x.s2n} pair${x.s2n === 1 ? '' : 's'} of letters` : ''}${h.length ? ': ' + h.map(({ g, b }) => `<b>${g.miss.map(esc).join(' + ')}</b> → ${esc(b.w)}${b.rare ? ' (rare)' : ''}`).join(' · ') : ''}</small></div>`;
          })
          .join('')}</div>`
      : '';
    const ctl = `<div class="rbar"><div class="rctl"><span>Sort:</span>${[
      ['best', 'Best bet'],
      ['chance', 'Chance'],
      ['points', 'Points'],
    ]
      .map(([k, v]) => `<button class="chip" data-sort="${k}" aria-pressed="${SORT === k}">${v}</button>`)
      .join(
        '',
      )}</div><div class="rctl"><span>Need:</span>${['All', 1, 2, 3].map((v, j) => `<button class="chip" data-dn="${j}" aria-pressed="${DN === j}">${v}</button>`).join('')}<label><input type="checkbox" id="beat" ${BEAT ? 'checked' : ''}> Beats my best now</label></div></div>`;
    const lenCtl =
      lens.length > 1
        ? `<div class="rctl lenctl" role="group" aria-label="Word length"><span>Word length:</span>${[0, ...lens].map(v => `<button class="chip" data-len="${v}" aria-pressed="${LN === v}">${v ? v + ' letters' : 'All'}</button>`).join('')}</div><p class="note" style="margin:0 0 6px">Pick a length to see only re-rolls that make words of that length.</p>`
        : '';
    const swHtml =
      `${lenCtl}${oneHtml}${twoHtml}<h3 class="th3">Re-roll ideas <span class="cnt">${totalR} in total</span></h3>${DS.rl ? '' : `<p class="note warn" style="margin:0 0 8px"><b>Your 2 free re-rolls are used up.</b> You can still roll again by watching a video (free) or paying coins (the Roll button shows the price, 5 coins in the games we've seen). The chances below are for one more roll.</p>`}<p class="note" style="margin:0 0 8px">Re-roll all the dice on the left of the arrow, hoping for the letters on the right. Every idea ${LN ? `makes a ${LN}-letter word that fills its row` : 'fills a row'}. The % is your chance of getting those exact letters ${overN()}${DS.rl > 1 ? ', keeping any you need as they turn up' : ''}.</p>${ctl}` +
      (rhtml
        ? `<table class="dt"><thead><tr><th class="m">Swap dice</th><th class="d">Re-roll</th><th class="d">You need</th><th>Words you could make</th><th class="num"><button class="hs" data-sort="points" aria-pressed="${SORT === 'points'}">Points${SORT === 'points' ? ' ↓' : ''}</button></th><th class="d"><button class="hs" data-sort="chance" aria-pressed="${SORT === 'chance'}">Chance${SORT === 'chance' ? ' ↓' : ''}</button></th></tr></thead>${rhtml}</table>`
        : '<p class="note">No re-roll ideas match these settings.</p>');
    if (!open) {
      $('dst').textContent = '';
      $('dout').innerHTML =
        prog +
        '<div class="best">Every row is played. Tap <b>Edit board</b> and <b>Start a new game</b> for the next one.</div>';
      return;
    }
    $('dst').textContent =
      DS.rack.length < 3 ? 'Roll your dice, then scan a screenshot or type at least 3 letters.' : '';
    if (DS.rack.length < 3) {
      $('dout').innerHTML = prog;
      return;
    }
    const card = (cls, title, x, why) =>
      x
        ? `<div class="pick ${cls}"><span class="pt">${title}</span><b class="pw">${esc(x.w)}</b><span class="pr">Row ${x.i + 1} · ${x.L} squares${x.rare ? ' · rare' : ''}</span><span class="pp">${x.t} <small>pts</small>${x.bonus ? `<small class="incl">incl. +${x.bonus} bonus</small>` : ''}</span><span class="py">${why}</span>${playBtn(x, x.i, 'Play this')}<span class="pn">${noBtn(esc(x.w))}</span></div>`
        : '';
    const open7 = openRows.filter(i => DS.rows[i].length >= HARD && !(smart && smart.i === i && smart.full));
    if (smart && DS.rl > 0 && open7.length && kNow >= 2 && kNow < DS.rows.length) {
      const i7 = open7[0],
        g = seven7[i7];
      smartWhy += ` Tip: row ${i7 + 1} needs a 7-letter word, which is hard to get. Before you play, try a re-roll for it${g ? `: re-roll ${rr(g)} hoping for ${g.miss.join(' + ')} to make ${g.ws[0].w} (${chance(g)[0]} ${overN()})` : ''}.`;
    }
    if (smart && noFill && !DS.rl)
      smartWhy =
        'No re-rolls left and no word fills a row, so this is the part-filled play that costs you least. ' +
        smartWhy;
    let rollCard = '';
    // last move: one roll can turn a small play into a full row worth far more. Suggest it when the odds pay off on average
    if (smart && lastMove && !rollFirst) {
      const base = smart.t,
        seen = new Set(),
        best = [];
      const singles = oneDie
        .filter(o => o.ls.length)
        .map(o => {
          const gain = o.ls.reduce((t, [l, b]) => t + (FQ[l] / FS) * Math.max(base, b.tx), 0) / o.q,
            top = o.ls.slice().sort((a, b) => b[1].tx - a[1].tx || a[1].rare - b[1].rare)[0][1];
          return {
            x: { outs: [o.d], miss: o.ls.map(e => e[0]), p: o.p, i: top.i, one: o },
            b: { w: top.w, t: top.tx, rare: top.rare },
            ev: o.p * gain + (1 - o.p) * base,
          };
        });
      const doubles = twoDice
        .map(pl => {
          let W = 0,
            V = 0;
          for (const g of pl.gs) {
            const f = g.miss.map(c => FQ[c] / FS),
              w = g.n === 1 ? 1 - (1 - f[0]) ** 2 : g.miss[0] === g.miss[1] ? f[0] * f[0] : 2 * f[0] * f[1];
            W += w;
            V += w * Math.max(base, ...g.ws.map(y => y.t));
          }
          const h = hopes(pl),
            top = h[0];
          return top
            ? {
                x: { outs: pl.outs, miss: [], p: pl.p, i: top.g.i, two: pl, h },
                b: { w: top.b.w, t: Math.max(...pl.gs.flatMap(g => g.ws.map(y => y.t))), rare: top.b.rare },
                ev: pl.p * (W ? V / W : base) + (1 - pl.p) * base,
              }
            : null;
        })
        .filter(Boolean);
      for (const y of rollAll
        .map(x => {
          const b = x.ws.slice().sort((p, q) => q.t - p.t || p.rare - q.rare)[0];
          return { x, b, ev: x.p * b.t + (1 - x.p) * base };
        })
        .concat(singles, doubles)
        .filter(y => y.b.t > base)
        .sort((p, q) => q.ev - p.ev)) {
        const k = rr(y.x) + '>' + (y.x.one || y.x.two ? '*' : y.x.miss.join(''));
        if (seen.has(k)) continue;
        seen.add(k);
        best.push(y);
        if (best.length >= 3) break;
      }
      if (best.length && best[0].ev > base * 1.15 + 10) {
        const R = Math.round,
          top = best[0];
        rollCard = `<div class="pick sm roll"><span class="pt">Smart pick · roll first</span><b class="pw">Roll</b><span class="py">It's your last move, and one roll could give you a much bigger word. Playing ${esc(smart.w)} now scores ${base}. ${top.x.two ? `Re-rolling the ${top.x.outs.map(esc).join(' and ')} together gives you two chances at a letter that fills the row, so it's worth about ${R(top.ev)} on average, counting the times it misses.` : top.x.one ? `Re-rolling just the ${esc(top.x.one.d)} gives ${top.x.one.ls.length} letters that fill the row, so it's worth about ${R(top.ev)} on average, counting the times it misses.` : `Re-rolling for ${esc(top.b.w)} is worth about ${R(top.ev)} on average, counting the times it misses.`}${DS.rl ? '' : ` <b>Your 2 free re-rolls are used up.</b> You can roll again by watching a video (free) or paying coins.`} Your chance ${overN()}:</span><div class="rl">${best
          .map(({ x, b }) => {
            const c = chance(x, 0.5, 0.25);
            return `<div>Re-roll <b>${esc(rr(x))}</b> <span class="ch ${c[1]}">${c[0]}</span><small>${
              x.two
                ? `${x.two.s1n ? `${x.two.s1n === 1 ? '1 letter works' : x.two.s1n + ' letters work'} on either die` : 'Needs a pair of letters'}: ${x.h
                    .slice(0, 3)
                    .map(
                      ({ g, b }) =>
                        `<b>${g.miss.map(esc).join(' + ')}</b> → ${esc(b.w)}${b.rare ? ' (rare)' : ''}`,
                    )
                    .join(' · ')}`
                : x.one
                  ? `${x.one.ls.length === 1 ? '1 letter works' : `Any of ${x.one.ls.length} letters works`}: ${x.one.ls
                      .slice()
                      .sort((a, c) => a[1].rare - c[1].rare || c[1].t - a[1].t)
                      .slice(0, 3)
                      .map(([l, e]) => `<b>${esc(l)}</b> → ${esc(e.w)}${e.rare ? ' (rare)' : ''}`)
                      .join(' · ')}${x.one.ls.length > 3 ? ' and more' : ''}`
                  : `Hoping for <b>${x.miss.map(esc).join(' + ')}</b> → ${esc(b.w)}${b.rare ? ' (rare)' : ''} (row ${x.i + 1}, ${b.t} pts)`
            }</small></div>`;
          })
          .join(
            '',
          )}</div><span class="py">If it misses, ${DS.rl > 1 ? 'try your next re-roll, or ' : DS.rl ? '' : 'roll again (video or coins), or '}play <b>${esc(smart.w)}</b> in row ${smart.i + 1} for ${base} pts.</span>${playBtn(smart, smart.i, 'Play ' + esc(smart.w))}</div>`;
      }
    }
    if (rollFirst) {
      const ideas = rollPlans(rollAll, [...four.values()], RLn()).slice(0, 3);
      for (const x of ideas) {
        const seenR = new Set();
        x.eg = [];
        for (const g of x.gs
          .map(g => {
            const b = g.ws.slice().sort((a, b) => a.rare - b.rare || b.t - a.t)[0];
            return { g, b, e: b.t * hit(g.miss, x.n, RLn()) * (b.rare ? 0.4 : 1) };
          })
          .sort((a, b) => b.e - a.e)) {
          const k = g.g.miss.join('');
          if (seenR.has(k)) continue;
          seenR.add(k);
          x.eg.push(g);
          if (x.eg.length >= 3) break;
        }
      }
      const fb = smart;
      rollCard = `<div class="pick sm roll"><span class="pt">Smart pick · roll first</span><b class="pw">Roll</b><span class="py">No word fills a row with these dice, and a part-filled row can never be filled later, so you'd lose its share of the +25 / +50 / +100 bonus. Re-roll first.${DS.rl ? '' : ` <b>Your 2 free re-rolls are used up.</b> You can roll again by watching a video (free) or paying coins.`} Your chance to fill a row ${overN()}:</span><div class="rl">${
        ideas
          .map(x => {
            const c = chance(x, 0.5, 0.25);
            return `<div>Re-roll <b>${esc(rr(x))}</b> <span class="ch ${c[1]}">${c[0]}</span><small>Best hopes: ${x.eg.map(({ g, b }) => `<b>${g.miss.map(esc).join(' + ')}</b> → ${esc(b.w)} (row ${g.i + 1}, ${b.t} pts)`).join(' · ')}</small></div>`;
          })
          .join('') || '<div>Re-roll your least useful dice and scan again.</div>'
      }</div>${fb ? `<span class="py">If the re-rolls don't help, play <b>${esc(fb.w)}</b> in row ${fb.i + 1} for ${fb.t} pts.</span>${playBtn(fb, fb.i, 'Play ' + esc(fb.w))} ${noBtn(esc(fb.w))}` : ''}</div>`;
    }
    const picks = [
      rollCard ||
        card(
          'sm',
          vsOn ? 'Smart pick · best chance to win' : 'Smart pick · best for the game',
          smart,
          smartWhy,
        ),
      card(
        'hi',
        'Highest score right now',
        hi,
        hi && hi.full
          ? 'Fills the row too, but uses a row worth more later.'
          : "Most points this move, but it doesn't think ahead.",
      ),
      card('fi', 'Fills the row', fill, 'Counts toward the +25 / +50 / +100 bar.'),
      card(
        'sa',
        'Safest word',
        safe,
        safe && safe.full ? 'A common word that fills its row.' : 'The best common word you can play.',
      ),
    ].join('');
    const vsl =
      vsOn && smart
        ? `<div class="vsline">Now: you <b>${+DS.me || 0}</b>, them <b>${DS.opp}</b> (${OPP.om} of ${OPP.n} moves played).${OPP.left > 0 ? ` Forecast for their final score, after their last ${OPP.left === 1 ? 'move' : OPP.left + ' moves'}: about <b>${Math.round(OPP.mean)}</b>.` : ' They have finished.'} Your chance to win with the smart pick: <b class="wc">about ${Math.round(100 * smart.win)}%</b>.</div>`
        : '';
    drawMini(rollFirst ? null : smart);
    $('dout').innerHTML =
      prog +
      vsl +
      `<h3 class="th3">Top picks</h3><div class="picks">${picks || '<p class="note">No word fits an open row with these letters. Check they were read correctly.</p>'}</div><details class="sect" data-s="words"${SECT.words ? ' open' : ''}><summary>Best words for each row <span class="cnt">${totalW} in total</span></summary><div class="sbody"><table class="dt"><thead><tr><th>Word</th><th class="num">Points</th><th>Fills row</th><th class="pc"><span class="sr">Play</span></th></tr></thead>${out}</table></div></details><details class="sect" data-s="rolls"${SECT.rolls ? ' open' : ''}><summary>Re-roll ideas <span class="cnt">${totalR} in total${DS.rl ? '' : ', for coins'}</span></summary><div class="sbody">` +
      swHtml.replace(/^<h3 class="th3">Re-roll ideas[^<]*<span class="cnt">[^<]*<\/span><\/h3>/, '') +
      `</div></details>`;
  }
  const SECT = { words: false, rolls: false },
    GOPEN = new Set();
  const gtog = id =>
    `<button class="gtog" data-gt="${id}" aria-expanded="${GOPEN.has(id)}">${GOPEN.has(id) ? 'Hide' : 'Show'}</button>`;
  document.addEventListener('click', e => {
    const b = e.target.closest('.gtog');
    if (!b) return;
    e.preventDefault();
    const id = b.dataset.gt,
      tb = b.closest('tbody');
    if (GOPEN.has(id)) GOPEN.delete(id);
    else GOPEN.add(id);
    const on = GOPEN.has(id);
    tb.classList.toggle('shut', !on);
    b.textContent = on ? 'Hide' : 'Show';
    b.setAttribute('aria-expanded', on);
  });
  document.addEventListener(
    'toggle',
    e => {
      const d = e.target;
      if (d.matches && d.matches('details.sect')) {
        SECT[d.dataset.s] = d.open;
      }
    },
    true,
  );
  function drawMini(pick) {
    const m = $('mini');
    if (!m) return;
    m.innerHTML =
      `<div class="mg">${DS.rows
        .map((row, i) => {
          const u = DS.used[i],
            w = DS.played[i] || '';
          const isPick = pick && pick.i === i;
          return `<div class="mr${u === 2 ? ' p' : ''}${isPick ? ' mpick' : ''}">${row.map((b, j) => (u === 1 || (u === 2 && j < Math.max(1, w.length)) ? `<span class="mc f">${esc(w[j] || '')}</span>` : isPick && pick.w[j] ? `<span class="mc gh ${b}">${esc(pick.w[j])}</span>` : `<span class="mc ${b}">${b}</span>`)).join('')}<span class="ml">${u === 1 ? '✓' : u === 2 ? 'part' : isPick ? '← ' + esc(pick.w) : ''}</span></div>`;
        })
        .join('')}</div>` +
      `<div class="mt">Move <b>${mult()}</b> of ${DS.rows.length}${DS.me != null || DS.opp != null ? `<br>You <b>${+DS.me || 0}</b><br>Them <b>${DS.opp ?? '?'}</b>` : ''}</div>`;
    setTimeout(() => typeof rkh === 'function' && rkh(), 0);
  }
  function play(i, w) {
    const Fb = DS.used.filter(u => u === 1).length,
      pts = score(w, DS.rows[i]) + (w.length === DS.rows[i].length ? MS[Fb + 1] || 0 : 0);
    DS.hist.push({ i, used: DS.used[i], played: DS.played[i], rack: DS.rack, me: DS.me, rl: DS.rl });
    if (DS.me != null || DS.opp != null) DS.me = (+DS.me || 0) + pts;
    if (DS.hist.length > 20) DS.hist.shift();
    const full = w.length === DS.rows[i].length;
    DS.used[i] = full ? 1 : 2;
    DS.played[i] = w;
    DS.rl = ROLLS;
    DS.rack = '';
    $('rack').value = '';
    reset();
    dsave();
    drawDice();
    dsolve();
    const left = DS.used.filter(u => !u).length;
    $('dscan').textContent = '';
    $('dscan').classList.remove('warn');
    $('dplay').hidden = false;
    $('dplay').innerHTML =
      `Played <b>${esc(w)}</b> in row ${i + 1} (${full ? 'filled the row' : 'partly filled'}). ${left ? `Now tap <b>Roll</b> in the game for move ${mult()}, then scan your screenshot or type the new letters.` : 'That was your last row.'} <button class="chip" data-undo="1">Undo</button> <button class="chip" data-no="${esc(w)}" data-undo="1">Not accepted</button>`;
    $('dplay').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function undo() {
    const h = DS.hist.pop();
    if (!h) return;
    if (h.all) {
      Object.assign(DS, JSON.parse(h.all));
      fixDS();
      $('rack').value = DS.rack;
      $('dplay').hidden = true;
      reset();
      dsave();
      drawDice();
      dsolve();
      return;
    } // brings back the game before "Start a new game"
    if ('me' in h) DS.me = h.me;
    DS.rl = h.rl ?? ROLLS;
    DS.used[h.i] = h.used;
    DS.played[h.i] = h.played;
    DS.rack = h.rack;
    $('rack').value = h.rack;
    $('dplay').hidden = true;
    reset();
    dsave();
    drawDice();
    dsolve();
  }
  $('dout').addEventListener('click', e => {
    const pb = e.target.closest('.play');
    if (pb) {
      play(+pb.dataset.pi, pb.dataset.pw);
      return;
    }
    const m = e.target.closest('.more'),
      d = e.target.closest('[data-dn]'),
      so = e.target.closest('[data-sort]'),
      ln = e.target.closest('[data-len]');
    if (so) {
      SORT = so.dataset.sort;
      for (const k in SHOW) if (k[0] === 'r') delete SHOW[k];
      dsolve();
      return;
    }
    if (m) {
      const k = m.dataset.k;
      SHOW[k] = m.dataset.all ? 1e9 : shown(k) + 25;
      dsolve();
    } else if (d) {
      DN = +d.dataset.dn;
      dsolve();
    } else if (ln) {
      LEN = +ln.dataset.len;
      try {
        localStorage.setItem('ww-dlen', LEN);
      } catch (e) {}
      if (LEN)
        DS.rows.forEach((r, i) => {
          if (r.length === LEN && !DS.used[i]) GOPEN.add('r' + i);
        });
      dsolve();
    }
  });
  $('dout').addEventListener('change', e => {
    if (e.target.id === 'beat') {
      BEAT = e.target.checked;
      dsolve();
    }
  });
  $('dplay').addEventListener('click', e => {
    if (e.target.closest('[data-undo]:not([data-no])')) undo();
  });
  $('undo').onclick = undo;
  $('rolls').onclick = e => {
    const b = e.target.closest('[data-rl]');
    if (!b) return;
    DS.rl = +b.dataset.rl;
    reset();
    dsave();
    drawDice();
    dsolve();
  };
  $('sme').oninput = e => {
    const v = e.target.value;
    DS.me = v === '' ? null : Math.max(0, +v);
    dsave();
    dsolve();
  };
  $('sop').oninput = e => {
    const v = e.target.value;
    DS.opp = v === '' ? null : Math.max(0, +v);
    dsave();
    dsolve();
  };
  $('som').onchange = e => {
    DS.om = e.target.value === '' ? null : +e.target.value;
    dsave();
    dsolve();
  };
  $('rackclr').onclick = () => {
    $('rack').value = '';
    $('rack').dispatchEvent(new Event('input'));
    $('rack').focus();
  };
  // dice the scan wasn't sure of: index in the rack, and what else each could be
  function dfixDraw() {
    const el = $('dfix'),
      i = DSOFT.at;
    if (i < 0 || !DSOFT.m.has(i)) {
      el.hidden = true;
      return;
    }
    const ch = DS.rack[i],
      alt = DSOFT.m.get(i);
    el.hidden = false;
    el.innerHTML = `<p class="dbtnote">Die ${i + 1} was hard to read. It looks like ${esc(ch)}${alt && alt !== '?' && alt !== ch ? `, but it could be ${esc(alt)}` : ''}. Which is it?</p><form id="dfixf"><span class="fixchips" style="margin:0">${[
      ch,
      alt,
    ]
      .filter((x, k, a) => x && x !== '?' && a.indexOf(x) === k)
      .map(x => `<button type="button" class="chip" data-dl="${esc(x)}">${esc(x)}</button>`)
      .join(
        '',
      )}</span><label for="dfixin" style="font-weight:700">or type it</label><input id="dfixin" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn o" type="submit">Fix</button></form>`;
  }
  function dfixSet(v) {
    v = String(v || '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 1);
    const i = DSOFT.at;
    if (!v || i < 0) return;
    DSOFT.m.delete(i);
    DSOFT.at = -1;
    DS.rack = DS.rack.slice(0, i) + v + DS.rack.slice(i + 1);
    DSOFT.rack = DS.rack;
    $('rack').value = DS.rack;
    reset();
    dsave();
    drawDice();
    dsolve();
    const left = DSOFT.m.size;
    $('dscan').innerHTML = left
      ? `<span class="dbtnote">${left} more die${left > 1 ? 's' : ''} to check: tap the red circle${left > 1 ? 's' : ''}.</span>`
      : 'Thanks. All the dice are checked.';
    rkh();
  }
  $('tiles').addEventListener('click', e => {
    const t = e.target.closest('[data-dz]');
    if (!t) return;
    DSOFT.at = +t.dataset.dz;
    dfixDraw();
    const inp = $('dfixin');
    if (inp) inp.focus({ preventScroll: true });
  });
  $('tiles').addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-dz]')) {
      e.preventDefault();
      e.target.click();
    }
  });
  $('dfix').addEventListener('click', e => {
    const b = e.target.closest('[data-dl]');
    if (b) dfixSet(b.dataset.dl);
  });
  $('dfix').addEventListener('submit', e => {
    e.preventDefault();
    dfixSet($('dfixin').value);
  });
  $('rack').oninput = () => {
    reset();
    const v = $('rack')
      .value.replace(/[^a-z]/gi, '')
      .toUpperCase();
    $('rack').value = v;
    $('rackclr').hidden = !v;
    DS.rack = v;
    if (v) $('dplay').hidden = true;
    dsave();
    drawDice();
    dsolve();
  };
  $('bedit').onclick = () => {
    EDIT = !EDIT;
    closePop();
    drawDice();
  };
  // bonus menu: pick one bonus in a single tap
  let POP = null;
  function closePop() {
    $('pop').hidden = true;
    if (POP) {
      const c = document.querySelector(`.cell[data-r="${POP[0]}"][data-c="${POP[1]}"]`);
      POP = null;
      c && c.focus();
    }
  }
  function openPop(cell) {
    const r = +cell.dataset.r,
      c = +cell.dataset.c,
      cur = DS.rows[r][c];
    POP = [r, c];
    const p = $('pop');
    p.innerHTML = BON.map(
      b =>
        `<button role="menuitemradio" aria-checked="${b === cur}" class="pb ${b || 'none'}" data-b="${b}" title="${BNAME[b]}">${b || 'None'}</button>`,
    ).join('');
    p.hidden = false;
    const box = p.parentElement.getBoundingClientRect(),
      cb = cell.getBoundingClientRect();
    let x = cb.left - box.left + cb.width / 2 - p.offsetWidth / 2;
    x = Math.max(4, Math.min(x, box.width - p.offsetWidth - 4));
    p.style.left = x + 'px';
    p.style.top = cb.bottom - box.top + 6 + 'px';
    (p.querySelector('[aria-checked="true"]') || p.firstChild).focus();
  }
  $('pop').onclick = e => {
    const b = e.target.closest('.pb');
    if (!b || !POP) return;
    DS.rows[POP[0]][POP[1]] = b.dataset.b;
    const k = POP;
    POP = null;
    $('pop').hidden = true;
    reset();
    dsave();
    drawDice();
    dsolve();
    const c = document.querySelector(`.cell[data-r="${k[0]}"][data-c="${k[1]}"]`);
    c && c.focus();
  };
  $('pop').onkeydown = e => {
    const bs = [...$('pop').querySelectorAll('.pb')],
      i = bs.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      closePop();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      bs[(i + 1) % bs.length].focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      bs[(i - 1 + bs.length) % bs.length].focus();
    }
  };
  document.addEventListener('click', e => {
    if (POP && !e.target.closest('#pop') && !e.target.closest('.cell')) closePop();
  });
  $('brd').onclick = e => {
    const c = e.target.closest('button.cell'),
      u = e.target.closest('.used');
    if (c) {
      openPop(c);
      return;
    }
    if (u) {
      const r = +u.dataset.u;
      DS.used[r] = ((DS.used[r] || 0) + 1) % 3;
      if (!DS.used[r]) DS.played[r] = '';
      reset();
      dsave();
      drawDice();
      dsolve();
    }
  };
  if ($('presets'))
    $('presets').onclick = e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      const p = b.dataset.p.split('-').map(Number);
      DS.rows = p.map((n, i) => Array.from({ length: n }, (_, j) => (DS.rows[i] || [])[j] || ''));
      reset();
      dsave();
      drawDice();
      dsolve();
    };
  function setDMode(m) {
    const was = DMODE;
    DMODE = m;
    $('dc').classList.toggle('jlon', m === 'letters');
    $('jl').hidden = m !== 'letters';
    $('dm3').setAttribute('aria-selected', m === 'letters');
    $('dc').classList.toggle('gdon', m === 'gold');
    $('gd').hidden = m !== 'gold';
    $('dm4').setAttribute('aria-selected', m === 'gold');
    if (m === 'gold') setTimeout(goldDraw);
    // letters typed in one tab carry over to the others, so nothing is typed twice
    if (m === 'letters' && was !== 'letters') {
      if (DS.rack && DS.rack !== JL0) $('jlin').value = DS.rack;
      setTimeout(jlDraw);
    } else if (was === 'letters' && m !== 'letters') {
      const v = $('jlin').value.replace(/\?/g, '').slice(0, 8);
      if (v && v !== DS.rack) {
        $('rack').value = v;
        setTimeout(() => $('rack').dispatchEvent(new Event('input')));
      }
    }
    try {
      localStorage.setItem('dice-mode', m);
    } catch (e) {}
    $('dm1').setAttribute('aria-selected', m === 'scan');
    $('dm2').setAttribute('aria-selected', m === 'type');
    $('ddrop').hidden = m === 'type';
    $('dman').hidden = m !== 'type';
    if (m === 'scan') EDIT = false;
    closePop();
    drawDice();
  }
  $('dm1').onclick = () => setDMode('scan');
  $('dm2').onclick = () => setDMode('type');
  $('dm3').onclick = () => {
    setDMode('letters');
    $('jlin').focus();
  };
  $('dm4').onclick = () => setDMode('gold');
  // Gold Word: one row, your tiles, best score wins. A word can be shorter than the row and start on any square
  const GD = store('gold-word') || { rack: '', row: ['TW', '', 'TL', '', '', '', ''] };
  const gsave = () => store('gold-word', GD);
  let gAll = false;
  const GCYC = ['', 'DL', 'TL', 'DW', 'TW', 'QL', 'QW'];
  function goldBest(w, row) {
    let best = null;
    for (let o = 0; o + w.length <= row.length; o++) {
      let s = 0,
        m = 1;
      for (let i = 0; i < w.length; i++) {
        const b = row[o + i];
        s += VAL[w[i]] * (LM[b] || 1);
        m *= WM[b] || 1;
      }
      s *= m;
      if (!best || s > best.s) best = { s, o };
    }
    return best;
  }
  function goldDraw() {
    const v = GD.rack,
      row = GD.row,
      n = row.length;
    $('gin').value = v;
    $('gclr').hidden = !v;
    $('gln').textContent = n + ' squares';
    const g = $('grow');
    g.style.setProperty('--n', n);
    g.innerHTML = row
      .map(
        (b, i) =>
          `<button type="button" class="cell ${b}" data-gs="${i}" aria-label="Square ${i + 1}: ${b || 'no bonus'}">${b}</button>`,
      )
      .join('');
    const out = $('gout');
    if (v.length < 2) {
      out.innerHTML = '';
      return;
    }
    if (!CW) {
      out.innerHTML = '<p class="note">Loading words…</p>';
      return;
    }
    const have = {};
    for (const c of v) have[c] = (have[c] || 0) + 1;
    const left = new Uint8Array(26),
      res = [];
    const run = (L, rare) => {
      for (const w of L) {
        if (w.length < 2 || w.length > v.length || w.length > n) continue;
        left.fill(0);
        let ok = true;
        for (const c of w) {
          if (++left[c.charCodeAt(0) - 65] > (have[c] || 0)) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        const b = goldBest(w, row);
        res.push({ w, s: b.s, o: b.o, rare });
      }
    };
    run(CL, 0);
    run(RL, 1);
    if (!res.length) {
      out.innerHTML = '<p class="note">No words with these tiles.</p>';
      return;
    }
    res.sort((a, b) => b.s - a.s || a.rare - b.rare || b.w.length - a.w.length || (a.w < b.w ? -1 : 1));
    const top = res[0],
      sq = x => (x.o ? `starting on square ${x.o + 1}` : 'from the first square'),
      ties = res.filter(x => x.s === top.s && x !== top);
    const pl = x =>
      `<div class="gpl" style="--n:${n}">${row
        .map((b, i) => {
          const k = i - x.o;
          return k >= 0 && k < x.w.length
            ? `<i class="t">${x.w[k]}${b ? `<small>${b}</small>` : ''}</i>`
            : `<i class="${b}">${b}</i>`;
        })
        .join('')}</div>`;
    const byLen = [...new Set(res.map(x => x.w.length))]
      .sort((a, b) => b - a)
      .map(L => res.find(x => x.w.length === L));
    const lim = gAll ? res.length : 20;
    out.innerHTML = `<div class="gbest"><span class="gt">Gold word</span><div class="gw"><b>${top.w}</b><span>${top.s} pts</span><small>${sq(top)}${top.rare ? ' · less common word' : ''}</small></div>${pl(top)}
  ${
    ties.length
      ? `<p class="note" style="margin:8px 0 0">Same score: ${ties
          .slice(0, 6)
          .map(x => `<b>${x.w}</b>`)
          .join(', ')}</p>`
      : ''
  }
  <div class="row2"><button type="button" class="chip" data-gno="${top.w}">Not accepted</button></div></div>
  <h3>Next best</h3><div class="jlw">${res
    .slice(1, lim)
    .map(
      x =>
        `<span${x.rare ? ' class="rare"' : ''} data-gw="${x.w}" title="${sq(x)}">${x.w}<small>${x.s}</small></span>`,
    )
    .join(
      '',
    )}${res.length > lim ? `<button type="button" class="chip" data-gall="1">Show all ${res.length}</button>` : ''}</div>
  <h3>Best of each length</h3><div class="jlw">${byLen.map(x => `<span${x.rare ? ' class="rare"' : ''} data-gw="${x.w}">${x.w.length}: ${x.w}<small>${x.s}</small></span>`).join('')}</div>
  <p class="note" style="margin-top:10px">Scores are tile points times the bonus squares, with the word placed where it scores most. Tap a word if the game turns it down.</p>`;
  }
  $('gin').oninput = () => {
    GD.rack = $('gin')
      .value.toUpperCase()
      .replace(/[^A-Z]/g, '');
    gAll = false;
    gsave();
    goldDraw();
  };
  $('gclr').onclick = () => {
    GD.rack = '';
    gsave();
    goldDraw();
    $('gin').focus();
  };
  $('gd').addEventListener('click', e => {
    const q = e.target.closest('[data-gs]'),
      l = e.target.closest('[data-gl]'),
      w = e.target.closest('[data-gw]'),
      no = e.target.closest('[data-gno]'),
      all = e.target.closest('[data-gall]');
    if (q) {
      const i = +q.dataset.gs;
      GD.row[i] = GCYC[(GCYC.indexOf(GD.row[i]) + 1) % GCYC.length];
      gsave();
      goldDraw();
      $('grow').querySelector(`[data-gs="${i}"]`).focus();
    } else if (l) {
      const d = +l.dataset.gl;
      if (d > 0 && GD.row.length < 9) GD.row.push('');
      else if (d < 0 && GD.row.length > 3) GD.row.pop();
      gsave();
      goldDraw();
    } else if (w) noAsk(w.dataset.gw);
    else if (no) noAsk(no.dataset.gno);
    else if (all) {
      gAll = true;
      goldDraw();
    }
  });
  async function gscan(f, quiet) {
    if (!f) return false;
    $('gscan').textContent = 'Reading your screenshot…';
    try {
      await new Promise(r => setTimeout(r, 30));
      const o = await OCR.readGold(f);
      if (!o) {
        if (!quiet)
          $('gscan').textContent =
            "That doesn't look like a Gold Word screen. For the dice game, use Scan a screenshot.";
        return false;
      }
      GD.row = o.row;
      if (o.rack) GD.rack = o.rack;
      gAll = false;
      gsave();
      if (DMODE !== 'gold') setDMode('gold');
      goldDraw();
      const bon = o.row
        .map((b, i) => (b ? `${b} on square ${i + 1}` : ''))
        .filter(Boolean)
        .join(', ');
      $('gscan').textContent =
        `Read ${o.rack ? `your tiles ${[...o.rack].join(' ')} and ` : ''}a row of ${o.row.length} squares${bon ? ` (${bon})` : ''}.${o.rack ? '' : ' Type your tiles below.'}${o.rackSoft && o.rackSoft.length ? ` Check the ${o.rackSoft.map(i => o.rack[i]).join(', ')}: it was hard to read.` : ''} If anything's wrong, fix it below.`;
      return true;
    } catch (e) {
      $('gscan').textContent = "Couldn't read that screenshot. Type your tiles and set the row below.";
      return false;
    }
  }
  $('gfile').onchange = e => {
    gscan(e.target.files[0]);
    e.target.value = '';
  };
  {
    const z = $('gdrop');
    z.ondragover = e => {
      e.preventDefault();
      z.classList.add('over');
    };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => {
      e.preventDefault();
      z.classList.remove('over');
      gscan(e.dataTransfer.files[0]);
    };
  }
  // Just letters: type the letters, see every word, pick a word length. No board or bonus squares, so it's the quickest
  let JLEN = 0,
    jlAll = new Set();
  const JL0 = DS.rack;
  try {
    JLEN = +localStorage.getItem('dice-jlen') || 0;
  } catch (e) {}
  function jlDraw() {
    const v = $('jlin').value,
      msg = $('jlmsg'),
      out = $('jlout'),
      lc = $('jllen');
    $('jlclr').hidden = !v;
    if (v.length < 2 || !CW) {
      out.innerHTML = '';
      lc.hidden = true;
      msg.textContent =
        v.length > 1
          ? 'Loading words…'
          : 'Words show as you type, nothing else to fill in. Use ? for a blank.';
      return;
    }
    const have = {};
    let bl = 0;
    for (const c of v) c === '?' ? bl++ : (have[c] = (have[c] || 0) + 1);
    const by = new Map(),
      left = new Uint8Array(26);
    const run = (L, rare) => {
      for (const w of L) {
        if (w.length < 2 || w.length > v.length) continue;
        left.fill(0);
        let miss = 0,
          p = 0;
        for (const c of w) {
          const k = c.charCodeAt(0) - 65;
          if (++left[k] > (have[c] || 0)) {
            if (++miss > bl) break;
          } else p += VAL[c];
        }
        if (miss > bl) continue;
        if (!by.has(w.length)) by.set(w.length, []);
        by.get(w.length).push([w, p, rare]);
      }
    };
    run(CL, 0);
    run(RL, 1);
    const lens = [...by.keys()].sort((a, b) => b - a),
      n = [...by.values()].reduce((s, x) => s + x.length, 0),
      on = lens.includes(JLEN) ? JLEN : 0;
    lc.hidden = lens.length < 2;
    lc.innerHTML =
      '<span>Word length:</span>' +
      [0, ...lens]
        .map(
          k =>
            `<button type="button" class="chip" data-jl="${k}" aria-pressed="${on === k}">${k || 'All'}</button>`,
        )
        .join('');
    msg.textContent = !n
      ? 'No words with these letters.'
      : (JLEN && !on ? `No ${JLEN}-letter words with these letters, so here are all of them. ` : '') +
        'Best points first, before any bonus squares. Lighter words are less common. If the game turns one down, tap it here.';
    out.innerHTML = (on ? [on] : lens)
      .map(k => {
        const L = by.get(k).sort((a, b) => b[1] - a[1] || a[2] - b[2] || (a[0] < b[0] ? -1 : 1)),
          lim = jlAll.has(k) ? L.length : on ? 60 : 12;
        return `<h3>${k} letters <span style="color:var(--mute);font-weight:700">(${L.length})</span></h3><div class="jlw">${L.slice(
          0,
          lim,
        )
          .map(([w, p, q]) => `<span${q ? ' class="rare"' : ''}>${w}<small>${p}</small></span>`)
          .join(
            '',
          )}${L.length > lim ? `<button type="button" class="chip" data-jlall="${k}">Show all ${L.length}</button>` : ''}</div>`;
      })
      .join('');
  }
  $('jlin').oninput = () => {
    const e = $('jlin'),
      v = e.value.toUpperCase().replace(/[^A-Z?]/g, ''),
      b = v.split('?').length - 1;
    e.value = b > 2 ? v.replace(/\?/g, (m, i) => (v.slice(0, i).split('?').length < 3 ? m : '')) : v;
    jlAll.clear();
    jlDraw();
  };
  $('jlclr').onclick = () => {
    $('jlin').value = '';
    jlAll.clear();
    jlDraw();
    $('jlin').focus();
  };
  $('jl').addEventListener('click', e => {
    const sw = e.target.closest('.jlw span');
    if (sw) {
      noAsk(sw.firstChild.textContent);
      return;
    }
    const l = e.target.closest('[data-jl]'),
      a = e.target.closest('[data-jlall]');
    if (l) {
      JLEN = +l.dataset.jl;
      try {
        localStorage.setItem('dice-jlen', JLEN);
      } catch (x) {}
      jlAll.clear();
      jlDraw();
    } else if (a) {
      jlAll.add(+a.dataset.jlall);
      jlDraw();
    }
  });
  $('sz2').onclick = e => {
    const a = e.target.closest('[data-row]');
    if (a) {
      const d = +a.dataset.row;
      if (d > 0 && DS.rows.length < 7) {
        DS.rows.push(Array(Math.min(7, (DS.rows[DS.rows.length - 1] || []).length + 1) || 3).fill(''));
        DS.used.push(0);
        DS.played.push('');
      } else if (d < 0 && DS.rows.length > 2) {
        DS.rows.pop();
        DS.used.pop();
        DS.played.pop();
      }
      reset();
      dsave();
      drawDice();
      dsolve();
      return;
    }
    $('sz').onclick(e);
  };
  $('sz').onclick = e => {
    const b = e.target.closest('[data-sz]');
    if (!b) return;
    const r = DS.rows[+b.dataset.sz];
    if (+b.dataset.d > 0) {
      if (r.length < 7) r.push('');
    } else if (r.length > 2) r.pop();
    reset();
    dsave();
    drawDice();
    dsolve();
  };
  $('newgame').onclick = () => {
    const was = DS.hist.length || DS.rack || DS.used.some(Boolean) ? JSON.stringify(DS) : '';
    DS.rl = ROLLS;
    DS.me = null;
    DS.opp = null;
    DS.om = null;
    DS.oppRows = null;
    DS.used = DS.rows.map(() => 0);
    DS.played = DS.rows.map(() => '');
    DS.hist = was ? [{ all: was }] : [];
    DS.rack = '';
    $('rack').value = '';
    $('dplay').hidden = true;
    EDIT = false;
    reset();
    dsave();
    drawDice();
    dsolve();
    $('ddrop').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  async function dscan(f) {
    if (!f) return;
    if (DMODE === 'gold') {
      if (await gscan(f)) return;
      setDMode('scan');
    }
    if (DMODE === 'letters') {
      $('jlin').value = '';
      setDMode('scan');
    }
    $('dscan').textContent = 'Reading your screenshot…';
    $('dplay').hidden = true;
    try {
      await new Promise(r => setTimeout(r, 30));
      if (await gscan(f, true)) {
        $('dscan').textContent = '';
        return;
      }
      const o = await OCR.readDice(f);
      // same round (same board, same rows played) but new letters: a re-roll was used since last time. A new round starts with both
      const sameRound =
          JSON.stringify(o.rows) === JSON.stringify(DS.rows) && o.used.every((u, i) => !u === !DS.used[i]),
        sortL = x => [...x].sort().join('');
      const fromBtn = o.rolls === 1 || o.rolls === 2;
      DS.rl = fromBtn
        ? o.rolls
        : o.unrolled || !sameRound || !DS.rack
          ? ROLLS
          : sortL(o.rack) === sortL(DS.rack)
            ? DS.rl
            : Math.max(0, DS.rl - 1);
      DS.rack = o.rack;
      DS.rows = o.rows;
      DS.used = o.used;
      DS.played = o.rows.map(() => '');
      DS.hist = [];
      DS.om = null;
      // scores hidden (by a notification, say): keep them only if it's the same board, never another game's
      if (o.scores) {
        DS.me = o.scores[0];
        DS.opp = o.scores[1];
      } else if (!sameRound) {
        DS.me = null;
        DS.opp = null;
      }
      DS.oppRows = Array.isArray(o.themRows) && o.themRows.length === o.rows.length ? o.themRows : null;
      if (o.them != null && o.them <= o.rows.length && o.them !== mult()) DS.om = o.them;
      EDIT = false;
      $('dscan').classList.toggle('warn', !!o.unrolled);
      DSOFT.m.clear();
      DSOFT.at = -1;
      (o.rackSoft || []).forEach(i => {
        const c = (o.rackD || [])[i];
        if (c) DSOFT.m.set(i, c[2]);
      });
      DSOFT.rack = DS.rack;
      reset();
      $('rack').value = DS.rack;
      dsave();
      drawDice();
      dsolve();
      const full = o.used.filter(u => u === 1).length,
        part = o.used.filter(u => u === 2).length,
        bon = o.rows.flat().filter(Boolean).length;
      if (o.unrolled) {
        $('dscan').innerHTML =
          `<b>Roll your dice first.</b> Your dice still show question marks. Tap <b>Roll</b> in the game so the letters appear, then scan a new screenshot. Your board is loaded (${full} row${full === 1 ? '' : 's'} filled, move ${mult()}).`;
        rkh();
        return;
      }
      $('dscan').textContent =
        `Read ${o.rack.length} dice (${o.rack}) and a ${o.rows.map(r => r.length).join('-')} board with ${bon} bonus square${bon === 1 ? '' : 's'}. ${full} row${full === 1 ? '' : 's'} filled${part ? `, ${part} partly` : ''}. Move ${mult()}.${o.scores ? ` Scores: you ${o.scores[0]}, them ${o.scores[1]}${o.them != null ? ` after ${o.them} move${o.them === 1 ? '' : 's'}` : ''}.` : " Couldn't read the scores, so type them in under Board."} Re-rolls left: ${DS.rl}${fromBtn ? ' (read from the Roll button)' : ''}, tap to change it if that's not right. If anything else is wrong, fix the letters or tap Edit board.`;
      if (DSOFT.m.size)
        $('dscan').innerHTML =
          esc($('dscan').textContent) +
          ` <span class="dbtnote">${DSOFT.m.size > 1 ? `${DSOFT.m.size} dice were` : 'One die was'} hard to read and ${DSOFT.m.size > 1 ? 'are' : 'is'} circled in red. Tap ${DSOFT.m.size > 1 ? 'each one' : 'it'} to check it before you play.</span>`;
      rkh();
      $('dout').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      $('dscan').textContent =
        "Couldn't read a dice board in that picture. If it's a photo of the screen taken with a camera, use a screenshot instead (Android: press power and volume-down together. iPhone: side button and volume-up, or side button and Home on older models). Try a full, uncropped screenshot of the game, or type your letters below.";
    }
  }
  $('dfile').onchange = e => {
    dscan(e.target.files[0]);
    e.target.value = '';
  };
  {
    const z = $('ddrop');
    z.ondragover = e => {
      e.preventDefault();
      z.classList.add('over');
    };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => {
      e.preventDefault();
      z.classList.remove('over');
      dscan(e.dataTransfer.files[0]);
    };
  }
  setDMode(DMODE);
  $('minitog').onclick = () => {
    const rb = $('rackbar'),
      on = !rb.classList.toggle('nomini');
    $('minitog').setAttribute('aria-expanded', on);
    $('minitog').textContent = on ? 'Board ▴' : 'Board ▾';
    try {
      localStorage.setItem('dice-mini', on ? '1' : '0');
    } catch (e) {}
    rkh();
  };
  try {
    if (localStorage.getItem('dice-mini') === '0') {
      $('rackbar').classList.add('nomini');
      $('minitog').textContent = 'Board ▾';
      $('minitog').setAttribute('aria-expanded', 'false');
    }
  } catch (e) {}
  addEventListener('scroll', () => $('totop').classList.toggle('on', scrollY > 1000), { passive: true });
  $('totop').onclick = () => {
    const t = $('solve');
    scrollTo({ top: t ? t.offsetTop - 70 : 0, behavior: 'smooth' });
  };
  const rkh = () =>
    document.documentElement.style.setProperty('--rk', 62 + ($('rackbar').offsetHeight || 64) + 'px');
  addEventListener('resize', rkh);
  $('m4').addEventListener('click', () => setTimeout(rkh, 0));
  // ---- guess word: 5-letter word finder (green, yellow and grey letters) ----
  let GS = {
    g: ['', '', '', '', ''],
    y: ['', '', '', '', ''],
    a: '',
    x: '',
    rare: true,
    sort: 'best',
    row: 0,
    b: [0, 0, 0, 0, 0],
    t: 0,
    sc: false,
    r: [],
  }; // r: your guesses, each {w, c:[0 grey,1 yellow,2 green per letter]}
  const GMULT = [3, 3, 3, 2, 2, 1],
    GROWN = ['TW', 'TW', 'TW', 'DW', 'DW', '×1'];
  {
    const s = store('gw-finder2');
    if (s && Array.isArray(s.g) && Array.isArray(s.y)) GS = Object.assign(GS, s);
    if (!Array.isArray(GS.r)) GS.r = [];
    GS.r = GS.r
      .filter(x => x && /^[A-Z]{5}$/.test(x.w) && Array.isArray(x.c) && x.c.length === 5)
      .slice(0, 6);
  }
  let gwAll = false,
    gwJob = 0,
    GC5 = null,
    GR5 = null,
    GALL = null;
  const gwCnt = new Int8Array(26);
  // Wordle: its answers are never plain plurals (S or ES) or past tenses (ED), and rarely technical, foreign or name-like words. Those come after the
  // likely answers instead of being hidden, in case one turns up. WLOK: words with those endings that can be answers. WLODD: everyday-list words that are unlikely
  const WLOK = new Set(
    'ABYSS AEGIS ALIAS AMASS AMISS ATLAS BASIS BLESS BLISS BOGUS BONUS BRASS CHAOS CHESS CLASS CRASS CRESS CROSS DRESS DROSS ETHOS FETUS FLOSS FOCUS GENUS GLASS GLOSS GRASS GROSS GUESS HUMUS KUDOS LAPIS LOCUS LORIS LOTUS LUPUS MINUS MUCUS NEXUS OASIS PIOUS PRESS SINUS TAPAS TORUS TRESS TRUSS VIRUS BIPED BLEED BREED CREED EMBED GREED MOPED NAKED SHRED SPEED STEED TWEED UNWED'.split(
      ' ',
    ),
  );
  const WLODD = new Set(
    'ACINI ACTIN AFORE AGAMA AGGRO AHOLD ALAMO ALATE ALDOL ALGAL ALIST ALKYD ALKYL ALLYL ALTHO ALWAY AMICI AMIDE AMIDO AMIGA AMINE ANOLE ARECA AREAL ARIEL ASKER ATOPY AUXIN AVANT AVAST AZIDE AZINE AZOLE AZOTE BASSO BAZAR BEAUX BENNY BETTA BIFID BIKIE BITCH BONER BONNE BONNY BORIC BOULE BRANT BRENT BREVE BRILL BROME BROMO BRUIT BUFFY BULLA BURGH BURKE BUTYL CALIF CALLA CAMPO CANNA CANST CARPI CARTE CAVER CECAL CECUM CELLA CERIA CERIC CESTA CHANG CHERT CHEVY CHICO CHILE CHINE CHINO CHIRO CHOLO CHOOK CIRRI CISCO CITER CLADE CLARO CLAVE COCCI COLIN COMIX COMPO CONGO CONTE CONTO COOKY COOLY COPRA CORNU CORSE COSET COSTA COTTA CRAKE CRORE CRWTH CULPA CUPPA CYANO CYCLO DEOXY DERMA DEVEL DEVON DICOT DICTA DIENE DILDO DIMER DISCI DOBBY DOLCE DOLOR DONNA DONNE DOWER DRUPE DURAL DURUM EDGER ELUTE ENDER ENROL EOSIN ERICA ETHYL FACIA FADER FAERY FANNY FATWA FEIST FERIA FERMI FESSE FIBRE FICHE FILLE FIRTH FITCH FIVER FLUOR FOLKY FONDU FOOTY FORAM FORME FOSSA FOVEA FREER FURAN GAMBA GAMMY GANJA GARNI GARTH GEMMA GENET GENIC GENOA GENOM GESTE GLACE GLIAL GLUME GREEK GULAR GUTTA GYPSY HALLO HANCE HARRY HELIO HENRY HEXYL HIGHT HILAR HILUM HIRER HOGAN HOLLA HONDA HOSEL HOYLE HUMIC ILEAL ILEUM IMIDE IMINE IMINO INFIX INGLE INION JAGGY JAMMY JAPAN JENNY JERRY JESSE JIHAD JIMMY JUNTO KASHA KAURI KELLY KERRY KLONG KRAFT KRONA KRONE KURTA LACEY LAMER LAURA LEARY LEBEN LENSE LENTO LEONE LIANA LIANE LIBER LIBRA LIBRI LIEVE LIMBA LINAC LITHO LITRE LIVRE LOBAR LOCUM LOGAN LOTIC LOUIE LUTEA LYASE LYTIC MACHE MADRE MAFIC MALAR MALIC MARGE MARIA MARLY MASER MASSA MATER MATIN MAYAN MERLE MESIC MESON METRE MILER MILLE MIMEO MINIM MINKE MIRZA MITRE MOIRA MOIRE MOLLY MOLTO MONDE MONDO MONTE MOONY MORRO MORSE MOTTE MUCIN MUSTH MUTCH NAIRA NANCE NANCY NATCH NEATH NELLY NIEVE NIHIL NOMEN NONCE OBJET OCTYL ODOUR OHMIC OILER OLEIC OLOGY ONIUM OPING ORANG OXIME PACHA PAISA PALLY PALPI PANNE PARLE PAROL PARVO PASEO PASHA PATER PAVER PAYOR PEASE PEDRO PERDU PHAGE PHONO PHYLA PINTA PIPET PISTE PLAGE PLASM PLATY PORNO PRICY PRIMI PRION PRISE PUKKA PUNTO PUSSY PYRAN QUALE QUATE RADIX RALPH RAMET RAPHE RATER RAVER RECTA RECTO REDUX REMAP RENIN REPRO RESID RICER RILEY RISHI ROGER ROMAN ROMEO RONDO ROWAN ROWEL RUMEN RUTIN SABRE SACRA SAITH SANTO SAREE SARIN SAROD SAVIN SCARP SCART SELVA SENNA SEPTA SETAE SHALT SHAWN SHIVA SHOYU SICKO SILVA SIRUP SISAL SIZER SKEEN SKINT SLATY SOLDI SPAKE SPALL SPITZ SPRUE STICH STIPE STUPA SUBER SULCI SULFA SUMMA SUPRA SURAH SURAL SWAGE SWALE SWEDE SWITH SYSOP TABLA TAKIN TALUK TAMMY TANTO TARSI TATTY TEMPI TENIA TERRA TERRY TESLA TESTA TETRA THECA THIOL TICAL TINCT TINEA TIPPY TITRE TITTY TOMMY TORIC TRODE TUTTI ULEMA ULNAR URATE UTERI VACUA VAGAL VARIA VELAR VERTU VILLI VIREO VOILE VOLAR VOLTA VOLTE VULVA WALLA WALLY WEBBY WEBER WHEAL WHORE WIGAN WIGHT WILCO WILLY WURST XERIC XYLAN YOGIC'.split(
      ' ',
    ),
  );
  const wlLow = w => WLODD.has(w) || ((w[4] === 'S' || w.endsWith('ED')) && !WLOK.has(w));
  // first words for Wordle: each could be the answer itself, and they do about equally well
  const WLSTARTS = [
    'RAISE',
    'SLATE',
    'STARE',
    'IRATE',
    'CRATE',
    'TRACE',
    'ARISE',
    'AROSE',
    'SNARE',
    'LEAST',
    'ALERT',
    'LATER',
    'STALE',
    'CRANE',
    'REACT',
    'LEARN',
    'TRADE',
  ];
  // Quick: two words to open every puzzle with, so it takes one trip to the game and one screenshot. Ten different letters each, chosen because after them one word
  // most often fits row 3's score. Each phone gets one pair and keeps it, so not everyone opens the same way
  const GWPAIRS = [
    'ROLES PAINT',
    'POLES TRAIN',
    'PARTS CLONE',
    'RIOTS PANEL',
    'CORES PAINT',
    'LATER COINS',
    'RAILS COMET',
    'CRIES TALON',
    'MOLES TRAIN',
    'CONES TRAIL',
    'TRIOS PANEL',
    'LOANS TIMER',
    'RAINS MOTEL',
    'TAILS PRONE',
  ];
  const gwSeed = () => {
    let id = '';
    try {
      id = localStorage.getItem('gw-seed') || '';
      if (!id) {
        id = String(Math.random()).slice(2, 10);
        localStorage.setItem('gw-seed', id);
      }
    } catch (e) {
      id = '1';
    }
    return id;
  };
  {
    let h = 7;
    for (const ch of gwSeed() + 'pair') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    $('gwpair').innerHTML = GWPAIRS[h % GWPAIRS.length]
      .split(' ')
      .map(w => `<b>${w}</b>`)
      .join('');
  }
  const GWSTARTS = [
    'TALES',
    'CARES',
    'ROLES',
    'RATES',
    'RACES',
    'LORES',
    'REALS',
    'SLATE',
    'LANES',
    'TRIES',
    'TIRES',
    'TEARS',
    'ALOES',
    'EARLS',
    'LASER',
    'STARE',
    'RITES',
    'NEARS',
    'DEAIR',
  ];
  const gwPat = (g, a) => {
    gwCnt.fill(0);
    const r = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      if (g.charCodeAt(i) === a.charCodeAt(i)) r[i] = 2;
      else gwCnt[a.charCodeAt(i) - 65]++;
    }
    for (let i = 0; i < 5; i++)
      if (r[i] !== 2) {
        const k = g.charCodeAt(i) - 65;
        if (gwCnt[k] > 0) {
          r[i] = 1;
          gwCnt[k]--;
        }
      }
    return r[0] + 3 * r[1] + 9 * r[2] + 27 * r[3] + 81 * r[4];
  };
  const gwClean = t => t.toUpperCase().replace(/[^A-Z]/g, '');
  const gwSave = () => store('gw-finder2', GS);
  const gwPts = w => {
    let s = 0;
    for (let i = 0; i < 5; i++) s += VAL[w[i]] * (GS.b[i] || 1);
    return s * GMULT[GS.row];
  };
  const gwOn = () => GS.sc || GS.t > 0 || GS.b.some(Boolean);
  const gwEmpty = () => GS.g.every(c => !c) && GS.y.every(c => !c) && !GS.x && !GS.a;
  function gwRule() {
    // fewest copies each known letter needs; a grey letter that is also green/yellow means "no more copies"
    const min = {};
    GS.g.forEach(l => {
      if (l) min[l] = (min[l] || 0) + 1;
    });
    GS.y.concat(GS.a).forEach(s => {
      for (const l of new Set(s)) min[l] = Math.max(min[l] || 0, 1);
    });
    const grey = new Set(GS.x + (GS.wl ? '' : GS.e || '')),
      cap = {};
    for (const l of grey) cap[l] = min[l] || 0;
    return w => {
      for (let i = 0; i < 5; i++) {
        if (GS.g[i] && w[i] !== GS.g[i]) return false;
        if (GS.y[i].includes(w[i])) return false;
      }
      const n = {};
      for (const l of w) n[l] = (n[l] || 0) + 1;
      for (const l in min) if ((n[l] || 0) < min[l]) return false;
      for (const l in cap) if ((n[l] || 0) > cap[l]) return false;
      return true;
    };
  }
  // the guesses, as coloured tiles. Tapping a tile goes grey, yellow, green
  function gwDraw() {
    gwFixDraw();
    $('gwgrid').innerHTML = GS.r
      .map(
        (x, k) =>
          `<div class="gwrow">${[...x.w].map((l, i) => `<button class="t${x.c[i] === 2 ? ' g' : x.c[i] === 1 ? ' y' : ''}${GSOFT.some(z => z.k === k && z.i === i) ? ' dbt' : ''}" data-k="${k}" data-i="${i}" aria-label="${l}, ${['grey', 'yellow', 'green'][x.c[i]]}. Tap to change">${l}</button>`).join('')}<button class="x" data-del="${k}" aria-label="Remove ${x.w}">✕</button></div>`,
      )
      .join('');
  }
  // turns the coloured guesses into the green, yellow and grey letters the finder uses
  function gwFromRows() {
    const g = ['', '', '', '', ''],
      y = ['', '', '', '', ''],
      x = new Set(),
      known = new Set();
    for (const r of GS.r)
      [...r.w].forEach((l, i) => {
        if (r.c[i] === 2) {
          g[i] = l;
          known.add(l);
        } else if (r.c[i] === 1) {
          if (!y[i].includes(l)) y[i] += l;
          known.add(l);
        }
      });
    // grey: not in the word. If the same letter is green or yellow somewhere, grey just means "no more copies, and not here"
    for (const r of GS.r)
      [...r.w].forEach((l, i) => {
        if (r.c[i] === 0) {
          x.add(l);
          if (known.has(l) && g[i] !== l && !y[i].includes(l)) y[i] += l;
        }
      });
    GS.g = g;
    GS.y = y;
    GS.x = [...x].join('');
    // the guesses win: a letter they show is not in the word can't stay in "somewhere in the word" (left over from typing it in Fine-tune)
    if (GS.a) GS.a = [...GS.a].filter(l => !x.has(l) || known.has(l)).join('');
  }
  // letters the scan wasn't sure of: row, letter, and what else it could be
  let GSOFT = [];
  // letters that would turn a misread guess into a real word, everyday words first: YOVNG, letter 3 gives U
  function gwMakes(w, i) {
    if (!GALL || GALL.has(w)) return [];
    const E = new Set(GC5 || []),
      o = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
        .map(l => [l, w.slice(0, i) + l + w.slice(i + 1)])
        .filter(x => GALL.has(x[1]));
    return o
      .sort((a, b) => E.has(b[1]) - E.has(a[1]))
      .slice(0, 2)
      .map(x => x[0]);
  }
  function gwFixDraw() {
    const el = $('gwfix');
    GSOFT = GSOFT.filter(z => GS.r[z.k] && GS.r[z.k].w[z.i]);
    el.hidden = !GSOFT.length;
    // a letter to check comes before the answer, because a wrong letter gives a wrong answer. Once it's settled, the guesses go back to their place
    if (GSOFT.length) {
      if ($('gwscan').nextElementSibling !== $('gwgs')) $('gwscan').after($('gwgs'));
    } else if ($('gwgsat').previousElementSibling !== $('gwgs')) $('gwgsat').before($('gwgs'));
    if (!GSOFT.length) return;
    el.innerHTML =
      `<p class="dbtnote">${GSOFT.length > 1 ? `${GSOFT.length} letters were` : 'One letter was'} hard to read. ${GSOFT.length > 1 ? "They're" : "It's"} circled in red. Check ${GSOFT.length > 1 ? 'each one' : 'it'} against your game. Tap the right letter, or type it and tap Fix:</p>` +
      GSOFT.map((z, n) => {
        const w = GS.r[z.k].w,
          ch = w[z.i];
        return `<form class="one" data-n="${n}"><span>Guess ${z.k + 1}, ${esc(w)}, letter ${z.i + 1}:</span>${[
          ...gwMakes(w, z.i),
          ch,
          z.alt,
        ]
          .filter((x, i, a) => x && x !== '?' && a.indexOf(x) === i)
          .slice(0, 4)
          .map(x => `<button type="button" class="chip" data-gl="${esc(x)}">${esc(x)}</button>`)
          .join(
            '',
          )}<input maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="?" aria-label="Type the right letter"><button class="btn o" type="submit">Fix</button></form>`;
      }).join('');
  }
  function gwFixSet(n, v) {
    v = String(v || '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 1);
    const z = GSOFT[n];
    if (!v || !z) return;
    const r = GS.r[z.k];
    GSOFT.splice(n, 1);
    if (r.w[z.i] !== v) {
      r.w = r.w.slice(0, z.i) + v + r.w.slice(z.i + 1);
      if (GS.src === 'type' && typeof gwRowSync === 'function') gwRowSync();
    }
    // still not a word: leave it open, so another letter can be tried
    const bad = GALL && !GALL.has(r.w) && !GSOFT.some(q => q.k === z.k);
    if (bad) GSOFT.push({ k: z.k, i: z.i, alt: '?' });
    gwRows();
    const st = $('gwscan');
    if (bad) {
      st.classList.add('warn');
      st.textContent = `${r.w} isn't in the word list either. Check that letter again. If another one is wrong, tap ✕ and read the screenshot again.`;
    } else if (!GSOFT.length) {
      st.classList.remove('warn');
      st.textContent = `Thanks, that's fixed. Your guesses: ${GS.r.map(x => x.w).join(', ')}.`;
      (GQ && !$('gwqa').hidden ? $('gwqa') : $('gwpick')).scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }
  function gwRows() {
    gwFromRows();
    gwDraw();
    gwFill();
    gwRender();
  }
  function gwFill() {
    $('gwg')
      .querySelectorAll('input')
      .forEach((e, i) => {
        if (e !== document.activeElement || e.value !== GS.g[i]) e.value = GS.g[i];
      });
    $('gwy')
      .querySelectorAll('input')
      .forEach((e, i) => {
        if (gwClean(e.value) !== GS.y[i]) e.value = GS.y[i];
      });
    if (gwClean($('gwx').value) !== GS.x) $('gwx').value = GS.x;
    if (gwClean($('gwa').value) !== GS.a) $('gwa').value = GS.a;
    $('gwrare').checked = GS.rare;
    $('gwsort').value = GS.sort;
    $('gwtarget').value = GS.t || '';
    $('gwsc').open = gwOn();
    gwBon();
  }
  function gwBon() {
    $('gwrows').innerHTML = GROWN.map(
      (m, i) => `<button data-row="${i}" aria-pressed="${GS.row === i}">${i + 1}<small>${m}</small></button>`,
    ).join('');
    $('gwbs').innerHTML = GS.b
      .map(
        (v, i) =>
          `<button data-b="${i}" class="b${v}" aria-label="Spot ${i + 1}: ${v === 3 ? 'triple letter' : v === 2 ? 'double letter' : 'no bonus'}">${v === 3 ? 'TL' : v === 2 ? 'DL' : i + 1}</button>`,
      )
      .join('');
  }
  let gwLast = null; // the words that score the target on row 3, for the Quick card
  // the last guesses. R: every word that still fits, with how likely it is (a less common word, one by one, is about 18 times less likely than an everyday one: counted from 112 real answers). Picks the guess with the lowest
  // cost to the end, where later rows cost more (fewer stars) and running out costs the most (the streak). True if it wrote a suggestion
  const GWNEAR = 0.15;
  // how someone likes to play. safe: a word that can't be the answer is fine if it protects the streak. win: only words that could be the answer
  let GWSAFE = true;
  try {
    GWSAFE = localStorage.getItem('gw-style') !== 'win';
  } catch (e) {}
  const GWCOST = [0, 0, 0, 0, 1, 2, 4, 14],
    WLCOST = [0, 0, 0, 0, 1, 2, 3, 14]; // by the row it's solved on; the last is not solved. Wordle has no stars, so there only running out is worse
  let gwLow = false; // no likely word fits any more: then plurals and less common words are equally likely
  // Words With Friends' eye rules out two letters that aren't in the answer. Worth using when words tie: says so, with how often one eye settles a two-way tie
  function eyeTip(ws, last) {
    if (GS.wl || ws.length < 2 || ws.length > 6) return '';
    const used = new Set(GS.r.map(x => x.w).join('') + (GS.e || '')),
      AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    const only = (a, b) => [...new Set(b)].filter(l => !a.includes(l) && !used.has(l)); // letters that would rule out b if a is the answer
    let p = 0;
    for (const a of ws) {
      const N = AZ.filter(l => !used.has(l) && !a.includes(l)).length,
        k = Math.min(...ws.filter(b => b !== a).map(b => only(a, b).length));
      p += N > 1 ? 1 - ((N - k) * (N - k - 1)) / (N * (N - 1)) : 0;
    }
    p /= ws.length;
    if (!ws.some(a => ws.some(b => b !== a && only(a, b).length))) return '';
    const [x, y] = ws,
      q = only(y, x),
      z = only(x, y);
    return (
      `<br><b>Got an eye left?</b> This is a good time for it.` +
      (ws.length === 2
        ? `${q.length ? ` If it rules out ${q.join(' or ')}, play ${esc(y)}.` : ''}${z.length ? ` If it rules out ${z.join(' or ')}, play ${esc(x)}.` : ''}${p > 0 ? ` One eye settles it about 1 time in ${Math.max(2, Math.round(1 / p))}.` : ''}`
        : ` It may rule some of them out.`) +
      (last ? ` If you have none left, this is the one time coins might be worth it.` : '')
    );
  }
  function gwEnd(c, r, b3) {
    const wl = GS.wl,
      GC = wl && !GWSAFE ? WLCOST : GWCOST,
      base = wl ? (c.length ? c : r) : c.concat(r),
      row = GS.r.length + 1;
    if (
      base.length < 2 ||
      base.length > 60 ||
      row > 6 ||
      (wl && base.length < 3) ||
      (!r.length && base.length < 3)
    )
      return false;
    const cs = new Set(c),
      W = new Map(base.map(w => [w, cs.has(w) || wl ? (WLODD.has(w) ? 0.6 : 1) : gwLow ? 0.9 : 0.06])),
      R = base.slice().sort((a, b) => W.get(b) - W.get(a)),
      pool = !GWSAFE ? R : wl ? GC5 : [...GALL];
    const sum = a => {
      let q = 0;
      for (const w of a) q += W.get(w);
      return q;
    };
    const split = (g, A) => {
      const m = new Map();
      for (const a of A) {
        if (a === g) continue;
        const p = gwPat(g, a),
          e = m.get(p);
        if (e) e.push(a);
        else m.set(p, [a]);
      }
      return m;
    };
    // trying them one after another from this row, the likeliest first
    const line = (A, at) => {
      let q = 0;
      for (let i = 0; i < A.length; i++) q += W.get(A[i]) * GC[Math.min(7, at + i)];
      return q;
    };
    const one = (g, A, at) => {
      let q = W.has(g) && A.includes(g) ? W.get(g) * GC[at] : 0;
      for (const G of split(g, A).values()) q += line(G, at + 1);
      return q;
    };
    const best = (A, at) => {
      let k = line(A, at);
      if (A.length < 3 || at >= 6) return k;
      for (const g of pool) {
        const q = one(g, A, at);
        if (q < k) k = q;
      }
      return k;
    };
    let rank;
    if (row === 6) rank = [[R[0], 0]];
    else {
      rank = [];
      const own = new Set(R);
      for (const g of new Set([...R, ...pool]))
        rank.push([g, one(g, R, row) - (own.has(g) ? 1e-6 * (1 + W.get(g)) : 0)]);
      rank.sort((a, b) => a[1] - b[1]);
      if (row === 4 && rank[0][1] > 0) {
        rank = [...rank.slice(0, 12), ...rank.filter(x => own.has(x[0])).slice(0, 6)]
          .map(([g]) => {
            let q = own.has(g) ? W.get(g) * GC[row] : 0;
            for (const G of split(g, R).values()) q += G.length < 3 ? line(G, row + 1) : best(G, row + 1);
            return [g, q - (own.has(g) ? 1e-6 * (1 + W.get(g)) : 0)];
          })
          .sort((a, b) => a[1] - b[1]);
      }
    }
    // a word that could be the answer wins unless the other one is clearly safer
    const all = sum(R),
      mine = rank.find(x => W.has(x[0]));
    let g = rank[0][0];
    if (mine && mine[1] - rank[0][1] < (wl ? 0.05 : 0.12) * all) g = mine[0];
    const sp = split(g, R),
      most = Math.max(0, ...[...sp.values()].map(x => x.length)),
      rare = R.filter(w => !cs.has(w)),
      x = esc(g),
      own = W.has(g),
      names = R.slice(0, 8).map(esc),
      list =
        R.length > 8
          ? names.join(', ') + ` and ${R.length - 8} more`
          : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
    let t =
      row === 6
        ? `It's your last guess, so play a word that could be the answer. ${R.length} still fit: ${list}.`
        : own
          ? `${R.length} words still fit: ${list}. ${x} could be the answer. If it's wrong, its colours will ${most === 1 ? 'tell you which of the others it is' : 'narrow down the others'}.`
          : `${x} isn't the answer, but play it anyway. ${R.length} words still fit: ${list}. ${R.length > 7 - row ? "They're so alike that trying them one by one could use up your guesses." : "It's the quickest way to tell them apart."} The colours you get from ${x} will ${most === 1 ? 'tell you which one it is' : 'narrow them down'}.`;
    if (!GWSAFE && row < 6 && R.length > 7 - row)
      t += ` More words fit than you have guesses left, so if you have a streak to protect, switch to Play it safe here.`;
    if (!wl && c.length && rare.length && !b3 && gwOn() && GS.t > 0)
      t += `<br>Next time, also read a screenshot taken <i>before</i> your 3rd guess, while row 3 still shows its TL and DL squares: WordWise then knows which words score the target.`;
    if (row === 6) t += eyeTip(R.slice(0, 6), true);
    $('gwpick').hidden = false;
    $('gwpick').innerHTML = `<b>Try next: ${x}</b><br>` + t;
    return true;
  }
  function gwSolve() {
    if (!GC5) {
      $('gwhead').textContent = 'Loading words…';
      return;
    }
    if (no5 !== (GS.wl ? NO.wl : NO.g).join()) noApply();
    const my = ++gwJob,
      ok = gwRule();
    let c = GC5.filter(ok),
      r = GS.rare ? GR5.filter(ok) : [];
    // Guess the Word picks its answers much like Wordle: of 112 real ones, 3 were plain plurals or past tenses, though 1 in 3 everyday words is
    {
      const low = c.filter(wlLow);
      c = c.filter(w => !wlLow(w)).concat(GR5.filter(w => WLOK.has(w) && ok(w)));
      r = r.filter(w => !WLOK.has(w));
      gwLow = !c.length;
      if (c.length) r = low.concat(r);
      else c = low;
    }
    // row 4 or later: row 3's squares are under your tiles now, but the answer still scores the target on row 3 with one TL and one DL
    // somewhere in it, so a word that can't reach that sum with any TL and DL is very unlikely to be the answer
    let gwOut = 0;
    // remember row 3's squares while they're visible: on later rows they're under your tiles
    const key3 = GS.r.length >= 2 ? GS.r[0].w + GS.r[1].w : '';
    if (GS.row === 2 && key3 && GS.b.some(x => x)) GS.b3 = { k: key3, b: GS.b.slice() };
    const b3 = GS.b3 && GS.b3.k === key3 ? GS.b3.b : null;
    if (gwOn() && GS.t > 0 && GS.t % 3 === 0 && GS.row >= 3 && GS.row < 6) {
      const t3 = GS.t / 3,
        sum3 = w => {
          let q = 0;
          for (let i = 0; i < 5; i++) q += VAL[w[i]] * (b3[i] || 1);
          return q;
        },
        fits = b3
          ? w => sum3(w) === t3
          : w => {
              for (let a = 0; a < 5; a++)
                for (let b = 0; b < 5; b++)
                  if (a !== b) {
                    let q = 0;
                    for (let i = 0; i < 5; i++) q += VAL[w[i]] * (i === a ? 3 : i === b ? 2 : 1);
                    if (q === t3) return true;
                  }
              return false;
            };
      const c2 = c.filter(fits),
        r2 = [...new Set([...r, ...GR5.filter(ok)])].filter(fits);
      if (c2.length || r2.length) {
        gwOut = c.length + r.length - c2.length - (GS.rare ? r2.length : 0);
        c = c2;
        r = c2.length ? r.filter(fits) : r2;
      }
    } // if only a rare word scores it, that's the one
    // letter-frequency score: words using common letters of the remaining answers tell you the most
    const cand = c.length ? c : r,
      f = new Float64Array(26);
    for (const w of cand) for (const l of new Set(w)) f[l.charCodeAt(0) - 65]++;
    const sc = w => {
      let s = 0;
      for (const l of new Set(w)) s += f[l.charCodeAt(0) - 65];
      return s;
    };
    let all = c.map(w => [w, 0]).concat(r.map(w => [w, 1]));
    const on = gwOn(),
      T = GS.t,
      r3 = on && T > 0 && GS.row === 2; // the 3-star target is what the answer scores on row 3, so the ★ only means something there
    if (GS.sort === 'az') all.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    else if (GS.sort === 'pts')
      all.sort((a, b) => a[1] - b[1] || gwPts(b[0]) - gwPts(a[0]) || (a[0] < b[0] ? -1 : 1));
    else
      all = all
        .map(x => [x[0], x[1], sc(x[0])])
        .sort((a, b) => a[1] - b[1] || b[2] - a[2] || (a[0] < b[0] ? -1 : 1));
    const n = all.length,
      blank = gwEmpty();
    if (r3) all.sort((a, b) => (gwPts(b[0]) === T) - (gwPts(a[0]) === T));
    const nc = all.filter(x => !x[1]).length,
      hits = r3 ? all.filter(x => gwPts(x[0]) === T) : [],
      ch = hits.filter(x => !x[1]);
    gwLast = { r3, T, ch: ch.map(x => x[0]), rare: hits.filter(x => x[1]).map(x => x[0]) };
    $('gwhead').textContent = blank
      ? `${n.toLocaleString()} five-letter words`
      : n === 0
        ? 'No words fit'
        : n === 1
          ? 'Found 1 word'
          : `Found ${n.toLocaleString()} words`;
    $('gwsum').textContent = blank
      ? 'Add your guesses above to narrow them down.'
      : n === 0
        ? GS.rare
          ? 'Check the letters. One may be in the wrong box.'
          : 'Check the letters, or tick Include rare words.'
        : n === 1
          ? 'That should be your answer.'
          : hits.length === 1
            ? `${hits[0][0]} scores exactly ${T} on row ${GS.row + 1}, so it's most likely the answer.`
            : hits.length > 1
              ? `${hits.length} words score exactly ${T} on row ${GS.row + 1}: ${hits
                  .slice(0, 5)
                  .map(x => x[0])
                  .join(', ')}.`
              : r3 && n
                ? `No word scores exactly ${T} on row 3. Check the row and its bonus squares.`
                : on && T > 0 && n && GS.row < 2
                  ? `The ${T}-point target is what the answer scores on row 3. Row 3's squares show once you get there, so check again then.`
                  : on && T > 0 && n
                    ? `The ${T}-point target is what the answer scores on row 3, so the ★ only works on row 3.`
                    : GS.rare && nc < n
                      ? `${nc.toLocaleString()} are common words and likely answers, shown in bold first.`
                      : '';
    if (gwOut && !blank)
      $('gwsum').textContent += b3
        ? ` The ${GS.t}-point target rules out ${gwOut} more: they don't score it on row 3 with the squares row 3 had.`
        : ` The ${GS.t}-point target rules out ${gwOut} more: they can't score it on row 3 with any TL and DL.`;
    const lim = gwAll ? n : 60;
    const ys = new Set(GS.y.join('') + GS.a);
    $('gwlist').innerHTML = all
      .slice(0, lim)
      .map(([w, q]) => {
        const p = on ? gwPts(w) : 0,
          h = r3 && p === T;
        return `<span class="gww${q ? ' rare' : ''}${h ? ' hit' : ''}"><span>${[...w].map((l, i) => (GS.g[i] === l ? `<em>${l}</em>` : ys.has(l) ? `<u>${l}</u>` : l)).join('')}</span>${on ? `<small>${p} pts${h ? ' ★' : ''}</small>` : ''}</span>`;
      })
      .join('');
    // letter chart for the words that fit
    $('gwfwrap').hidden = blank || cand.length < 3;
    if (!$('gwfwrap').hidden) {
      const known = new Set(GS.g.join('') + GS.y.join('') + GS.a),
        fr = [...f]
          .map((v, i) => [String.fromCharCode(65 + i), v])
          .filter(x => x[1] > 0)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10);
      $('gwfreq').innerHTML = fr
        .map(([l, v]) => {
          const p = Math.round((100 * v) / cand.length);
          return `<div class="gwfr${known.has(l) ? ' k' : ''}" role="img" aria-label="${l}: in ${p}% of words"><span>${l}</span><i style="width:${Math.max(2, p)}%"></i><small>${p}%</small></div>`;
        })
        .join('');
    }
    $('gwmore').hidden = n <= lim;
    $('gwmore').textContent = `Show all ${n.toLocaleString()}`;
    $('gwpick').hidden = true;
    // from the 4th guess on, plan to the end: CASTS, FASTS, MASTS and BASTS tried one by one can use up every guess, when one word would tell them apart
    if (!blank && GS.r.length >= 3 && gwEnd(c, r, b3)) return;
    // one or two words left: just say which to play
    // on row 3 the word that scores the target comes before every other rule: it's the only way to 3 stars, however few words are left
    const star = r3 && hits.length > 0 && n > 1;
    if (cand.length && cand.length <= 2 && !blank && !star) {
      const [x, y] = cand
        .slice()
        .sort((p, q) => (GS.row === 2 && T > 0 ? (gwPts(q) === T) - (gwPts(p) === T) : 0));
      $('gwpick').hidden = false;
      $('gwpick').innerHTML = y
        ? `<b>Try next: ${esc(x)}</b><br>${GS.wl && c.length && r.length ? '2 likely words are left' : 'Only 2 words are left'}. If it isn't ${esc(x)}, it's ${esc(y)}.`
        : `<b>Play ${esc(x)}</b><br>It's the only ${r.length && c.length ? 'everyday ' : ''}word that fits.`;
      if (GS.wl && c.length && r.length) {
        const o = r.filter(w => !cand.includes(w)).slice(0, 3);
        if (o.length)
          $('gwpick').innerHTML +=
            `<br>${o.length > 1 ? 'Less likely, but they also fit' : 'Less likely, but it also fits'}: ${o.map(esc).join(', ')}.`;
      }
      // after row 3 without row 3's squares, a less common word may be the answer: say so
      if (c.length && r.length && !b3 && gwOn() && GS.t > 0 && GS.row >= 3) {
        const o = r.filter(w => !cand.includes(w)).slice(0, 3);
        if (o.length)
          $('gwpick').innerHTML +=
            `<br>If it isn't, it could be a less common word: ${o.map(esc).join(', ')}. Next time, also read a screenshot taken <i>before</i> your 3rd guess, while row 3 still shows its TL and DL squares: WordWise then knows which one scores the target.`;
      }
    }
    // less common words that also score the target on row 3: name them, as the answer is sometimes one (TRANK)
    function rareHits(ch) {
      const o = hits
        .filter(x => x[1] && !ch.some(y => y[0] === x[0]))
        .slice(0, 3)
        .map(x => esc(x[0]));
      return o.length
        ? `<br>If it isn't${ch.length === 2 ? ' either of those' : ch.length > 1 ? ' any of those' : ''}, a less common word also scores it: ${o.join(', ')}.`
        : '';
    }
    // last guess: only a word that could be the answer is worth playing
    if (GS.r.length === 5 && cand.length > 2 && !blank) {
      const x = (c.length ? c : cand)[0];
      $('gwpick').hidden = false;
      $('gwpick').innerHTML =
        `<b>Try next: ${esc(x)}</b><br>It's your last guess, so play a word that could be the answer. ${cand.length} still fit: ${cand.slice(0, 6).map(esc).join(', ')}.`;
      return;
    }
    // a few left (3 to 6): count the guesses each choice still needs. A word that could be the answer wins every tie, so a word that can't be it
    // (ABATE when REACH and REACT were left) only comes up when it really saves guesses, and then it says so
    if (cand.length > 2 && cand.length <= 6 && !star && !(on && T > 0 && GS.row === 1)) {
      const left = 6 - GS.r.length,
        b4 = new Int32Array(243);
      let best = null,
        bk = 1e9;
      const key = (g, own) => {
        b4.fill(0);
        for (const a of cand) if (a !== g) b4[gwPat(g, a)]++;
        let k = 0,
          most = 0;
        for (let i = 0; i < 243; i++) {
          const z = b4[i];
          if (z) {
            k += (z * (z + 1)) / 2 + (left === 2 ? 100 * (z - 1) : 0);
            if (z > most) most = z;
          }
        }
        return [k - (own ? 0.5 : 0) + (WLODD.has(g) ? 0.25 : 0), most];
      };
      for (const g of cand) {
        const [k, m] = key(g, true);
        if (k < bk) {
          bk = k;
          best = { g, own: true, m };
        }
      }
      if (GWSAFE)
        for (const g of GS.wl ? GC5 : GALL) {
          const [k, m] = key(g, cand.includes(g));
          if (k < bk) {
            bk = k;
            best = { g, own: false, m };
          }
        }
      const lst = a => a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1],
        x = esc(best.g);
      $('gwpick').hidden = false;
      $('gwpick').innerHTML =
        `<b>Try next: ${x}</b><br>` +
        (best.own
          ? `${cand.length} words are left: ${esc(lst(cand))}. ${x} is the best one to try first. If it's wrong, its colours will ${best.m === 1 ? 'tell you which of the others it is' : 'narrow down the others'}.`
          : `${x} isn't the answer, but it helps you find it. ${cand.length} words are left: ${esc(lst(cand))}. The colours you get from ${x} will ${best.m === 1 ? 'tell you which one it is' : 'narrow them down'}.`);
      return;
    }
    if (cand.length <= 2 && !star) return;
    // on row 3, one everyday word that scores the target is the answer: that's the one to play
    // several everyday words score the target: only the answer earns 3 stars on row 3, so play one of them, not a word that just narrows things down.
    // The one to play first is the one whose colours, if it's wrong, best tell the others apart
    if (ch.length > 1) {
      const ws = ch.map(x => x[0]),
        b2 = new Int32Array(243),
        ex = g => {
          b2.fill(0);
          for (const a of cand) b2[gwPat(g, a)]++;
          let q = 0;
          for (let i = 0; i < 243; i++) q += b2[i] * b2[i];
          return q;
        };
      ws.sort((x, y) => ex(x) - ex(y));
      const lst = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]),
        rest = ws.slice(1);
      // two words that fit and score the same can't be told apart (PLANK and FLANK): say it's a toss-up, not that one is the better pick
      if (ws.length === 2) {
        $('gwpick').hidden = false;
        $('gwpick').innerHTML =
          `<b>Try next: ${esc(ws[0])}</b><br>It's a toss-up between ${esc(lst(ws))}. Both fit your colours and score exactly ${T} on row 3, so nothing so far tells them apart. If one feels more likely to you, play that one. If it's wrong, play the other.` +
          eyeTip(ws) +
          rareHits(ch);
        return;
      }
      $('gwpick').hidden = false;
      $('gwpick').innerHTML =
        `<b>Try next: ${esc(ws[0])}</b><br>On row 3 only the answer earns 3 stars, so play a word that could be it. ${ws.length} everyday words score exactly the ${T}-point target here: ${esc(lst(ws))}. ${ex(ws[0]) < ex(ws[1]) ? `${esc(ws[0])} is the best one to try first, because if it's wrong, its colours tell the others apart best.` : `Any of them could be it.`} If it's wrong, play the one of ${esc(lst(rest))} that still fits.` +
        eyeTip(ws) +
        rareHits(ch);
      return;
    }
    // no everyday word scores the target, but a less common one does: that's almost certainly the answer
    if (r3 && !ch.length && hits.length) {
      const ws = hits.map(x => x[0]);
      $('gwpick').hidden = false;
      $('gwpick').innerHTML =
        `<b>Try next: ${esc(ws[0])}</b><br>No everyday word scores the ${T}-point target on row 3, but ${ws.length > 1 ? `these less common ones do: ${ws.slice(0, 4).map(esc).join(', ')}. ${esc(ws[0])} is the first to try.` : `this less common one does, so it's most likely the answer.`}`;
      return;
    }
    if (ch.length === 1) {
      $('gwpick').hidden = false;
      $('gwpick').innerHTML =
        `<b>Try next: ${esc(ch[0][0])}</b><br>It scores exactly the ${T}-point target on row 3, and it's the only everyday word that does, so it's most likely the answer.` +
        rareHits(ch);
      return;
    }
    // first guess: one of the starting words that do about equally well, a different one each day on each phone, so not everyone opens with the same word.
    // Each gets the answer by row 3 in 78 to 81 of 100 puzzles (all 4,481 everyday words played out, with Score check on row 3)
    if (blank) {
      const id = gwSeed();
      const day = new Date().toISOString().slice(0, 10);
      let h = 0;
      for (const ch of id + day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const ST = GS.wl ? WLSTARTS : GWSTARTS,
        k = h % ST.length,
        others = [1, 2, 3, 4].map(j => ST[(k + j * 5) % ST.length]);
      $('gwpick').hidden = false;
      $('gwpick').innerHTML =
        `<b>A good first guess: ${ST[k]}</b><br>Play it in your game, then tap the button to add it here. Other strong first words: if you'd rather start with one of these, play it and tap it.<div class="gwsug">${others.map(w => `<button type="button" class="gwplay2" data-w="${w}">${w}</button>`).join('')}</div>`;
      return;
    }
    setTimeout(() => {
      if (my !== gwJob) return;
      // row 2 with the 3-star target known: the answer's letters must add up to target/3 on row 3, counting its TL and DL (one of each,
      // in squares not shown yet). Pick the word after which, most often, only one word fits that on row 3, so row 3 can be the answer.
      if (on && T > 0 && T % 3 === 0 && GS.row === 1 && cand.length > 2) {
        const t3 = T / 3,
          lays = [];
        for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (a !== b) lays.push([a, b]);
        const sum = (w, [a, b]) => {
          let q = 0;
          for (let i = 0; i < 5; i++) q += VAL[w[i]] * (i === a ? 3 : i === b ? 2 : 1);
          return q;
        };
        const H = lays.map(L => cand.filter(w => sum(w, L) === t3)),
          tot = H.reduce((q, h) => q + h.length, 0);
        if (tot) {
          const seen = new Set(),
            rank = [];
          for (const g of GALL) {
            let ok = 0;
            for (const h of H) {
              if (!h.length) continue;
              seen.clear();
              for (const w of h) seen.add(gwPat(g, w));
              ok += seen.size;
            }
            rank.push([g, ok]);
          }
          if (!GWSAFE) {
            const cs = new Set(cand);
            rank.splice(0, rank.length, ...rank.filter(x => cs.has(x[0])));
          }
          rank.sort((x, y) => y[1] - x[1]);
          const best = rank[0][1],
            tied = rank
              .filter(x => x[1] >= best - 0.5)
              .slice(0, 60)
              .map(x => x[0]),
            cset = new Set(cand),
            b3 = new Int32Array(243);
          const spread = g => {
            b3.fill(0);
            for (const w of cand) b3[gwPat(g, w)]++;
            let q = 0;
            for (let i = 0; i < 243; i++) q += b3[i] * b3[i];
            return q - (cset.has(g) ? 0.5 : 0);
          };
          tied.sort((x, y) => spread(x) - spread(y));
          const pick = tied[0],
            others = [...tied.slice(1), ...rank.slice(0, 8).map(x => x[0])]
              .filter((w, i, a) => w !== pick && a.indexOf(w) === i)
              .slice(0, 4),
            pc = Math.round((10 * best) / tot),
            odds = pc >= 8 ? 'usually' : 'often';
          $('gwpick').hidden = false;
          $('gwpick').innerHTML =
            `<b>Try next: ${esc(pick)}</b><br>${GWSAFE ? 'It gives the best chance of 3 stars.' : 'It could be the answer, and of the words that could, it gives the best chance of 3 stars.'} The ${T}-point target means the answer's letters add up to ${t3} on row 3, counting its TL and DL. After ${esc(pick)}, ${odds} only one everyday word fits that on row 3. If two fit, it's a toss-up between them. Other good picks:<div class="gwsug">${others.map(w => `<span>${esc(w)}</span>`).join('')}</div>`;
          return;
        }
      }
      const sample = cand.length > 300 ? cand.filter((_, i) => i % Math.ceil(cand.length / 300) === 0) : cand;
      const pool = !GWSAFE
        ? cand
        : cand.length <= 250
          ? GS.wl
            ? GC5
            : [...GALL]
          : GC5.map(w => [w, sc(w)])
              .sort((a, b) => b[1] - a[1])
              .slice(0, 400)
              .map(x => x[0]);
      const cset = new Set(cand),
        buck = new Int32Array(243);
      let top = [];
      for (const g of pool) {
        buck.fill(0);
        for (const a of sample) buck[gwPat(g, a)]++;
        let e = 0;
        for (let i = 0; i < 243; i++)
          if (buck[i]) {
            const p = buck[i] / sample.length;
            e -= p * Math.log2(p);
          }
        if (cset.has(g)) e += 1 / cand.length;
        top.push([g, e]);
      }
      top.sort((a, b) => b[1] - a[1]);
      // play a word that could be the answer when it narrows things down nearly as well (within GWNEAR bits) as the best word that can't be
      if (!cset.has(top[0][0])) {
        const own = top.find(x => cset.has(x[0]) && !WLODD.has(x[0]));
        if (own && top[0][1] - own[1] < GWNEAR) top = [own, ...top.filter(x => x !== own)];
      }
      // some people would rather always play a word that could win: when the best one can't, show the best that can
      const mayb = cset.has(top[0][0]) ? [] : top.filter(x => cset.has(x[0]) && !WLODD.has(x[0])).slice(0, 4);
      top = top.slice(0, 5);
      const exp = w => {
        buck.fill(0);
        for (const a of sample) buck[gwPat(w, a)]++;
        let s = 0;
        for (let i = 0; i < 243; i++) s += buck[i] * buck[i];
        return Math.max(1, Math.round(((s / sample.length) * cand.length) / sample.length));
      };
      const e0 = exp(top[0][0]);
      $('gwpick').hidden = false;
      $('gwpick').innerHTML = blank
        ? `<b>A good first guess: ${esc(top[0][0])}</b><br>It uses the letters most common in 5-letter words, so whatever colours come back, they rule out a lot. Other good starts:<div class="gwsug">${top
            .slice(1)
            .map(x => `<span>${esc(x[0])}</span>`)
            .join('')}</div>`
        : `<b>Try next: ${esc(top[0][0])}</b><br>Of the ${cand.length.toLocaleString()} ${c.length ? 'likely answers' : 'words'} that still fit, ${GWSAFE ? 'it rules out the most' : "it's the one that narrows things down best"}: after it, about ${e0} word${e0 > 1 ? 's are' : ' is'} left on average.${cand.includes(top[0][0]) ? ' It could also be the answer.' : ` It isn't one of them: it's just the fastest way to narrow them down.`} ${mayb.length ? 'Want one that could be the answer? Try:' : 'Other good picks:'}<div class="gwsug">${(mayb.length ? mayb : top.slice(1)).map(x => `<span>${esc(x[0])}</span>`).join('')}</div>`;
    }, 30);
  }
  $('gweyein').oninput = e => {
    GS.e = [...new Set(gwClean(e.target.value))].join('');
    gwRender();
  };
  const gwRender = () => {
    if (!GS.r.length) GS.e = '';
    gwAll = false;
    gwGameDraw();
    gwSolve();
    gwSave();
    gwAskDraw();
    gwStyDraw();
    gwQDraw();
  };
  // typed guesses: the row you're on follows how many you've typed, and a new row starts with no bonus squares
  function gwRowSync() {
    const nr = Math.min(5, GS.r.length);
    if (nr !== GS.row) {
      GS.row = nr;
      GS.b = [0, 0, 0, 0, 0];
    }
  }
  // the yellow boxes: ask for the target, then (when typing) row 3's squares. A screenshot reads the squares itself
  let gwAskScan = false;
  // which game: sets the wording, and for Wordle which words come first. A screenshot sets it by itself
  let gwKeep = null; // the target and squares, in case Wordle was tapped by mistake
  function gwGameDraw() {
    $('gw').classList.toggle('wl', !!GS.wl);
    $('gg1').setAttribute('aria-selected', !GS.wl);
    $('gg2').setAttribute('aria-selected', !!GS.wl);
  }
  function setGame(wl) {
    if (!!GS.wl === wl) return;
    const key = GS.r.map(x => x.w).join();
    GS.wl = wl;
    if (wl) {
      gwKeep = { key, t: GS.t, b: GS.b, row: GS.row, sc: GS.sc };
      GS.t = 0;
      GS.b = [0, 0, 0, 0, 0];
      GS.row = 0;
      GS.sc = false;
    } else if (gwKeep && gwKeep.key === key)
      Object.assign(GS, { t: gwKeep.t, b: gwKeep.b, row: gwKeep.row, sc: gwKeep.sc });
    else if (GS.r.length) {
      GS.src = 'type';
      gwRowSync();
    } // so it asks for the 3-star target
    $('gwscan').textContent = '';
    gwFill();
    gwRender();
  }
  gwGameDraw();
  $('gg1').onclick = () => setGame(false);
  $('gg2').onclick = () => setGame(true);
  // the switch between the two ways to play, just under the suggested word
  function gwStyDraw() {
    const n = GS.r.length,
      box = $('gwsty'),
      at = GQ ? $('gwqa') : $('gwpick');
    box.hidden = !n || n > 5 || GS.r[n - 1].c.every(x => x === 2);
    if (at.nextElementSibling !== box) at.after(box);
    const eb = $('gweye'),
      ei = $('gweyein');
    if (box.nextElementSibling !== eb && document.activeElement !== ei) box.after(eb);
    eb.hidden = box.hidden;
    if (document.activeElement !== ei) ei.value = [...(GS.e || '')].join(' ');
    $('gs1').setAttribute('aria-selected', GWSAFE);
    $('gs2').setAttribute('aria-selected', !GWSAFE);
    $('gwstyh').textContent = GWSAFE
      ? "Sometimes gives you a word that can't be the answer, to narrow things down. Best if you have a streak to protect."
      : "Only gives you words that could be the answer. Every guess can win, but you're a bit more likely to run out of guesses.";
  }
  const setSty = v => {
    GWSAFE = v;
    try {
      localStorage.setItem('gw-style', v ? 'safe' : 'win');
    } catch (e) {}
    gwRender();
  };
  $('gs1').onclick = () => setSty(true);
  $('gs2').onclick = () => setSty(false);
  function gwAskDraw() {
    const n = GS.r.length,
      solved = n > 0 && GS.r[n - 1].c.every(x => x === 2),
      typed = GS.src === 'type',
      live = !GS.wl && !solved && n < 6;
    const box = $('gwask'),
      inp = $('gwaskin');
    // typing: show the boxes just under your guesses, where you're looking; a screenshot: just under its message
    const at = typed ? $('gwpick') : $('gwscan').nextElementSibling;
    if (box.nextElementSibling !== $('gwb3') || $('gwb3').nextElementSibling !== at) {
      if (document.activeElement !== inp) {
        at.before(box);
        at.before($('gwb3'));
      }
    }
    const showT = live && !GS.t && (typed ? n >= 1 : gwAskScan);
    if (showT && box.hidden) {
      inp.value = '';
      $('gwaskmsg').textContent = '';
    }
    if (showT || document.activeElement !== inp) box.hidden = !showT && !(document.activeElement === inp);
    $('gwskip').hidden = !typed;
    $('gwaskwhy').textContent = typed
      ? "If you're playing Words With Friends, type it here: it's how WordWise knows which word scores 3 stars."
      : "I couldn't read it, and without it I can't tell which word scores 3 stars.";
    const showB = typed && live && GS.t > 0 && GS.row === 2;
    $('gwb3').hidden = !showB;
    if (showB) {
      $('gwb3b').innerHTML = GS.b
        .map(
          (v, i) =>
            `<button type="button" data-b3="${i}" class="b${v}" aria-label="Row 3, square ${i + 1}: ${v === 3 ? 'triple letter' : v === 2 ? 'double letter' : 'no bonus'}">${v === 3 ? 'TL' : v === 2 ? 'DL' : i + 1}</button>`,
        )
        .join('');
      $('gwb3msg').textContent = GS.b.some(Boolean) ? `Got it. Try next below now uses row 3's squares.` : '';
    }
  }
  $('gwg')
    .querySelectorAll('input')
    .forEach((e, i, a) => {
      e.oninput = () => {
        const v = gwClean(e.value).slice(-1);
        e.value = v;
        GS.g[i] = v;
        if (v && a[i + 1]) a[i + 1].focus();
        gwRender();
      };
      e.onkeydown = k => {
        if (k.key === 'Backspace' && !e.value && a[i - 1]) {
          a[i - 1].focus();
          a[i - 1].value = '';
          GS.g[i - 1] = '';
          gwRender();
          k.preventDefault();
        } else if (k.key === 'ArrowLeft' && a[i - 1]) a[i - 1].focus();
        else if (k.key === 'ArrowRight' && a[i + 1]) a[i + 1].focus();
      };
    });
  $('gwy')
    .querySelectorAll('input')
    .forEach((e, i) => {
      e.oninput = () => {
        const v = [...new Set(gwClean(e.value))].join('');
        e.value = v;
        GS.y[i] = v;
        gwRender();
      };
    });
  $('gwa').oninput = e => {
    const v = [...new Set(gwClean(e.target.value))].join('');
    e.target.value = v;
    GS.a = v;
    gwRender();
  };
  $('gwx').oninput = e => {
    const v = [...new Set(gwClean(e.target.value))].join('');
    e.target.value = v;
    GS.x = v;
    gwRender();
  };
  $('gwclear').onclick = () => {
    $('gwscan').textContent = '';
    $('gwask').hidden = true;
    $('gwb3').hidden = true;
    GS.src = '';
    gwAskScan = false;
    $('gwscan').classList.remove('warn');
    GS.r = [];
    GS.e = '';
    GS.g = ['', '', '', '', ''];
    GS.y = ['', '', '', '', ''];
    GS.x = '';
    GS.a = '';
    GS.row = 0;
    GS.b = [0, 0, 0, 0, 0];
    GS.t = 0;
    gwDraw();
    gwFill();
    gwRender();
    $('gwinmsg').textContent = '';
    $('gwin').focus();
  };
  // a new guess starts with the colours earlier guesses already prove: green where that letter is green, grey for letters not in the word.
  // Letters known to be somewhere else start yellow. You only tap what's new
  function gwGuessColours(w) {
    gwFromRows();
    const c = [0, 0, 0, 0, 0],
      most = {};
    // how many copies each letter is known to have: the most it showed green or yellow in one guess
    for (const r of GS.r) {
      const k = {};
      [...r.w].forEach((l, i) => {
        if (r.c[i]) k[l] = (k[l] || 0) + 1;
      });
      for (const l in k) most[l] = Math.max(most[l] || 0, k[l]);
    }
    for (let i = 0; i < 5; i++)
      if (GS.g[i] === w[i]) {
        c[i] = 2;
        most[w[i]]--;
      }
    for (let i = 0; i < 5; i++)
      if (!c[i] && most[w[i]] > 0 && !GS.y[i].includes(w[i])) {
        c[i] = 1;
        most[w[i]]--;
      }
    return c;
  }
  const gwAdd = () => {
    const w = gwClean($('gwin').value);
    if (w.length !== 5) {
      $('gwinmsg').textContent = 'Type a 5-letter word.';
      return;
    }
    if (GS.r.length >= 6) {
      $('gwinmsg').textContent = "That's 6 guesses already. Remove one to add another.";
      return;
    }
    GS.r.push({ w, c: gwGuessColours(w) });
    GS.src = 'type';
    gwRowSync();
    $('gwin').value = '';
    $('gwinmsg').textContent =
      GS.r.length === 1
        ? 'Now tap each letter to match its colour in your game.'
        : "Colours from your earlier guesses are filled in. Tap any letter that's different in your game.";
    gwRows();
  };
  $('gwadd').onclick = gwAdd;
  // Scan a screenshot / Type it in, like Letter dice and Word search. The guesses, Try next and score check show in both
  let GMODE = 'scan';
  try {
    GMODE = localStorage.getItem('gw-mode') || 'scan';
  } catch (e) {}
  // the typing box goes under Try next: playing the suggested word is the way to 3 stars, typing your own is the fallback
  $('gwpick').after($('gwtype'));
  $('gwtype').style.marginTop = '14px';
  function setGMode(m) {
    GMODE = m;
    try {
      localStorage.setItem('gw-mode', m);
    } catch (e) {}
    $('gm1').setAttribute('aria-selected', m === 'scan');
    $('gm2').setAttribute('aria-selected', m === 'type');
    $('gwdrop').hidden = m === 'type';
    $('gwscan').hidden = m === 'type';
    $('gwtype').hidden = m !== 'type';
  }
  $('gm1').onclick = () => setGMode('scan');
  $('gm2').onclick = () => {
    setGMode('type');
    $('gwin').focus();
  };
  setGMode(GMODE);
  // Quick: play your own first two words, read one screenshot before the 3rd guess, get the word. Step by step is the full version. Same guesses in both, so you can switch and compare
  let GQ = true;
  function setGQ(q) {
    GQ = q;
    try {
      localStorage.setItem('gw-quick', q ? '1' : '0');
    } catch (e) {}
    $('gw').classList.toggle('quick', q);
    $('gq1').setAttribute('aria-selected', q);
    $('gq2').setAttribute('aria-selected', !q);
    if (q) {
      $('gwdrop').hidden = false;
      $('gwscan').hidden = false;
    } else setGMode(GMODE);
    gwStyDraw();
    gwQDraw();
  }
  // the Quick card: the word in big letters and a short reason, from what Try next worked out
  function gwQDraw() {
    const el = $('gwqa'),
      p = $('gwpick'),
      n = GS.r.length;
    if (!el) return;
    $('gw').classList.toggle('none', !n);
    const w = p.hidden ? '' : ((p.querySelector('b') || {}).textContent || '').match(/([A-Z]{5})$/),
      x = w && w[1];
    if (!n || n > 5 || !x || GS.r[n - 1].c.every(c => c === 2)) {
      el.hidden = true;
      return;
    }
    const L = gwLast || { ch: [], rare: [] },
      hit = L.r3 && (L.ch.includes(x) || L.rare.includes(x)),
      and = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
    let t = '';
    if (hit) {
      const o = L.ch.filter(y => y !== x),
        r = L.rare.filter(y => y !== x).slice(0, 3);
      t = L.rare.includes(x)
        ? `No everyday word scores exactly ${L.T} on row 3, but this less common one does.`
        : !o.length
          ? `It's the only everyday word that scores exactly ${L.T} on row 3, so it's most likely the answer.`
          : o.length === 1
            ? `It's a toss-up between ${x} and ${o[0]}: both score exactly ${L.T} on row 3 and nothing so far tells them apart. Play the one that feels more likely, then the other if it's wrong.`
            : `${o.length + 1} everyday words score exactly ${L.T} on row 3, so the answer should be one of them. If it isn't ${x}, it's one of ${and(o)}.`;
      if (r.length)
        t += ` ${r.length > 1 ? 'Less common words that' : 'A less common word that'} also score${r.length > 1 ? '' : 's'} it: ${r.join(', ')}.`;
      t = `<p>${esc(t)}</p>`;
      const e = eyeTip(L.ch.includes(x) ? L.ch : L.rare);
      if (e) t += `<p>${e.replace('<br>', '')}</p>`;
    } else {
      const c = p.cloneNode(true);
      c.querySelectorAll('button,.gwsug').forEach(e => e.remove());
      const b = c.querySelector('b');
      if (b) b.remove();
      t = `<p>${c.innerHTML
        .replace(/^(\s*<br>)+/, '')
        .replace(/ Other good picks:\s*$/, '')
        .replace(/ Want one that could be the answer\? Try:\s*$/, () => {
          const o = [...p.querySelectorAll('.gwsug span')].map(e => e.textContent);
          return o.length
            ? ` Want one that could be the answer? Try ${o.length > 1 ? o.slice(0, -1).join(', ') + ' or ' + o[o.length - 1] : o[0]}.`
            : '';
        })}</p>`;
      if (n < 2 && !GS.wl)
        t += `<p>Next time, play your 2nd word first: a screenshot just before your 3rd guess tells WordWise the most.</p>`;
    }
    el.innerHTML = `<small>Play this ${n === 2 ? '3rd' : n === 1 ? '2nd' : n + 1 + 'th'}</small><b>${esc(x)}</b>${t}${n < 5 ? `<p>Not it? Read one more screenshot after your guess.</p>` : ''}${noBtn(x)}`;
    el.hidden = false;
  }
  new MutationObserver(() => {
    const p = $('gwpick'),
      b = p.querySelector('b'),
      w =
        !p.hidden &&
        !p.querySelector('.nob') &&
        b &&
        /^(Try next|Play this).*?([A-Z]{5})$/.exec(b.textContent);
    if (w) {
      p.insertAdjacentHTML('beforeend', '<div>' + noBtn(w[2]) + '</div>');
      return;
    }
    gwStyDraw();
    gwQDraw();
  }).observe($('gwpick'), { childList: true, attributes: true, attributeFilter: ['hidden'] });
  $('gq1').onclick = () => setGQ(true);
  $('gq2').onclick = $('gwtostep').onclick = () => setGQ(false);
  // the caution opens until it's been read; after Got it, it stays as one line that can be opened again
  $('gwgot').onclick = () => {
    $('gwcau').open = false;
    try {
      localStorage.setItem('gw-caution', '1');
    } catch (e) {}
  };
  try {
    if (localStorage.getItem('gw-caution')) $('gwcau').open = false;
  } catch (e) {}
  {
    let q = '1';
    try {
      q = localStorage.getItem('gw-quick') || '1';
    } catch (e) {}
    setGQ(q !== '0');
  }
  // under Try next: one tap adds the suggested word as your next guess, so there's nothing to type
  new MutationObserver(() => {
    const p = $('gwpick');
    if (p.hidden || p.querySelector('.gwplayed')) return;
    const m = (p.querySelector('b') || {}).textContent || '',
      w = (m.match(/^(?:Try next: |Play |A good first guess: )([A-Z]{5})$/) || [])[1];
    if (!w || GS.r.length >= 6 || GS.r.some(x => x.w === w)) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn gwplayed';
    b.dataset.w = w;
    b.textContent = `I played ${w}`;
    p.append(b);
  }).observe($('gwpick'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  $('gwpick').addEventListener('click', e => {
    const b = e.target.closest('.gwplayed,.gwplay2,.gwsug span');
    if (!b) return;
    const w = b.dataset.w || b.textContent.trim();
    if (!/^[A-Z]{5}$/.test(w) || GS.r.length >= 6) return;
    $('gwin').value = w;
    gwAdd();
    const r = $('gwgrid').lastElementChild;
    if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  // read a screenshot of Words With Friends' Guess the Word or Wordle
  async function gwScan(f) {
    if (!f) return;
    if (GMODE !== 'scan') setGMode('scan');
    const st = $('gwscan');
    st.classList.remove('warn');
    st.textContent = 'Reading your screenshot…';
    try {
      await new Promise(r => setTimeout(r, 30));
      const o = await OCR.readGuess(f),
        fixed = [],
        odd = [];
      // a letter read wrong makes a word that isn't in the list: try the next-best reading of each letter
      GSOFT = [];
      const rows = o.rows.slice(0, 6).map((r, k) => {
        let w = r.w;
        (r.soft || []).forEach(i => {
          const al = r.alt[i] || [];
          GSOFT.push({ k, i, alt: al[1] ? al[1][0] : '?' });
        });
        if (GALL && !GALL.has(w)) {
          let best = null;
          r.alt.forEach((al, i) =>
            al.slice(1).forEach(([ch, d]) => {
              const v = w.slice(0, i) + ch + w.slice(i + 1),
                cost = d - al[0][1];
              if (GALL.has(v) && (!best || cost < best.cost)) best = { v, cost };
            }),
          );
          if (best && best.cost < 40) {
            fixed.push(w + ' to ' + best.v);
            [...w].forEach((ch, i) => {
              if (ch !== best.v[i]) {
                GSOFT = GSOFT.filter(z => !(z.k === k && z.i === i));
                GSOFT.push({ k, i, alt: ch });
              }
            });
            w = best.v;
          } else odd.push(w);
        }
        return { w, c: r.c.slice() };
      });
      // the target is always row 3's score times 3. Anything else was misread. Keep the last target only for the same puzzle (earlier guesses match)
      // a word that isn't in the list but looked clear: circle its least certain letter, so there's something to fix
      if (GALL)
        rows.forEach((r, k) => {
          if (GALL.has(r.w) || GSOFT.some(z => z.k === k)) return;
          let bi = 0,
            bm = 1e9;
          o.rows[k].alt.forEach((al, i) => {
            const g = (al && al[1] ? al[1][1] - al[0][1] : 1e8) + (gwMakes(r.w, i).length ? 0 : 1e6);
            if (g < bm) {
              bm = g;
              bi = i;
            }
          });
          const al = o.rows[k].alt[bi];
          GSOFT.push({ k, i: bi, alt: al && al[1] ? al[1][0] : '?' });
        });
      if (o.target && o.target % 3) o.target = null;
      const same = GS.r.length && GS.r.every((x, i) => rows[i] && rows[i].w === x.w);
      if (!o.target && !same) GS.t = 0;
      GS.src = 'scan';
      gwAskScan = false;
      GS.wl = o.game !== 'wwf';
      // letters greyed on the game's keyboard that aren't in any guess: an eye (or coins) ruled them out
      {
        const g = new Set(rows.map(x => x.w).join('')),
          ex = o.keys ? [...o.keys.grey].filter(l => !g.has(l)) : null;
        if (ex && ex.length <= 14) GS.e = ex.join('');
        else if (!same) GS.e = '';
      }
      GS.a = ''; // a screenshot shows every guess, so nothing typed into Fine-tune earlier should still count
      GS.r = rows;
      const wwf = o.game === 'wwf',
        n = rows.length,
        solved = n > 0 && rows[n - 1].c.every(x => x === 2);
      if (wwf && !solved) {
        GS.row = Math.min(5, n);
        GS.b = o.bonus && n < 6 ? o.bonus : [0, 0, 0, 0, 0];
        if (o.target) GS.t = o.target;
        GS.sc = true;
      } else {
        GS.row = 0;
        GS.b = [0, 0, 0, 0, 0];
        GS.t = 0;
        GS.sc = false;
      } // Wordle has no points
      $('gwinmsg').textContent = '';
      gwRows();
      const lst = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]),
        sq =
          wwf && o.bonus && n < 6
            ? [3, 2]
                .map(v => {
                  const p = o.bonus.map((b, i) => (b === v ? i + 1 : 0)).filter(Boolean);
                  return p.length
                    ? `${v === 3 ? 'TL' : 'DL'} on letter${p.length > 1 ? 's' : ''} ${lst(p.map(String))}`
                    : '';
                })
                .filter(Boolean)
            : [];
      let m = n
        ? `Read ${n} guess${n > 1 ? 'es' : ''} from ${wwf ? "Words With Friends' Guess the Word" : 'Wordle or a game like it'}: ${rows.map(r => r.w).join(', ')}.`
        : "Read Words With Friends' Guess the Word. No guesses yet.";
      if (solved) m += ` The last one is all green, so it's solved: ${rows[n - 1].w} in ${n}.`;
      else if (wwf && n < 6)
        m +=
          ` You're on row ${n + 1}${o.bonus ? `, ${sq.length ? sq.join(' and ') : 'no TL or DL squares'}` : ''}.` +
          (o.target
            ? ` 3-star target: ${o.target} points.`
            : GS.t
              ? ` Couldn't read the 3-star target on this one, so I'm using ${GS.t} from your last screenshot of this puzzle.`
              : ` Couldn't read the 3-star target: type it in the yellow box below.`);
      if (n && !solved && GQ) m += " If a colour below doesn't match your game, tap it.";
      else if (n && !solved)
        m +=
          (wwf ? ' Letters the game shows in blue are grey here: not in the word.' : '') +
          " Check the colours below match your game. Tap any letter that doesn't.";
      if (wwf && !solved && GS.e) m += ` Your eye ruled out ${lst([...GS.e])}.`;
      if (fixed.length)
        m += ` A letter looked misread, so I changed ${fixed.join(', ')}. Check it under your guesses.`;
      if (GSOFT.length) {
        m += ` ${GSOFT.length > 1 ? `${GSOFT.length} letters were` : 'One letter was'} hard to read: check ${GSOFT.length > 1 ? 'the red circles' : 'the red circle'} below.`;
        st.classList.add('warn');
      }
      if (odd.length) {
        m += ` ${odd.join(' and ')} ${odd.length > 1 ? "aren't" : "isn't"} in the word list, so a letter is probably wrong.`;
        st.classList.add('warn');
      }
      if (o.gap) {
        m += ' A row seems hidden, maybe by a notification. Check every guess is there.';
        st.classList.add('warn');
      }
      GS.src = 'scan';
      GS.wl = !wwf;
      const ask = wwf && !solved && n < 6 && !GS.t;
      gwAskScan = ask;
      $('gwask').hidden = !ask;
      $('gwaskmsg').textContent = '';
      if (ask) $('gwaskin').value = '';
      gwAskDraw();
      st.textContent = m;
      if (ask) {
        $('gwask').scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => $('gwaskin').focus({ preventScroll: true }), 400);
      } else
        (GSOFT.length ? $('gwfix') : GQ && !$('gwqa').hidden ? $('gwqa') : $('gwgrid')).scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
    } catch (err) {
      st.classList.add('warn');
      st.textContent =
        "Couldn't find any guesses in that picture. If it's a photo of the screen taken with a camera, use a screenshot instead (Android: press power and volume-down together. iPhone: side button and volume-up, or side button and Home on older models). Use a full, uncropped screenshot of Words With Friends' Guess the Word or Wordle, or " +
        (GQ ? 'tap Step by step to type your guesses.' : 'type your guesses below.');
    }
  }
  // the floating Screenshot and Paste buttons, and Ctrl+V anywhere: whatever game is open reads the picture. Crossword has no reader yet, so they hide there
  const FLY = {
    1: { drop: 'drop', at: 'wst', ready: () => $('w1').click(), go: f => scan(f) },
    2: { drop: 'ldrop', at: 'lscan', ready: () => setLMode('scan'), go: f => slideScan(f) },
    4: {
      drop: 'ddrop',
      at: 'dscan',
      ready: () => {
        if (DMODE !== 'scan') setDMode('scan');
      },
      go: f => dscan(f),
    },
    5: {
      drop: 'gwdrop',
      at: 'gwscan',
      ready: () => {
        if (!GQ && GMODE !== 'scan') setGMode('scan');
      },
      go: f => gwScan(f),
    },
    6: { drop: 'sddrop', at: 'sdst', ready: () => {}, go: f => sdScan(f) },
  };
  let flyT = 0;
  const flySay = t => {
    $('flymsg').textContent = t;
    $('flymsg').hidden = !t;
    clearTimeout(flyT);
    if (t) flyT = setTimeout(() => flySay(''), 6000);
  };
  // jumps there at once: a long smooth scroll from the bottom of the page is slow on phones, and may never arrive
  const flyTo = id => {
    const e = $(id);
    if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 84, behavior: 'instant' });
  };
  async function flyRead(f) {
    const g = FLY[TAB];
    if (!f || !g) return;
    flySay('');
    g.ready();
    flyTo(g.at);
    await g.go(f);
  } // the game's own reader then moves to its answer, the same place as when the normal box is used
  $('flyf').onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    flyRead(f);
  };
  document.addEventListener('paste', e => {
    const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(f => /^image\//.test(f.type));
    if (!f) return;
    if (!FLY[TAB]) {
      return;
    }
    e.preventDefault();
    flyRead(f);
  });
  // inside the Android app (android/MainActivity.java) one tap loads the newest screenshot. A website can't: browsers never let a page open photos by itself
  const APP = window.WordApp || null;
  let lastWait = false;
  async function flyLast() {
    const a = APP.access();
    if (a !== 'full') {
      lastWait = true;
      flySay(
        a === 'part'
          ? "You allowed only some photos, so I can't see new screenshots. Choose Allow all."
          : 'When your phone asks, choose Allow all, so I can find your newest screenshot.',
      );
      APP.ask();
      return;
    }
    lastWait = false;
    const [id] = JSON.parse(APP.newest() || '[]');
    if (!id) {
      flySay('There are no screenshots on this phone yet.');
      return;
    }
    const d = APP.picture(String(id));
    if (!d) {
      flySay("That screenshot isn't there any more.");
      return;
    }
    const b = Uint8Array.from(atob(d), c => c.charCodeAt(0));
    flyRead(new Blob([b], { type: 'image/png' }));
  }
  if (APP) {
    $('flyl').hidden = false;
    $('flyl').onclick = flyLast;
    $('flyt').textContent = 'Choose';
    window.wordApp = {
      granted() {
        if (lastWait && APP.access() === 'full') flyLast();
      },
    };
  } else if (navigator.clipboard && navigator.clipboard.read) {
    $('flyp').hidden = false;
    $('flyp').onclick = async () => {
      let items;
      try {
        items = await navigator.clipboard.read();
      } catch (e) {
        flySay(
          e && e.name === 'NotAllowedError'
            ? "Your phone didn't let me paste. Tap Paste again and allow it, or tap Screenshot to choose the picture."
            : "There's no picture to paste. Copy your screenshot first, or tap Screenshot to choose it.",
        );
        return;
      }
      for (const it of items) {
        const t = it.types.find(t => /^image\//.test(t));
        if (t) {
          flyRead(await it.getType(t));
          return;
        }
      }
      flySay("There's no picture to paste. Copy your screenshot first, or tap Screenshot to choose it.");
    };
  }
  // hidden while the normal screenshot box is on screen, while someone is typing (the phone's keyboard needs the room), and in Crossword
  {
    let typing = false,
      raf = 0;
    const flyDraw = () => {
        raf = 0;
        const g = FLY[TAB];
        let on = !!g && !typing;
        if (on) {
          const d = $(g.drop),
            r = d.hidden ? null : d.getBoundingClientRect();
          if (r && r.height && r.bottom > 150 && r.top < innerHeight - 90) on = false;
          const fx = TAB === 5 && !$('gwfix').hidden ? $('gwfix').getBoundingClientRect() : null;
          if (fx && fx.bottom > 60 && fx.top < innerHeight) on = false;
          const sh = TAB === 6 && !$('sdhint').hidden ? $('sdhint').getBoundingClientRect() : null;
          if (sh && sh.bottom > 60 && sh.top < innerHeight) on = false;
        } // nor over a letter that needs checking, or a Sudoku hint
        $('fly').hidden = !on;
      },
      ask = () => {
        if (!raf) raf = requestAnimationFrame(flyDraw);
      };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    document.addEventListener('click', () => setTimeout(ask, 60));
    const box = e =>
      e &&
      (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(file|checkbox|radio|button)$/.test(e.type)));
    document.addEventListener('focusin', e => {
      typing = box(e.target);
      ask();
    });
    document.addEventListener('focusout', () => {
      typing = false;
      ask();
    });
    new MutationObserver(ask).observe($('solve'), {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden'],
    });
    setTimeout(ask, 300);
  }
  $('gwfile').onchange = e => {
    gwScan(e.target.files[0]);
    e.target.value = '';
  };
  // the big "type the target" box: shown when a screenshot's target couldn't be read
  $('gwaskin').onblur = () => setTimeout(gwAskDraw, 150);
  $('gwskip').onclick = () => setGame(true);
  $('gwb3b').onclick = e => {
    const b = e.target.closest('[data-b3]');
    if (!b) return;
    const i = +b.dataset.b3;
    GS.b[i] = GS.b[i] === 0 ? 2 : GS.b[i] === 2 ? 3 : 0;
    GS.sc = true;
    gwBon();
    gwRender();
  };
  $('gwaskin').oninput = e => {
    const v = parseInt(e.target.value) || 0,
      msg = $('gwaskmsg');
    if (!v) {
      GS.t = 0;
      msg.textContent = '';
      gwFill();
      gwRender();
      return;
    }
    if (v < 24) {
      GS.t = 0;
      msg.textContent = '';
      gwFill();
      gwRender();
      return;
    } // still typing: no 3-star target is under 24
    if (v % 3) {
      msg.textContent = `Check that number: the target always divides by 3, and ${v} doesn't.`;
      return;
    }
    GS.t = v;
    GS.sc = true;
    msg.textContent = `Got it: ${v} points. Your next word is below.`;
    gwFill();
    gwRender();
  };
  $('gwaskin').onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
      if (GS.t) $('gwpick').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  {
    const z = $('gwdrop');
    z.ondragover = e => {
      e.preventDefault();
      z.classList.add('over');
    };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => {
      e.preventDefault();
      z.classList.remove('over');
      gwScan(e.dataTransfer.files[0]);
    };
  }
  $('gwin').onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      gwAdd();
    }
  };
  $('gwfix').addEventListener('click', e => {
    const b = e.target.closest('[data-gl]');
    if (b) gwFixSet(+b.closest('form').dataset.n, b.dataset.gl);
  });
  $('gwfix').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.closest('form');
    gwFixSet(+f.dataset.n, f.querySelector('input').value);
  });
  $('gwgrid').onclick = e => {
    const dz = e.target.closest('.t.dbt');
    if (dz) {
      const n = GSOFT.findIndex(z => z.k === +dz.dataset.k && z.i === +dz.dataset.i),
        f = $('gwfix').querySelector(`form[data-n="${n}"]`);
      if (f) {
        f.scrollIntoView({ behavior: 'smooth', block: 'center' });
        f.querySelector('input').focus({ preventScroll: true });
      }
      return;
    }
    const d = e.target.closest('[data-del]');
    if (d) {
      GSOFT = [];
      GS.r.splice(+d.dataset.del, 1);
      if (GS.src === 'type') gwRowSync();
      gwRows();
      return;
    }
    const t = e.target.closest('[data-k]');
    if (!t) return;
    const r = GS.r[+t.dataset.k],
      i = +t.dataset.i;
    r.c[i] = (r.c[i] + 1) % 3;
    gwRows();
    const b = $('gwgrid').querySelector(`[data-k="${t.dataset.k}"][data-i="${i}"]`);
    if (b) b.focus();
  };
  $('gwex').onclick = () => {
    GS.wl = false;
    GS.e = '';
    GS.r = [
      { w: 'DEAIR', c: [0, 1, 0, 0, 0] },
      { w: 'LOUSE', c: [1, 2, 2, 0, 2] },
    ];
    GS.a = '';
    GS.row = 2;
    GS.b = [3, 0, 2, 0, 0];
    GS.t = 114;
    GS.sc = true;
    $('gwinmsg').textContent =
      'Example: two guesses, coloured as the game showed them. Tap a letter to see how colours change the list.';
    gwRows();
    $('gwgrid').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('gwrows').onclick = e => {
    const b = e.target.closest('[data-row]');
    if (!b) return;
    GS.row = +b.dataset.row;
    GS.b = [0, 0, 0, 0, 0];
    gwBon();
    gwRender();
  };
  $('gwbs').onclick = e => {
    const b = e.target.closest('[data-b]');
    if (!b) return;
    const i = +b.dataset.b;
    GS.b[i] = GS.b[i] === 0 ? 2 : GS.b[i] === 2 ? 3 : 0;
    gwBon();
    gwRender();
  };
  $('gwtarget').oninput = e => {
    GS.t = Math.max(0, parseInt(e.target.value) || 0);
    if (GS.t) $('gwask').hidden = true;
    gwRender();
  };
  $('gwsc').ontoggle = () => {
    if (GS.sc !== $('gwsc').open) {
      GS.sc = $('gwsc').open;
      gwRender();
    }
  };
  $('gwmore').onclick = () => {
    gwAll = true;
    gwSolve();
  };
  $('gwrare').onchange = e => {
    GS.rare = e.target.checked;
    gwRender();
  };
  $('gwsort').onchange = e => {
    GS.sort = e.target.value;
    gwRender();
  };
  {
    const az = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    $('gwstart').innerHTML = az
      .map(l => `<button data-p="0" data-l="${l}" aria-label="Words starting with ${l}">${l}</button>`)
      .join('');
    $('gwend').innerHTML = az
      .map(l => `<button data-p="4" data-l="${l}" aria-label="Words ending with ${l}">${l}</button>`)
      .join('');
  }
  $('gw').addEventListener('click', e => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    GS.g = ['', '', '', '', ''];
    GS.y = ['', '', '', '', ''];
    GS.a = '';
    GS.x = '';
    GS.g[+b.dataset.p] = b.dataset.l;
    gwFill();
    gwRender();
    $('gwhead').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  gwDraw();
  gwFill();
  if (!GS.r.length && !gwEmpty()) $('gwft').open = true; // letters typed by hand before guess rows existed
  // ---- report a problem: opens an email with the details we need to fix it. No address here = the box stays hidden ----
  const FEEDBACK = 'wordwise.fb@gmail.com';
  const reportMail = () => {
    const t = document.querySelector('#mtabs [aria-selected=true]'),
      game = t ? t.textContent : 'WordWise',
      scan =
        game === 'Word search'
          ? $('wst').textContent
          : game === 'Letter dice'
            ? $('dscan').textContent
            : game === 'Slide words'
              ? $('lscan').textContent
              : '';
    const body = `What went wrong?\n\n\n\n(Please attach your screenshot to this email.)\n\n--- Details that help us fix it ---\nGame: ${game}\n${scan ? `The page said: ${scan}\n` : ''}Screen: ${innerWidth} x ${innerHeight}\nPage updated: ${document.lastModified}\nBrowser: ${navigator.userAgent}`;
    return `mailto:${FEEDBACK}?subject=${encodeURIComponent('WordWise problem: ' + game)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  };
  // ideas get their own subject line, so they're easy to tell apart from problems
  const ideaMail = () => {
    const t = document.querySelector('#mtabs [aria-selected=true]'),
      game = t ? t.textContent : 'WordWise';
    const body = `What would you like WordWise to do, or do better?\n\n\n\nWhich game or app is it for? (optional)\n\n\n---\nGame open at the time: ${game}`;
    return `mailto:${FEEDBACK}?subject=${encodeURIComponent('WordWise idea')}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  };
  function noList() {
    const all = [...NO.g.map(w => [w, 'g']), ...NO.wl.map(w => [w, 'wl'])];
    $('nocnt').textContent = all.length ? `(${all.length})` : '';
    $('nochips').innerHTML = all
      .map(
        ([w, k]) =>
          `<button type="button" class="chip" data-nw="${w}" data-k="${k}" aria-label="Put ${w} back">${w}${k === 'wl' ? ' <small>Wordle</small>' : ''} ✕</button>`,
      )
      .join('');
    $('nosend').hidden = !all.length || !FEEDBACK;
    const body = `My game did not accept these words:\n${[NO.g.length ? 'Words With Friends: ' + NO.g.join(', ') : '', NO.wl.length ? 'Wordle: ' + NO.wl.join(', ') : ''].filter(Boolean).join('\n')}\n\nIf you have a screenshot of the game with the word in place, please attach it.`;
    $('nomail').href =
      `mailto:${FEEDBACK}?subject=${encodeURIComponent('WordWise: words not accepted')}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  }
  $('nochips').onclick = e => {
    const b = e.target.closest('[data-nw]');
    if (b) noDel(b.dataset.nw, b.dataset.k);
  };
  $('noform').onsubmit = e => {
    e.preventDefault();
    const w = $('noin')
      .value.toUpperCase()
      .replace(/[^A-Z]/g, '');
    $('noin').value = '';
    if (w.length > 1) noAdd(w);
  };
  noList();
  if (FEEDBACK) {
    $('report').hidden = false;
    $('rpaddr').textContent = FEEDBACK;
    $('rpgo').href = reportMail();
    $('rpidea').href = ideaMail();
    // refresh the details at the moment of the tap
    $('rpgo').addEventListener('click', () => {
      $('rpgo').href = reportMail();
    });
    $('rpidea').addEventListener('click', () => {
      $('rpidea').href = ideaMail();
    });
    $('rpcopy').onclick = async () => {
      let ok = 1;
      try {
        await navigator.clipboard.writeText(FEEDBACK);
      } catch (e) {
        ok = 0;
        const r = document.createRange();
        r.selectNodeContents($('rpaddr'));
        const z = getSelection();
        z.removeAllRanges();
        z.addRange(r);
      }
      $('rpcopy').textContent = ok ? 'Copied' : 'Selected, now copy';
      setTimeout(() => {
        $('rpcopy').textContent = 'Copy address';
      }, 2500);
    };
  }

  // ---- Sudoku: type a puzzle in, get the next step explained, or the whole answer ----
  // g: the digits, f: 1 where WordWise filled the square in, x: notes crossed out (one bit per digit)
  const SDK = (v =>
    v && v.g && v.g.length === 81 ? v : { g: Array(81).fill(0), f: Array(81).fill(0), x: Array(81).fill(0) })(
    store('sudoku'),
  );
  let sdSel = -1,
    sdNotes = !!store('sudoku-notes'),
    sdHist = [],
    sdStep = null,
    sdMark = new Set();
  const sdSave = () => store('sudoku', SDK);
  const N9 = [0, 1, 2, 3, 4, 5, 6, 7, 8],
    rowOf = i => (i / 9) | 0,
    colOf = i => i % 9,
    boxOf = i => ((rowOf(i) / 3) | 0) * 3 + ((colOf(i) / 3) | 0);
  const HOUSES = [
    ...N9.map(r => N9.map(c => r * 9 + c)),
    ...N9.map(c => N9.map(r => r * 9 + c)),
    ...N9.map(b => N9.map(k => (((b / 3) | 0) * 3 + ((k / 3) | 0)) * 9 + (b % 3) * 3 + (k % 3))),
  ];
  const HNAME = h => (h < 9 ? `row ${h + 1}` : h < 18 ? `column ${h - 8}` : `box ${h - 17}`);
  const PEERS = Array.from({ length: 81 }, (_, i) =>
    [...new Set(HOUSES.filter(h => h.includes(i)).flat())].filter(j => j !== i),
  );
  const cellName = i => `row ${rowOf(i) + 1}, column ${colOf(i) + 1}`,
    cellsName = a =>
      a.length === 1
        ? cellName(a[0])
        : a.slice(0, -1).map(cellName).join('; ') + ' and ' + cellName(a[a.length - 1]);
  const dbits = m => {
      const o = [];
      for (let d = 1; d <= 9; d++) if ((m >> d) & 1) o.push(d);
      return o;
    },
    pop = m => {
      let n = 0;
      while (m) {
        m &= m - 1;
        n++;
      }
      return n;
    };
  const an = d => (d === 8 ? 'an ' : 'a ') + d,
    andList = a => (a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const combos = (a, k) => {
    const o = [],
      go = (s, c) => {
        if (c.length === k) {
          o.push(c);
          return;
        }
        for (let i = s; i < a.length; i++) go(i + 1, [...c, a[i]]);
      };
    go(0, []);
    return o;
  };
  function sdCands(g, x) {
    const c = new Array(81).fill(0);
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      let m = 1022;
      for (const j of PEERS[i]) if (g[j]) m &= ~(1 << g[j]);
      c[i] = m & ~(x ? x[i] : 0);
    }
    return c;
  }
  function sdClash(g) {
    const bad = new Set();
    for (const h of HOUSES) {
      const seen = {};
      for (const i of h)
        if (g[i]) {
          if (seen[g[i]] !== undefined) {
            bad.add(i);
            bad.add(seen[g[i]]);
          } else seen[g[i]] = i;
        }
    }
    return bad;
  }
  // the answer, by trying numbers in the square with the fewest options first. Stops once it knows whether there are 0, 1 or more answers
  function sdSolve(g0) {
    const g = g0.slice();
    let sol = null,
      n = 0,
      work = 0;
    const go = () => {
      if (n > 1 || ++work > 2e6) return;
      let best = -1,
        bm = 0,
        bc = 10;
      for (let i = 0; i < 81; i++)
        if (!g[i]) {
          let m = 1022;
          for (const j of PEERS[i]) if (g[j]) m &= ~(1 << g[j]);
          const k = pop(m);
          if (k < bc) {
            bc = k;
            best = i;
            bm = m;
            if (k < 2) break;
          }
        }
      if (best < 0) {
        n++;
        if (!sol) sol = g.slice();
        return;
      }
      if (!bc) return;
      for (const d of dbits(bm)) {
        g[best] = d;
        go();
        g[best] = 0;
        if (n > 1) return;
      }
    };
    if (sdClash(g).size) return [null, 0];
    go();
    return [sol, n];
  }
  // the next step a person could take, easiest kind first. Returns {kind,text,place:[square,digit]} or {kind,text,elim:[[square,digit]...]}, plus the squares to light up
  function sdNext(g, x) {
    const c = sdCands(g, x),
      E = i => !g[i];
    for (let i = 0; i < 81; i++)
      if (E(i) && !c[i])
        return {
          kind: 'Something is wrong',
          text: `No number can go in ${cellName(i)}: its row, column and box already use every number, or the ones left were crossed out. A number typed in earlier must be wrong.`,
          cells: [i],
          bad: 1,
        };
    // only one place for a number: boxes first, as people look at them first, then rows and columns
    for (const h of [...N9.map(b => 18 + b), ...N9, ...N9.map(k => 9 + k)])
      for (let d = 1; d <= 9; d++) {
        if (HOUSES[h].some(i => g[i] === d)) continue;
        const sp = HOUSES[h].filter(i => E(i) && (c[i] >> d) & 1);
        if (!sp.length)
          return {
            kind: 'Something is wrong',
            text: `${d} has nowhere to go in ${HNAME(h)}. A number typed in earlier must be wrong.`,
            cells: HOUSES[h],
            bad: 1,
          };
        if (sp.length === 1)
          return {
            kind: 'Only one place for a number',
            place: [sp[0], d],
            cells: [sp[0]],
            house: HOUSES[h],
            text: `${HNAME(h)[0].toUpperCase() + HNAME(h).slice(1)} still needs ${an(d)}, and only one square in it can take one: ${cellName(sp[0])}. Each of the other empty squares shares a row, column or box with ${an(d)} already.`,
          };
      }
    for (let i = 0; i < 81; i++)
      if (E(i) && pop(c[i]) === 1) {
        const d = dbits(c[i])[0];
        return {
          kind: 'Only one number fits',
          place: [i, d],
          cells: [i],
          house: PEERS[i],
          text: `Look at ${cellName(i)}. Its row, column and box already have every number except ${d}, so it must be ${d}.`,
        };
      }
    // pointing: a box's d all in one line, or a line's d all in one box
    for (let b = 0; b < 9; b++)
      for (let d = 1; d <= 9; d++) {
        const sp = HOUSES[18 + b].filter(i => E(i) && (c[i] >> d) & 1);
        if (sp.length < 2) continue;
        for (const [k, f] of [
          [0, rowOf],
          [9, colOf],
        ]) {
          const ln = new Set(sp.map(f));
          if (ln.size !== 1) continue;
          const h = k + [...ln][0],
            el = HOUSES[h].filter(i => E(i) && boxOf(i) !== b && (c[i] >> d) & 1);
          if (el.length)
            return {
              kind: 'Pointing',
              elim: el.map(i => [i, d]),
              cells: sp,
              house: HOUSES[18 + b],
              text: `In box ${b + 1}, ${d} can only go in ${HNAME(h)}. So ${HNAME(h)} gets its ${d} inside box ${b + 1}, and ${d} can't go anywhere else in ${HNAME(h)}. Cross ${d} out of ${cellsName(el)}.`,
            };
        }
      }
    for (let h = 0; h < 18; h++)
      for (let d = 1; d <= 9; d++) {
        const sp = HOUSES[h].filter(i => E(i) && (c[i] >> d) & 1);
        if (sp.length < 2) continue;
        const bs = new Set(sp.map(boxOf));
        if (bs.size !== 1) continue;
        const b = [...bs][0],
          el = HOUSES[18 + b].filter(i => E(i) && !HOUSES[h].includes(i) && (c[i] >> d) & 1);
        if (el.length)
          return {
            kind: 'Pointing',
            elim: el.map(i => [i, d]),
            cells: sp,
            house: HOUSES[h],
            text: `In ${HNAME(h)}, ${d} can only go inside box ${b + 1}. So box ${b + 1} gets its ${d} in ${HNAME(h)}, and ${d} can't go anywhere else in the box. Cross ${d} out of ${cellsName(el)}.`,
          };
      }
    // pairs and triples: n squares that share n numbers between them
    for (const n of [2, 3])
      for (let h = 0; h < 27; h++) {
        const em = HOUSES[h].filter(i => E(i) && pop(c[i]) >= 2 && pop(c[i]) <= n);
        if (em.length < n) continue;
        for (const cs of combos(em, n)) {
          const u = cs.reduce((m, i) => m | c[i], 0);
          if (pop(u) !== n) continue;
          const el = HOUSES[h].filter(i => E(i) && !cs.includes(i) && c[i] & u);
          if (el.length)
            return {
              kind: n === 2 ? 'A pair' : 'A triple',
              elim: el.flatMap(i => dbits(c[i] & u).map(d => [i, d])),
              cells: cs,
              house: HOUSES[h],
              text: `In ${HNAME(h)}, ${cellsName(cs)} can only hold ${andList(dbits(u))} between them, so ${n === 2 ? 'those two squares' : 'those three squares'} will take ${n === 2 ? 'both' : 'all three'} numbers. Cross ${andList(dbits(u))} out of the other squares in ${HNAME(h)}: ${cellsName(el)}.`,
            };
        }
      }
    // hidden pairs: two numbers that fit in the same two squares only
    for (let h = 0; h < 27; h++) {
      const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !HOUSES[h].some(i => g[i] === d)),
        where = d => HOUSES[h].filter(i => E(i) && (c[i] >> d) & 1);
      for (const [a, b] of combos(ds, 2)) {
        const wa = where(a),
          wb = where(b);
        if (wa.length !== 2 || wb.length !== 2 || wa[0] !== wb[0] || wa[1] !== wb[1]) continue;
        const keep = (1 << a) | (1 << b),
          el = wa.flatMap(i => dbits(c[i] & ~keep).map(d => [i, d]));
        if (el.length)
          return {
            kind: 'A hidden pair',
            elim: el,
            cells: wa,
            house: HOUSES[h],
            text: `In ${HNAME(h)}, ${a} and ${b} can only go in ${cellsName(wa)}. So those two squares are the ${a} and the ${b}, and nothing else can go in them. Cross out ${andList([...new Set(el.map(e => e[1]))].sort())} there.`,
          };
      }
    }
    // X-Wing
    for (let d = 1; d <= 9; d++)
      for (const [A, B, an, bn] of [
        [0, 9, 'rows', 'columns'],
        [9, 0, 'columns', 'rows'],
      ]) {
        const pos = N9.map(k => HOUSES[A + k].filter(i => E(i) && (c[i] >> d) & 1));
        for (let p = 0; p < 9; p++)
          for (let q = p + 1; q < 9; q++) {
            if (pos[p].length !== 2 || pos[q].length !== 2) continue;
            const o = i => (A ? rowOf(i) : colOf(i)),
              lp = pos[p].map(o),
              lq = pos[q].map(o);
            if (lp[0] !== lq[0] || lp[1] !== lq[1]) continue;
            const cs = [...pos[p], ...pos[q]],
              el = lp.flatMap(l => HOUSES[B + l].filter(i => E(i) && !cs.includes(i) && (c[i] >> d) & 1));
            if (el.length)
              return {
                kind: 'X-Wing',
                elim: el.map(i => [i, d]),
                cells: cs,
                house: [...HOUSES[A + p], ...HOUSES[A + q]],
                text: `${d} can only go in two squares in ${an} ${p + 1} and ${q + 1}, and those squares line up in ${bn} ${lp[0] + 1} and ${lp[1] + 1}. Either way round, ${bn} ${lp[0] + 1} and ${lp[1] + 1} each get their ${d} in ${an} ${p + 1} and ${q + 1}. Cross ${d} out of the rest of those ${bn}: ${cellsName(el)}.`,
              };
          }
      }
    return null;
  }
  // how hard: the hardest kind of step needed to finish it
  const SDLEV = {
    'Only one place for a number': 1,
    'Only one number fits': 1,
    Pointing: 2,
    'A pair': 3,
    'A triple': 3,
    'A hidden pair': 3,
    'X-Wing': 4,
  };
  function sdLevel(g0) {
    const g = g0.slice(),
      x = new Array(81).fill(0);
    let top = 1;
    for (let k = 0; k < 400; k++) {
      if (g.every(Boolean)) return top;
      const st = sdNext(g, x);
      if (!st || st.bad) return 5;
      top = Math.max(top, SDLEV[st.kind] || 1);
      if (st.place) g[st.place[0]] = st.place[1];
      else for (const [i, d] of st.elim) x[i] |= 1 << d;
    }
    return 5;
  }
  function sdPush() {
    sdHist.push(JSON.stringify(SDK));
    if (sdHist.length > 200) sdHist.shift();
    $('sdundo').disabled = false;
  }
  function sdSet(i, d, filled) {
    if (i < 0) return;
    sdPush();
    SDK.g[i] = d;
    SDK.f[i] = d && filled ? 1 : 0;
    SDK.x[i] = 0;
    sdStep = null;
    sdMark.clear();
    sdSave();
    sdDraw();
  }
  function sdSay(t) {
    $('sdst').textContent = t;
  }
  function sdDraw() {
    const g = SDK.g,
      bad = sdClash(g),
      c = sdNotes ? sdCands(g, null) : null,
      st = sdStep,
      sel = sdSel,
      sv = sel >= 0 ? g[sel] : 0,
      hs = st ? new Set(st.house || []) : null,
      cs = st ? new Set(st.cells) : null,
      tg = st && st.place ? st.place[0] : -1;
    $('sdg').innerHTML = g
      .map((d, i) => {
        const k = ['sdc'];
        if (rowOf(i) % 3 === 0 && i > 8) k.push('r3');
        if (SDK.f[i]) k.push('f');
        if (st) {
          if (i === tg) k.push('tg');
          else if (cs.has(i)) k.push('hl');
          else if (hs.has(i)) k.push('hh');
        }
        if (i === sel) k.push('sel');
        else if (!st && sv && d === sv) k.push('same');
        else if (!st && sel >= 0 && PEERS[sel].includes(i)) k.push('peer');
        if (bad.has(i) || sdMark.has(i)) k.push('bad');
        let inner = d || '';
        if (!d && c) {
          const el = st && st.elim ? new Set(st.elim.filter(e => e[0] === i).map(e => e[1])) : null;
          inner = `<span class="sdn">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<i${el && el.has(n) ? ' class="x"' : ''}>${((c[i] & ~SDK.x[i]) >> n) & 1 || (el && el.has(n)) ? n : ''}</i>`).join('')}</span>`;
        }
        return `<button type="button" class="${k.join(' ')}" data-i="${i}" role="gridcell" aria-label="${cellName(i)}: ${d ? d + (SDK.f[i] ? ', filled in by WordWise' : '') : 'empty'}"${i === (sel < 0 ? 0 : sel) ? '' : ' tabindex="-1"'}>${inner}</button>`;
      })
      .join('');
    const used = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const d of g) used[d]++;
    $('sdpad').innerHTML =
      [1, 2, 3, 4, 5, 'bk', 6, 7, 8, 9]
        .map(d =>
          d === 'bk'
            ? '<button type="button" class="bk" data-bk="1" aria-label="Backspace: delete the last number you typed" data-tip="Deletes the last number you typed, so you can fix a mistake.">⌫</button>'
            : `<button type="button" data-d="${d}" aria-label="${d}, ${9 - used[d]} left"${used[d] >= 9 ? ' disabled' : ''}>${d}<small>${9 - used[d] > 0 ? 9 - used[d] : ''}</small></button>`,
        )
        .join('') +
      '<button type="button" class="er" data-d="0" aria-label="Blank: leave this square empty and move on" data-tip="Leaves this square empty and moves to the next one.">Blank</button>';
    $('sdnotes').setAttribute('aria-pressed', sdNotes);
    $('sdundo').disabled = !sdHist.length;
    const n = g.filter(Boolean).length;
    $('sdlev').textContent =
      n >= 17 && n < 81 && !bad.size
        ? [
            '',
            'Only simple steps needed',
            'Needs pointing',
            'Needs pairs',
            'Needs an X-Wing',
            'Needs trial and error',
          ][sdLevel(g)]
        : '';
    if (bad.size) sdSay('Two squares clash (shown in red): the same number twice in a row, column or box.');
    const h = $('sdhint');
    if (!st) {
      h.hidden = true;
      return;
    }
    h.hidden = false;
    h.innerHTML = `<b class="k">${st.kind}</b><p>${st.text}</p>${st.bad ? '' : `<div class="sdbar" style="justify-content:flex-start;margin:0"><button type="button" class="chip go" id="sddo">${st.place ? `Put ${st.place[1]} in` : 'Cross them out'}</button><button type="button" class="chip" id="sdhide">Hide</button></div>`}`;
  }
  $('sdg').addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    sdSel = +b.dataset.i;
    sdStep = null;
    sdSay('');
    sdDraw();
    $('sdg').querySelector(`[data-i="${sdSel}"]`).focus();
  });
  // typing a number (or 0, space or a dot for an empty square) fills the square and moves to the next one, row by row
  function sdType(d) {
    if (sdSel < 0) sdSel = 0;
    const i = sdSel;
    sdSet(i, d, false);
    if (i < 80) sdSel = i + 1;
    sdDraw();
    const c = $('sdg').querySelector(`[data-i="${sdSel}"]`);
    if (
      c &&
      document.activeElement &&
      document.activeElement.closest &&
      document.activeElement.closest('#sdg')
    )
      c.focus();
  }
  $('sdg').addEventListener('keydown', e => {
    if (sdSel < 0) sdSel = 0;
    const k = e.key,
      mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (/^[0-9]$/.test(k) || k === ' ' || k === '.') {
      e.preventDefault();
      sdType(/^[1-9]$/.test(k) ? +k : 0);
      $('sdg').querySelector(`[data-i="${sdSel}"]`).focus();
      return;
    }
    if (k === 'Backspace') {
      e.preventDefault();
      sdBack();
      $('sdg').querySelector(`[data-i="${sdSel}"]`).focus();
      return;
    }
    if (mv) {
      e.preventDefault();
      const n = sdSel + mv;
      if (n >= 0 && n < 81 && !(mv === 1 && n % 9 === 0) && !(mv === -1 && sdSel % 9 === 0)) sdSel = n;
      sdStep = null;
      sdDraw();
      $('sdg').querySelector(`[data-i="${sdSel}"]`).focus();
      return;
    }
    if (k === 'Delete') {
      e.preventDefault();
      sdSet(sdSel, 0, false);
      $('sdg').querySelector(`[data-i="${sdSel}"]`).focus();
    }
  });
  $('sdpad').onclick = e => {
    if (e.target.closest('[data-bk]')) {
      sdBack();
      return;
    }
    const b = e.target.closest('[data-d]');
    if (!b) return;
    sdSay('');
    sdType(+b.dataset.d);
  };
  // backspace: clear the square you're on; if it's already empty, step back and clear the one before
  function sdBack() {
    if (sdSel < 0) return;
    if (!SDK.g[sdSel] && sdSel > 0) sdSel--;
    sdSet(sdSel, 0, false);
  }
  // what the buttons do: open the first time, then as you left it
  {
    const h = $('sdhelp'),
      o = store('sudoku-help');
    h.open = o === null || o === undefined ? true : !!o;
    h.addEventListener('toggle', () => store('sudoku-help', h.open));
  }
  // tooltips: hover on a computer, press and hold on a phone
  {
    const tip = document.createElement('div');
    tip.className = 'sdtip';
    tip.hidden = true;
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    let t = 0,
      held = false,
      hideT = 0;
    const show = b => {
        tip.textContent = b.dataset.tip;
        tip.hidden = false;
        const r = b.getBoundingClientRect(),
          w = tip.offsetWidth,
          h = tip.offsetHeight;
        tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
        tip.style.top = (r.top - h - 10 < 8 ? r.bottom + 10 : r.top - h - 10) + 'px';
      },
      hide = () => {
        tip.hidden = true;
      };
    const sd = $('sd');
    sd.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse') return;
      const b = e.target.closest('[data-tip]');
      if (b) show(b);
    });
    sd.addEventListener('pointerout', e => {
      if (e.pointerType === 'mouse' && e.target.closest('[data-tip]')) hide();
    });
    sd.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-tip]');
      if (!b || e.pointerType === 'mouse') return;
      held = false;
      clearTimeout(t);
      t = setTimeout(() => {
        held = true;
        show(b);
        clearTimeout(hideT);
        hideT = setTimeout(hide, 3500);
      }, 450);
    });
    const up = () => clearTimeout(t);
    sd.addEventListener('pointerup', up);
    sd.addEventListener('pointercancel', up);
    sd.addEventListener('contextmenu', e => {
      if (e.target.closest('[data-tip]')) e.preventDefault();
    });
    sd.addEventListener(
      'click',
      e => {
        if (held && e.target.closest('[data-tip]')) {
          held = false;
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true,
    );
    addEventListener('scroll', hide, { passive: true });
  }
  $('sdnotes').onclick = () => {
    sdNotes = !sdNotes;
    store('sudoku-notes', sdNotes);
    sdDraw();
  };
  $('sdundo').onclick = () => {
    const h = sdHist.pop();
    if (!h) return;
    Object.assign(SDK, JSON.parse(h));
    sdStep = null;
    sdMark.clear();
    sdSave();
    sdSay('');
    sdDraw();
  };
  $('sdclear').onclick = () => {
    if (!SDK.g.some(Boolean)) return;
    sdPush();
    SDK.g.fill(0);
    SDK.f.fill(0);
    SDK.x.fill(0);
    sdStep = null;
    sdMark.clear();
    sdSel = -1;
    sdSave();
    sdSay('Cleared. Undo brings it back.');
    sdDraw();
  };
  function sdReady() {
    const g = SDK.g,
      n = g.filter(Boolean).length;
    if (sdClash(g).size) {
      sdDraw();
      return null;
    }
    if (n === 81) {
      sdSay("The grid is full. Tap Check to see if it's right.");
      return null;
    }
    if (n < 17) {
      sdSay(
        `Only ${n} number${n === 1 ? '' : 's'} in so far. A Sudoku starts with at least 17, so type in the rest of the puzzle first.`,
      );
      return null;
    }
    const [sol, k] = sdSolve(g);
    if (!sol) {
      const sus = sdSuspects(g);
      sdMark = new Set(sus);
      sdSay(
        sus.length
          ? `These numbers have no answer, so one is wrong. It's one of the ${sus.length} in red: check ${sus.length === 1 ? 'it' : 'them'} against your game.`
          : 'These numbers have no answer, so one of them is wrong. Check the grid against your game.',
      );
      sdDraw();
      return null;
    }
    return { sol, k };
  }
  // which single number, taken out, would leave a puzzle with an answer: one of those was typed wrong
  function sdSuspects(g) {
    const out = [];
    for (let i = 0; i < 81; i++) {
      if (!g[i]) continue;
      const h = g.slice();
      h[i] = 0;
      if (sdSolve(h)[0]) out.push(i);
    }
    return out.length < 20 ? out : [];
  }
  $('sdnext').onclick = () => {
    sdMark.clear();
    const ok = sdReady();
    if (!ok) return;
    // a number that's against the answer is worth knowing before anything else
    const wrong = SDK.g.map((d, i) => (d && d !== ok.sol[i] ? i : -1)).filter(i => i >= 0);
    if (ok.k === 1 && wrong.length) {
      sdMark = new Set(wrong);
      sdSay('');
      sdDraw();
      return;
    }
    const st = sdNext(SDK.g, SDK.x);
    if (!st) {
      sdStep = null;
      sdSay(
        "No step left that doesn't need trial and error. Pick a square and tap Show this square, or Solve it for the whole answer.",
      );
      sdDraw();
      return;
    }
    if (st.elim && !sdNotes) {
      sdNotes = true;
      store('sudoku-notes', true);
    }
    sdSay(
      ok.k > 1
        ? 'Careful: this puzzle has more than one answer, so a number may be missing from what you typed.'
        : '',
    );
    sdStep = st;
    sdSel = st.place ? st.place[0] : -1;
    sdDraw();
  };
  $('sdhint').addEventListener('click', e => {
    if (e.target.id === 'sdhide') {
      sdStep = null;
      sdDraw();
      return;
    }
    if (e.target.id !== 'sddo' || !sdStep) return;
    const st = sdStep;
    if (st.place) {
      sdSet(st.place[0], st.place[1], true);
      sdSay(`${st.place[1]} is in. Tap Next step for the next one.`);
    } else {
      sdPush();
      for (const [i, d] of st.elim) SDK.x[i] |= 1 << d;
      sdStep = null;
      sdSave();
      sdSay('Crossed out. Tap Next step for the next one.');
      sdDraw();
    }
  });
  $('sdone').onclick = () => {
    sdMark.clear();
    const ok = sdReady();
    if (!ok) return;
    let i = sdSel;
    if (i < 0 || SDK.g[i]) {
      const c = sdCands(SDK.g, SDK.x);
      i = -1;
      let bc = 10;
      for (let j = 0; j < 81; j++)
        if (!SDK.g[j] && pop(c[j]) < bc) {
          bc = pop(c[j]);
          i = j;
        }
    }
    if (i < 0) return;
    sdSel = i;
    sdSet(i, ok.sol[i], true);
    sdSay(`${cellName(i)} is ${ok.sol[i]}.`);
  };
  $('sdsolve').onclick = () => {
    sdMark.clear();
    const ok = sdReady();
    if (!ok) return;
    sdPush();
    ok.sol.forEach((d, i) => {
      if (!SDK.g[i]) {
        SDK.g[i] = d;
        SDK.f[i] = 1;
      }
    });
    SDK.x.fill(0);
    sdStep = null;
    sdSave();
    sdSay(
      ok.k > 1
        ? 'Solved. This puzzle has more than one answer, and this is one of them, so check that every number from your game is in.'
        : 'Solved. The numbers WordWise filled in are in colour.',
    );
    sdDraw();
  };
  $('sdcheck').onclick = () => {
    sdStep = null;
    sdMark.clear();
    const g = SDK.g,
      bad = sdClash(g);
    if (bad.size) {
      sdDraw();
      return;
    }
    const n = g.filter(Boolean).length;
    if (!n) {
      sdSay('The grid is empty.');
      return;
    }
    const [sol, k] = sdSolve(g);
    if (!sol) {
      const sus = sdSuspects(g);
      sdMark = new Set(sus);
      sdSay(
        sus.length
          ? `Something is wrong: these numbers have no answer. It's one of the ${sus.length} in red.`
          : 'Something is wrong: these numbers have no answer. If you filled squares in yourself, Undo back or check them against your game.',
      );
    } else if (n === 81) sdSay('All done, and every number is right.');
    else
      sdSay(
        `No mistakes so far: ${81 - n} square${81 - n === 1 ? '' : 's'} to go.${k > 1 ? ' (The puzzle has more than one answer as it is.)' : ''}`,
      );
    sdDraw();
  };
  const sdLoad = t => {
    const v = t.replace(/[.]/g, '0').replace(/[^0-9]/g, '');
    if (v.length !== 81) {
      sdSay(
        `That's ${v.length} numbers. It needs 81: nine rows of nine, with 0 or a dot for an empty square.`,
      );
      return;
    }
    sdPush();
    SDK.g = [...v].map(Number);
    SDK.f.fill(0);
    SDK.x.fill(0);
    sdStep = null;
    sdMark.clear();
    sdSel = -1;
    sdSave();
    sdSay("In the grid. Tap Next step when you're ready.");
    sdDraw();
  };
  $('sdput').onclick = () => sdLoad($('sdline').value);
  // ---- reading a Sudoku screenshot: find the grid by its thick lines, then read each square.
  // Digits look different in every app, so first the squares with the same digit are grouped by shape,
  // then each group gets the number that fits its shape best, as long as the whole grid still has exactly one answer
  let sdTpl = null;
  function sdGlyph(L, W, x0, y0, x1, y1, ink) {
    let a = 1e9,
      b = 1e9,
      c = -1,
      d = -1,
      n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        if (ink(L, y * W + x)) {
          n++;
          if (x < a) a = x;
          if (x > c) c = x;
          if (y < b) b = y;
          if (y > d) d = y;
        }
    if (n < (x1 - x0) * (y1 - y0) * 0.02 || d - b < (y1 - y0) * 0.3) return null;
    const h = d - b + 1,
      w = h * 0.75,
      cx = (a + c + 1) / 2,
      v = new Float32Array(15 * 20);
    for (let j = 0; j < 20; j++)
      for (let i = 0; i < 15; i++) {
        let s = 0,
          t = 0;
        const ya = b + (j * h) / 20,
          xa = cx - w / 2 + (i * w) / 15;
        for (let yy = 0; yy < 3; yy++)
          for (let xx = 0; xx < 3; xx++) {
            const X = Math.floor(xa + ((xx + 0.5) * w) / 45),
              Y = Math.floor(ya + ((yy + 0.5) * h) / 60);
            t++;
            if (X >= x0 && X < x1 && Y >= y0 && Y < y1 && ink(L, Y * W + X)) s++;
          }
        v[j * 15 + i] = s / t;
      }
    return v;
  }
  function sdTemplates() {
    if (sdTpl) return sdTpl;
    sdTpl = [];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 120;
    const c = cv.getContext('2d', { willReadFrequently: true });
    for (const f of [
      'Roboto',
      '"Helvetica Neue"',
      'Helvetica',
      'Arial',
      '"SF Pro Text"',
      'system-ui',
      'sans-serif',
      '"DejaVu Sans"',
    ])
      for (const wt of ['400', '500'])
        for (let d = 1; d <= 9; d++) {
          c.fillStyle = '#fff';
          c.fillRect(0, 0, 120, 120);
          c.fillStyle = '#000';
          c.font = `${wt} 80px ${f}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(String(d), 60, 62);
          const D = c.getImageData(0, 0, 120, 120).data,
            L = new Uint8Array(14400);
          for (let i = 0; i < 14400; i++) L[i] = D[i * 4];
          const v = sdGlyph(L, 120, 0, 0, 120, 120, (L, p) => L[p] < 128);
          if (v) sdTpl.push([d, v]);
        }
    return sdTpl;
  }
  const sdDist = (a, b) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
    return s / a.length;
  };
  async function sdRead(file) {
    const img = await createImageBitmap(file),
      sc = Math.min(1, 900 / img.width),
      W = Math.round(img.width * sc),
      H = Math.round(img.height * sc);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    const D = cx.getImageData(0, 0, W, H).data,
      N = W * H,
      L = new Uint8Array(N),
      B = new Uint8Array(N);
    let sum = 0,
      lit = 0;
    for (let i = 0; i < N; i++) {
      L[i] = (0.299 * D[i * 4] + 0.587 * D[i * 4 + 1] + 0.114 * D[i * 4 + 2]) | 0;
      B[i] = Math.max(0, D[i * 4 + 2] - D[i * 4]) > 50 ? 1 : 0;
      sum += L[i];
      if (L[i] > 45) lit++;
    }
    // a blocked screenshot is black all over (a dark-mode Sudoku still has its lines and digits)
    if (lit < N * 0.004) return { err: 'black' };
    const dark = sum / N < 110,
      line = dark ? p => L[p] > 85 : p => L[p] < 150;
    // the four thick lines each way, evenly spaced
    const find = (len, cnt, span) => {
      const pr = new Array(len).fill(0);
      cnt(pr);
      const mx = Math.max(...pr),
        rs = [];
      let s = -1;
      for (let k = 0; k <= len; k++) {
        const on = k < len && pr[k] > 0.75 * mx && pr[k] > 0.5 * span;
        if (on && s < 0) s = k;
        if (!on && s >= 0) {
          rs.push((s + k - 1) / 2);
          s = -1;
        }
      }
      let best = null;
      for (let a = 0; a < rs.length; a++)
        for (let b = a + 1; b < rs.length; b++) {
          const st = (rs[b] - rs[a]) / 3;
          if (st < 0.15 * W) continue;
          const q = [1, 2].map(k => rs.find(r => Math.abs(r - (rs[a] + k * st)) < 0.04 * st));
          if (q.every(v => v !== undefined) && (!best || rs[b] - rs[a] > best[1] - best[0]))
            best = [rs[a], rs[b]];
        }
      return best;
    };
    const ys = find(
      H,
      pr => {
        for (let y = 0; y < H; y++) {
          let n = 0;
          for (let x = 0; x < W; x++) if (line(y * W + x)) n++;
          pr[y] = n;
        }
      },
      W,
    );
    if (!ys) return { err: 'grid' };
    const xs = find(
      W,
      pr => {
        for (let x = 0; x < W; x++) {
          let n = 0;
          for (let y = Math.floor(ys[0]); y <= ys[1]; y++) if (line(y * W + x)) n++;
          pr[x] = n;
        }
      },
      ys[1] - ys[0],
    );
    if (!xs) return { err: 'grid' };
    const cw = (xs[1] - xs[0]) / 9,
      ch = (ys[1] - ys[0]) / 9;
    if (Math.abs(cw - ch) > 0.08 * cw) return { err: 'grid' };
    // digits: dark on a light square (or light on dark), or coloured ones the player put in
    const glyphs = [];
    for (let i = 0; i < 81; i++) {
      const x0 = Math.round(xs[0] + ((i % 9) + 0.16) * cw),
        x1 = Math.round(xs[0] + ((i % 9) + 0.84) * cw),
        y0 = Math.round(ys[0] + (((i / 9) | 0) + 0.12) * ch),
        y1 = Math.round(ys[0] + (((i / 9) | 0) + 0.88) * ch);
      const bg = [];
      for (let y = y0; y < y1; y += 3) for (let x = x0; x < x1; x += 3) bg.push(L[y * W + x]);
      bg.sort((a, b) => a - b);
      const bl = bg[bg.length >> 1];
      const v = sdGlyph(
        L,
        W,
        x0,
        y0,
        x1,
        y1,
        bl < 110 ? (L, p) => L[p] > bl + 70 : (L, p) => L[p] < bl - 70 || (B[p] && L[p] < bl - 35),
      );
      glyphs.push(v);
    }
    // group the same shapes together
    const groups = [];
    glyphs.forEach((v, i) => {
      if (!v) return;
      let g = groups.find(g => sdDist(g.v, v) < 0.09);
      if (g) g.cells.push(i);
      else groups.push({ v, cells: [i] });
    });
    // more than nine shapes: the same digit was split in two somewhere, so join the closest groups
    while (groups.length > 9) {
      let bi = 0,
        bj = 1,
        bd = 9;
      for (let i = 0; i < groups.length; i++)
        for (let j = i + 1; j < groups.length; j++) {
          const d = sdDist(groups[i].v, groups[j].v);
          if (d < bd) {
            bd = d;
            bi = i;
            bj = j;
          }
        }
      groups[bi].cells.push(...groups[bj].cells);
      groups.splice(bj, 1);
    }
    const T = sdTemplates(),
      score = groups.map(g => {
        const s = new Array(10).fill(9);
        for (const [d, t] of T) s[d] = Math.min(s[d], sdDist(g.v, t));
        return s;
      });
    // give each group a different number, best fit first, keeping the grid legal; the first full grid with exactly one answer wins
    const order = groups.map((g, k) => k).sort((a, b) => groups[b].cells.length - groups[a].cells.length),
      gr = new Array(81).fill(0);
    let best = null,
      work = 0;
    if (groups.length <= 9) {
      const lb = k => order.slice(k).reduce((t, q) => t + Math.min(...score[q].slice(1)), 0);
      const go = (k, tot, used) => {
        if (++work > 60000 || (best && tot + lb(k) >= best.tot)) return;
        if (k === order.length) {
          if (sdClash(gr).size) return;
          const [sol, n] = sdSolve(gr);
          if (sol && n === 1) best = { tot, g: gr.slice() };
          return;
        }
        const q = order[k],
          ds = [1, 2, 3, 4, 5, 6, 7, 8, 9]
            .filter(d => !((used >> d) & 1))
            .sort((a, b) => score[q][a] - score[q][b]);
        for (const d of ds) {
          for (const i of groups[q].cells) gr[i] = d;
          if (!groups[q].cells.some(i => PEERS[i].some(j => gr[j] === d)))
            go(k + 1, tot + score[q][d], used | (1 << d));
          for (const i of groups[q].cells) gr[i] = 0;
        }
      };
      go(0, 0, 0);
    }
    if (best) return { g: best.g, sure: true };
    // no legal reading: take each square's closest number, and say so
    const g = new Array(81).fill(0);
    groups.forEach((G, k) => {
      const d = score[k].indexOf(Math.min(...score[k].slice(1)), 1);
      for (const i of G.cells) g[i] = d;
    });
    const [sol, n] = sdSolve(g);
    return { g, sure: !!sol && n === 1 };
  }
  async function sdScan(f) {
    if (!f) return;
    sdSay('Reading your screenshot…');
    await new Promise(r => setTimeout(r, 30));
    try {
      const o = await sdRead(f);
      if (o.err === 'black') {
        sdSay(
          'That screenshot is all black. Some Sudoku apps block screenshots. For those, type the puzzle in: tap a square, then a number.',
        );
        return;
      }
      if (o.err) {
        sdSay(
          "Couldn't find a Sudoku grid in that picture. Use a screenshot of the whole puzzle, or type it in.",
        );
        return;
      }
      sdPush();
      SDK.g = o.g;
      SDK.f.fill(0);
      SDK.x.fill(0);
      sdStep = null;
      sdMark.clear();
      sdSel = -1;
      sdSave();
      const n = o.g.filter(Boolean).length;
      sdSay(
        o.sure
          ? `Read ${n} numbers. Check them against your game, then tap Next step. To fix one, tap its square and a number.`
          : `Read ${n} numbers, but some may be wrong: as read, the puzzle has no single answer. Check them against your game and fix any that differ.`,
      );
      sdDraw();
    } catch (e) {
      sdSay("Couldn't read that screenshot. Type the puzzle in instead.");
    }
  }
  $('sdfile').onchange = e => {
    sdScan(e.target.files[0]);
    e.target.value = '';
  };
  {
    const z = $('sddrop');
    z.ondragover = e => {
      e.preventDefault();
      z.classList.add('over');
    };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => {
      e.preventDefault();
      z.classList.remove('over');
      sdScan(e.dataTransfer.files[0]);
    };
  }

  $('sdex').onclick = () => {
    const ex = '000260701680070090190004500820100040004602900050003028009300074040050036703018000';
    $('sdline').value = ex;
    sdLoad(ex);
  };

  // left and right arrow keys move between the games
  $('mtabs').addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const t = [...$('mtabs').children],
      n = t[(t.indexOf(document.activeElement) + d + t.length) % t.length];
    e.preventDefault();
    n.focus();
    n.click();
  });
  // new visitors start on Guess word. After that, the page opens on the game used last
  $('mtabs').addEventListener('click', () => store('ww-tab', TAB));
  {
    const t = store('ww-tab');
    if ([1, 2, 3, 4, 6].includes(t)) $('m' + t).click();
    else mode(5);
  }

  // ---- installed app: works offline, and takes screenshots shared from other apps ----
  // a page left open in a tab keeps running the old version: when someone comes back to it, check whether a newer one is live and offer to reload
  // (not in a copy shown inside another page, like the one in Claude: it has no newer version to reload to, and can't be installed)
  if (self === top) {
    let last = 0,
      parts = null;
    const mine = Date.parse(document.lastModified);
    const dates = async () =>
      (
        await Promise.all(
          ['style.css', 'shapes.js', 'ocr.js', 'app.js'].map(f =>
            fetch(f, { method: 'HEAD', cache: 'no-store' }),
          ),
        )
      )
        .map(r => r.headers.get('last-modified'))
        .join();
    const look = async () => {
      if (document.hidden || !$('wnew').hidden || Date.now() - last < 3e5) return;
      last = Date.now();
      try {
        const r = await fetch('./', { method: 'HEAD', cache: 'no-store' }),
          live = Date.parse(r.headers.get('last-modified') || '');
        const now = await dates();
        parts = parts || now;
        if (r.ok && (live - mine > 6e4 || now !== parts)) $('wnew').hidden = false;
      } catch (e) {}
    };
    document.addEventListener('visibilitychange', look);
    addEventListener('pageshow', look);
    setTimeout(look, 4000);
    $('wnew').onclick = () => location.reload();
  }
  // sw.js only loads on a secure site that has it, so installing works on any address and is never offered where it can't
  if ('serviceWorker' in navigator && self === top)
    navigator.serviceWorker.register('sw.js').then(installable, () => {});
  function installable() {
    const link = (rel, href) => {
        const l = document.createElement('link');
        l.rel = rel;
        l.href = href;
        document.head.appendChild(l);
      },
      app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
      ios =
        /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    link('manifest', 'manifest.webmanifest');
    link('apple-touch-icon', 'icons/apple-180.png');
    navigator.serviceWorker.ready
      .then(r => {
        if (app) r.active.postMessage('all');
      })
      .catch(() => {});
    let ask = null;
    if (!app && ios) {
      $('wios').hidden = false;
      $('winst').hidden = false;
    }
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      ask = e;
      $('wadd').hidden = false;
      $('winst').hidden = false;
    });
    addEventListener('appinstalled', () => {
      $('winst').hidden = true;
      navigator.serviceWorker.ready.then(r => r.active.postMessage('all'));
    });
    $('wadd').onclick = () => {
      if (ask) {
        ask.prompt();
        ask = null;
        $('winst').hidden = true;
      }
    };
    // a screenshot shared to WordWise: ask which game it's from, then scan it there
    if (/[?&]shared\b/.test(location.search))
      (async () => {
        history.replaceState(null, '', location.pathname);
        const c = await caches.open('wordwise'),
          k = new URL('shared-screenshot', location.href).href,
          r = await c.match(k);
        if (!r) return;
        await c.delete(k);
        const f = await r.blob(),
          d = $('shd'),
          u = URL.createObjectURL(f),
          end = () => {
            d.close();
            URL.revokeObjectURL(u);
          };
        $('shimg').src = u;
        d.showModal();
        d.oncancel = () => URL.revokeObjectURL(u);
        $('shno').onclick = end;
        d.querySelectorAll('[data-m]').forEach(
          b =>
            (b.onclick = () => {
              const m = +b.dataset.m;
              end();
              $('m' + m).click();
              $('solve').scrollIntoView();
              ({ 1: scan, 2: slideScan, 4: dscan, 5: gwScan })[m](f);
            }),
        );
      })().catch(() => {});
  }
}
