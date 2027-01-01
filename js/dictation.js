(function () {
  const ICONS = {
    play: '<path class="f" d="M8 5l12 7-12 7z"/>', pause: '<path class="f" d="M6.5 5h3v14h-3zM14.5 5h3v14h-3z"/>',
    prev: '<path d="M6 5v14"/><path class="f" d="M19 5v14l-10-7z"/>', next: '<path d="M18 5v14"/><path class="f" d="M5 5v14l10-7z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 3.5V8h4.5"/>',
    restart: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 3.5V8h4.5"/><circle class="f" cx="12" cy="12" r="2"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    star: '<path d="M12 5v14M5.94 8.5l12.12 7M18.06 8.5l-12.12 7"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    hint: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.500-2.2 1.500-3.500A6 6 0 0 0 6 8c0 1 .2 2.2 1.500 3.500.7.7 1.3 1.500 1.500 2.500M9 18h6M10 22h4"/>',
    repeat: '<path d="M4.2 9.5A8.3 8.3 0 0 1 18.5 6.2M19.8 14.5A8.3 8.3 0 0 1 5.5 17.8M19 2.5v4h-4M5 21.5v-4h4"/>'
  };
  const cfg = { pos: null };
  try {
    const v = JSON.parse(localStorage.getItem('welp-dict'));
    if (v && Array.isArray(v.pos)) cfg.pos = v.pos;
    if (v) { cfg.more = v.more; cfg.flip = v.flip === true; if (Array.isArray(v.rows)) cfg.rows = v.rows; cfg.set = v.set; cfg.draft = v.draft; cfg.level = v.level; cfg.prog = v.prog; cfg.err = v.err; cfg.done = v.done; cfg.redo = v.redo; if (typeof v.open === 'string') cfg.open = v.open; }
  } catch (e) {}
  const save = () => { try { localStorage.setItem('welp-dict', JSON.stringify(cfg)); } catch (e) {} };
  let root = null, lang = 'en', touch = false;
  const slots = [];
  const GRIP = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="5" r="1.7"/><circle cx="15" cy="5" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="19" r="1.7"/><circle cx="15" cy="19" r="1.7"/></svg>';

  const side = document.createElement('div'); side.className = 'dz-side';
  let level = typeof cfg.level === 'string' ? cfg.level : '';
  const FOLDERS = [['dictWords', 'Words'], ['dictNumbers', 'Numbers'], ['dictPhrases', 'Phrases'], ['dictDialogues', 'Dialogues'], ['dictTexts', 'Mini-Texts'], ['dictRiddles', 'Riddles'], ['dictSpelling', 'Spelling Traps'], ['dictIrregular', 'Irregular Verbs'], ['dictPhrasal', 'Phrasal Verbs'], ['dictIdioms', 'Idioms and Slang']];
  const s = (k, en) => ((window.WELP_STRINGS && window.WELP_STRINGS.home) || {})[k] || en;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  let cuts = 0;
  const icon = (n, off) => {
    if (!off) return `<svg viewBox="0 0 24 24" class="dz-i">${ICONS[n]}</svg>`;
    const id = `dz-cut${++cuts}`, slash = 'M4 3l16 18';
    return `<svg viewBox="0 0 24 24" class="dz-i"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none"/><path d="${slash}" stroke="#000" stroke-width="5"/></mask><g mask="url(#${id})">${ICONS[n]}</g><path d="${slash}"/></svg>`;
  };
  const clock = t => { const n = Math.floor(t) || 0, p = v => String(v).padStart(2, '0'); return `${p(Math.floor(n / 60))}:${p(n % 60)}`; };
  const btn = (cls, html, fn) => { const b = el('button', cls); b.type = 'button'; b.innerHTML = html; b.addEventListener('click', fn); return b; };
  const tr = (id, i) => (lang !== 'en' && window.WELP_DICT_TR && window.WELP_DICT_TR[id] && window.WELP_DICT_TR[id][i]) || '';
  const norm = w => w.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']/gu, '');
  const words = t => t.trim().split(/\s+/).filter(w => norm(w));

  function matched(typed, target) {
    const keys = w => [...w].map((c, i) => [norm(c), i]).filter(x => x[0]);
    const a = keys(typed), b = keys(target);
    const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = a[i][0] === b[j][0] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
    const hit = new Set();
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
      if (a[i][0] === b[j][0]) { hit.add(b[j][1]); i++; j++; }
      else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++;
    }
    return hit;
  }

  function align(target, typed) {
    const cost = (w, o) => {
      const x = norm(w), y = norm(o);
      return x === y ? 0 : 1 + 2 * (1 - matched(x, y).size / Math.max(x.length, y.length));
    };
    const m = Array.from({ length: target.length + 1 }, () => new Array(typed.length + 1).fill(0));
    for (let i = target.length; i >= 0; i--) for (let j = typed.length; j >= 0; j--) {
      if (j === typed.length) continue;
      if (i === target.length) { m[i][j] = 3.5 + m[i][j + 1]; continue; }
      m[i][j] = Math.min(cost(target[i], typed[j]) + m[i + 1][j + 1], 1 + m[i + 1][j], 3.5 + m[i][j + 1]);
    }
    const ops = [];
    for (let i = 0, j = 0; i < target.length || j < typed.length;) {
      if (j === typed.length) ops.push({ w: target[i++], rest: true });
      else if (i === target.length) ops.push({ own: typed[j++] });
      else if (m[i][j] === cost(target[i], typed[j]) + m[i + 1][j + 1]) ops.push({ w: target[i++], own: typed[j++] });
      else if (m[i][j] === 1 + m[i + 1][j]) ops.push({ w: target[i++] });
      else ops.push({ own: typed[j++] });
    }
    return ops;
  }

  const right = x => x.w !== undefined && x.own !== undefined && norm(x.w) === norm(x.own);

  function drop(n) {
    const p = slots[n];
    if (!p) return;
    cancelAnimationFrame(p.frame);
    if (p.halt) p.halt();
    p.a.pause(); p.a.onended = p.a.onplay = p.a.onpause = p.a.onloadedmetadata = p.a.ontimeupdate = null;
    slots[n] = null;
  }

  const stop = () => slots.forEach((p, n) => drop(n));

  function load(src, done) {
    const x = document.createElement('script'); x.src = src; x.onload = done; x.onerror = done; document.head.appendChild(x);
  }

  let offered = null;
  const from = lesson => {
    const solved = (cfg.prog || {})[lesson.id] || [];
    return Math.max(0, lesson.parts.findIndex((x, i) => !solved.includes(i)));
  };

  function same(win, lesson) {
    if (win.lessonId !== lesson.id || (cfg.done || {})[lesson.id]) return false;
    offered = null;
    win.classList.remove('blink'); void win.offsetWidth; win.classList.add('blink');
    return true;
  }

  function ready(lesson, done) {
    if (!lesson || lesson.parts) return done();
    const id = lesson.id;
    const finish = () => {
      const text = (window.WELP_DICT_TEXT || {})[id];
      if (text) lesson.parts = text.map((t, i) => [t, `audio/dictations/${id}/${String(i + 1).padStart(2, '0')}.mp3`]);
      done();
    };
    load(`dictation/${id}.js`, () => {
      if (lang === 'uk') load(`i18n/dictation/uk/${id}.js`, finish);
      else finish();
    });
  }

  function open(body) {
    stop(); lang = 'en';
    try { const v = JSON.parse(localStorage.getItem('welp-lang')); if (v && /^[a-z]{2}$/.test(v.code)) lang = v.code; } catch (e) {}
    body.textContent = '';
    root = el('div', 'dz'); body.appendChild(root);
    const box = root;
    const go = () => { if (box === root && box.isConnected) resume(); };
    if (window.WELP_DICT) go(); else load('dictation/data.js', go);
  }

  const relist = () => list(window.WELP_DICT.find(x => x.id === (cfg.pos || [])[0]) || blank());

  function list(current) {
    const dock = side.parentElement, top = dock ? dock.scrollTop : 0;
    side.textContent = '';
    const bar = el('div', 'dz-levels');
    ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].forEach(l => {
      const b = btn('dz-level', l, () => { level = level === l ? '' : l; cfg.level = level; save(); list(current); });
      b.setAttribute('aria-pressed', String(level === l)); bar.appendChild(b);
    });
    side.appendChild(bar);
    const open = cfg.open === undefined ? current.folder : cfg.open;
    FOLDERS.forEach(([key, name], n) => {
      const head = btn('dz-lesson', '', () => { cfg.open = open === key ? '' : key; save(); list(current); });
      head.textContent = `${n + 1}. ${s(key, name)}`;
      head.setAttribute('aria-expanded', String(open === key));
      side.appendChild(head);
      if (open !== key) return;
      window.WELP_DICT.filter(x => x.folder === key).forEach((x, k) => {
        if (level && x.level && x.level !== level) return;
        const b = btn('dz-item', '', () => ready(x, () => { if (x.parts && !same(root.firstChild, x)) { offered = x.id; swap(root.firstChild, 0, x, from(x)); } }));
        draggable(b, x.id);
        b.appendChild(el('span', '', `${num(k)} ${x.title}`));
        const end = el('span', 'dz-end');
        if ((cfg.done || {})[x.id]) {
          const bad = Object.keys((cfg.err || {})[x.id] || {}).length;
          if (bad) end.appendChild(el('span', 'dz-bad', String(bad)));
          else end.insertAdjacentHTML('beforeend', '<svg class="ico dz-thumb"><use href="#i-thumb"/></svg>');
        }
        if (x.level) end.appendChild(el('span', 'dz-lv', x.level));
        b.appendChild(end);
        if (x === current) b.setAttribute('aria-current', 'true');
        side.appendChild(b);
      });
    });
    if (dock) dock.scrollTop = top;
  }

  function resume() {
    const [id, index] = cfg.pos || [];
    const box = root, saved = [id, ...['l', 'r', 'big'].map(k => Array.isArray(more()[k]) && more()[k][0])];
    let left = saved.length;
    const show = () => {
      if (--left || box !== root || !box.isConnected) return;
      const lesson = find(id);
      if (lesson && lesson.parts) player(lesson, lesson.parts[index] ? index : 0);
      else player(blank(), 0);
    };
    saved.forEach(x => ready(x ? find(x) : null, show));
  }

  function player(lesson, index) {
    const typing = document.activeElement && root.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA';
    stop(); root.textContent = '';
    const top = pane(lesson, index, 0);
    top.dataset.row = 'main';
    root.append(top, zone());
    arrange();
    if (typing) root.querySelector('textarea').focus();
  }

  const num = i => String(i + 1).padStart(3, '0');

  const blank = () => ({ id: '', empty: true, folder: '', parts: [['', '']] });

  const find = id => (id ? window.WELP_DICT.find(x => x.id === id) : blank());

  const more = () => cfg.more || (cfg.more = {});

  const keyOf = slot => (slot === 2 ? 'r' : more().big ? 'big' : 'l');

  const saved = key => {
    const [id, index] = Array.isArray(more()[key]) ? more()[key] : ['', 0];
    const lesson = find(id);
    return lesson && lesson.parts && lesson.parts[index] ? [lesson, index] : [blank(), 0];
  };

  function swap(win, slot, lesson, index) {
    const typing = win.contains(document.activeElement) && document.activeElement.matches('textarea, .dz-mine');
    drop(slot);
    const fresh = pane(lesson, index, slot);
    Object.assign(fresh.dataset, win.dataset);
    fresh.style.order = win.style.order;
    win.replaceWith(fresh);
    if (typing) fresh.querySelector('textarea').focus();
    return fresh;
  }

  function draggable(node, id) {
    node.classList.add('dz-drag');
    let moved = false;
    node.addEventListener('click', e => { if (moved) e.stopImmediatePropagation(); moved = false; }, true);
    node.addEventListener('pointerdown', e => {
      moved = false;
      if (e.button > 0) return;
      let ghost = null, warn = null;
      const under = ev => {
        const hit = document.elementFromPoint(ev.clientX, ev.clientY);
        return hit && hit.closest('.dz-win, .dz-add');
      };
      const busy = box => {
        const half = box && box.dataset.half, to = find(id);
        if (!half || !to || short(to)) return null;
        const other = half === 'l' ? 'r' : 'l';
        return more()[other] ? root.querySelector(`[data-half="${other}"] .dz-x`) : null;
      };
      const signal = x => {
        if (x === warn) return;
        if (warn) warn.classList.remove('full');
        warn = x;
        if (x) x.classList.add('full');
        ghost.classList.toggle('hot', !!x);
      };
      const follow = ev => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return;
          moved = true;
          ghost = el('div', 'dz dz-side dz-ghost');
          ghost.style.width = node.offsetWidth + 'px';
          ghost.appendChild(node.cloneNode(true));
          document.body.appendChild(ghost);
          document.body.classList.add('dnd');
        }
        ghost.style.transform = `translate(${ev.clientX - ghost.offsetWidth / 2}px, ${ev.clientY - ghost.offsetHeight / 2}px)`;
        signal(busy(under(ev)));
      };
      const end = ev => {
        window.removeEventListener('pointermove', follow);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (!ghost) return;
        ghost.remove();
        document.body.classList.remove('dnd');
        const box = ev.type === 'pointerup' && under(ev), to = find(id), no = busy(box);
        if (warn && !no) warn.classList.remove('full');
        if (no) { no.classList.add('full'); setTimeout(() => no.classList.remove('full'), 2800); return; }
        if (box && box.dzDrop && to) ready(to, () => { if (box.isConnected && to.parts) { offered = to.id; box.dzDrop(to); } });
      };
      window.addEventListener('pointermove', follow);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
  }

  const tag = (node, key, value) => { node.dataset[key] = value; return node; };

  const rows = () => {
    const list = (cfg.rows || []).filter(x => x === 'main' || x === 'pair' || x === 'big');
    ['main', 'pair', 'big'].forEach(x => { if (!list.includes(x)) list.push(x); });
    return list;
  };

  function arrange() {
    const order = rows();
    root.querySelectorAll('[data-row]').forEach(n => { n.style.order = order.indexOf(n.dataset.row); });
    root.querySelectorAll('[data-half]').forEach(n => { n.style.order = (n.dataset.half === 'r') !== !!cfg.flip ? 1 : 0; });
  }

  function carry(e, item) {
    if (e.button > 0) return;
    e.preventDefault();
    const start = item.getBoundingClientRect(), gx = e.clientX - start.left, gy = e.clientY - start.top;
    const unit = item.dataset.half ? item.parentElement : item;
    const put = (x, y) => {
      item.style.transform = '';
      const r = item.getBoundingClientRect();
      item.style.transform = `translate(${x - gx - r.left}px, ${y - gy - r.top}px)`;
    };
    let dx = 0, dy = 0, lx = e.clientX, ly = e.clientY;
    const glide = change => {
      const nodes = [...root.querySelectorAll('[data-row], [data-half]')].filter(n => !n.contains(item) && !(n.dataset.half && !n.parentElement.contains(item)));
      const old = nodes.map(n => n.getBoundingClientRect());
      change(); arrange();
      nodes.forEach((n, i) => {
        n.getAnimations().forEach(x => x.cancel());
        const r = n.getBoundingClientRect(), mx = old[i].left - r.left, my = old[i].top - r.top;
        if (mx || my) n.animate([{ transform: `translate(${mx}px, ${my}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
      });
    };
    const heading = (last, now, dir) => (now > last ? 1 : now < last ? -1 : dir);
    const follow = ev => {
      const x = ev.clientX, y = ev.clientY;
      dx = heading(lx, x, dx); dy = heading(ly, y, dy); lx = x; ly = y;
      put(x, y);
      const me = item.getBoundingClientRect();
      const other = item.dataset.half && [...unit.children].find(n => n !== item);
      if (other) {
        const q = other.getBoundingClientRect(), level = Math.abs(me.top - q.top) < q.height / 2;
        const right = item.style.order === '0';
        if (level && (right ? dx > 0 && me.right > q.left + q.width / 4 : dx < 0 && me.left < q.right - q.width / 4)) {
          glide(() => { cfg.flip = !cfg.flip; }); put(x, y);
          return;
        }
      }
      const order = rows(), from = order.indexOf(unit.dataset.row);
      const to = from + dy;
      const row = n => root.querySelector(`[data-row="${order[n]}"]`);
      const next = dy && (row(to) || row(to + dy));
      if (!next) return;
      const q = next.getBoundingClientRect(), part = Math.min(q.height, me.height) / 4;
      if (dy > 0 ? me.bottom < q.top + part : me.top > q.bottom - part) return;
      glide(() => {
        order.splice(order.indexOf(next.dataset.row), 0, order.splice(from, 1)[0]);
        cfg.rows = order;
      });
      put(x, y);
    };
    const end = () => {
      item.classList.remove('dz-moving'); item.style.transform = '';
      document.body.classList.remove('dnd');
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      save();
    };
    item.classList.add('dz-moving');
    document.body.classList.add('dnd');
    window.addEventListener('pointermove', follow);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  const short = lesson => lesson.folder === 'dictWords' || lesson.folder === 'dictIrregular' || lesson.folder === 'dictRiddles';

  function widen(key, to) {
    const m = more();
    if (short(to) || key === 'big' || m[key === 'l' ? 'r' : 'l']) return false;
    drop(1); drop(2);
    if (cfg.set) delete cfg.set[key];
    if (cfg.draft) delete cfg.draft[key];
    m.l = m.r = false; m.big = [to.id, from(to)]; save();
    root.querySelector('.dz-zone').replaceWith(zone());
    arrange();
    return true;
  }

  function adder(key, cls) {
    const fill = value => {
      more()[key] = value; save();
      if (key !== 'big' && b.parentElement.querySelector('.dz-win')) {
        b.replaceWith(tag(pane(...saved(key), key === 'r' ? 2 : 1), 'half', key));
      } else b.closest('.dz-zone').replaceWith(zone());
      arrange();
    };
    const b = btn('dz-add' + cls, '', () => fill(true));
    if (key !== 'big') tag(b, 'half', key);
    b.dzDrop = to => { if (!widen(key, to)) fill([to.id, from(to)]); };
    return b;
  }

  function zone() {
    const box = el('div', 'dz-zone'), m = more();
    if (m.big) box.append(tag(pane(...saved('big'), 1), 'row', 'big'));
    else {
      const row = tag(el('div', 'dz-pair'), 'row', 'pair');
      row.append(m.l ? tag(pane(...saved('l'), 1), 'half', 'l') : adder('l', ''), m.r ? tag(pane(...saved('r'), 2), 'half', 'r') : adder('r', ''));
      box.append(row);
      if (!m.l && !m.r) row.append(adder('big', ' dz-add-big'));
    }
    return box;
  }

  function close(slot, win) {
    drop(slot);
    const m = more(), key = keyOf(slot);
    m[key] = false; if (cfg.set) delete cfg.set[key]; if (cfg.draft) delete cfg.draft[key]; save();
    if (m.l || m.r) win.replaceWith(adder(key, ''));
    else win.closest('.dz-zone').replaceWith(zone());
    arrange();
  }

  function pane(lesson, index, slot) {
    if (slot) more()[keyOf(slot)] = [lesson.id, index]; else cfg.pos = [lesson.id, index];
    save();
    if (!slot) list(lesson);
    const [text, src] = lesson.parts[index];

    const win = el('div', 'dz-win'), box = el('div', 'dz-box'), edit = el('div', 'dz-edit');
    const input = el('textarea'); input.rows = 3; input.placeholder = lesson.empty ? s('builderDrop', 'Drag here') : s('dictPh', 'Type what you hear…');
    input.readOnly = !!lesson.empty;
    input.setAttribute('autocomplete', 'off'); input.setAttribute('autocorrect', 'off'); input.setAttribute('autocapitalize', 'off'); input.setAttribute('enterkeyhint', 'done'); input.spellcheck = false;
    const view = el('div', 'dz-view'); view.setAttribute('aria-live', 'polite');
    const note = el('div', 'dz-tr');
    const place = window.WELP_DICT.filter(x => x.folder === lesson.folder).indexOf(lesson);
    const head = el('div', 'dz-head');
    const grip = el('span', 'dz-grip');
    grip.innerHTML = GRIP;
    head.addEventListener('pointerdown', e => { if (!e.target.closest('.dz-x')) carry(e, win); });
    head.append(grip, el('span', 'dz-name', lesson.empty ? '' : `${num(place)} ${lesson.title}`));
    if (slot) head.append(btn('dz-x', icon('close'), () => close(slot, win)));
    edit.append(input, view); box.append(head, edit); win.appendChild(box);

    let solved = false, misses = 0, failed = null, fixing = false, marks = [];
    const given = new Map();
    const show = (word, at) => {
      const g = given.get(at);
      if (!g || g.word !== word) { view.append(word); return; }
      let box = null;
      [...word].forEach((c, k) => {
        if (!g.got.has(k)) { box = null; view.append(c); return; }
        if (!box) { box = el('span', 'dz-got'); view.append(box); }
        box.textContent += c;
      });
    };
    const pick = spot => {
      let a = spot.a, b = spot.b;
      if (spot.slot) {
        const v = input.value, pre = a && !/\s/.test(v[a - 1]) ? ' ' : '', post = a < v.length && !/\s/.test(v[a]) ? ' ' : '';
        input.value = v.slice(0, a) + pre + post + v.slice(a);
        a += pre.length; b = a;
        keep();
      }
      input.setSelectionRange(b, b);
      view.querySelectorAll('.dz-cur').forEach(n => n.remove());
      marks.forEach(x => x.node.classList.remove('dz-now'));
      if (spot.slot) spot.node.classList.add('dz-now');
      else spot.node.append(el('span', 'dz-cur'));
    };
    const advance = () => {
      const left = redo(), to = left.find(i => i > index) ?? left[0];
      if (over || next.disabled) { finish(); return; }
      jump(lesson, to !== undefined && to !== index ? to : index + 1);
    };
    const finish = () => {
      if (edit.querySelector('.dz-ask')) return;
      const kept = input.value, hinted = input.placeholder, bad = Object.keys((cfg.err || {})[lesson.id] || {}).length;
      const ask = el('div', 'dz-ask');
      const close = () => {
        if (!ask.isConnected) return;
        ask.remove(); input.readOnly = false; input.placeholder = hinted; input.value = kept;
        check(true, true);
      };
      const again = btn('dz-again', '', restart);
      again.innerHTML = icon('restart');
      again.append(s('dictRestart', 'Start over'));
      ask.append(again);
      if (bad) ask.append(btn('dz-fix', `${s('dictFix', 'Fix mistakes')} ${bad} / ${count}`, repair));
      if ((cfg.done || {})[lesson.id]) ask.append(btn('dz-go', `${s('dictFinish', 'Completed')} ${count} / ${count}`, close));
      else ask.append(btn('dz-go', `${s('dictResume', 'Continue')} ${from(lesson) + 1} / ${count}`, () => jump(lesson, from(lesson))));
      clear(); input.value = ''; input.placeholder = ''; input.readOnly = true;
      edit.scrollTop = 0;
      edit.appendChild(ask);
      bar.querySelectorAll('.dz-btns .dz-btn').forEach(n => n.addEventListener('click', close, true));
    };
    let peek = null;
    const translate = () => {
      note.textContent = ''; peek = null;
      const ours = tr(lesson.id, index);
      if (!ours) return;
      if (!opt.hide) { note.textContent = ours; return; }
      const mine = el('input', 'dz-mine'), answer = el('div');
      mine.placeholder = s('dictTranslate', 'Translate…');
      mine.setAttribute('autocomplete', 'off');
      peek = () => {
        if (answer.textContent) return false;
        answer.textContent = ours;
        edit.scrollTop = edit.scrollHeight;
        return true;
      };
      mine.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.repeat) return;
        e.preventDefault();
        if (!mine.value.trim() || !peek()) advance();
      });
      note.append(mine, answer);
      if (!touch) { mine.focus({ preventScroll: true }); edit.scrollTop = edit.scrollHeight; }
    };
    const faults = el('span', 'dz-errs');
    const tally = () => {
      const n = Object.values((cfg.err || {})[lesson.id] || {}).reduce((sum, x) => sum + x.length, 0);
      faults.textContent = n ? `${s('dictErrors', 'Mistakes')}: ${n}` : '';
    };
    const redo = () => (cfg.redo || {})[lesson.id] || [], tried = new Set();
    let over = false;
    const fail = found => {
      if (!lesson.id || !found.length) return;
      found.forEach(x => tried.add(x));
      const err = cfg.err || (cfg.err = {}), lines = err[lesson.id] || (err[lesson.id] = {}), all = new Set(lines[index]), had = all.size;
      found.forEach(x => all.add(x));
      if (all.size === had) return;
      lines[index] = [...all];
      save(); tally(); relist();
    };
    const fixed = () => {
      const lines = (cfg.err || {})[lesson.id] || {}, left = redo().filter(i => i !== index);
      if (tried.size) lines[index] = [...tried];
      else delete lines[index];
      if (left.length) cfg.redo[lesson.id] = left;
      else { delete cfg.redo[lesson.id]; over = true; }
      save(); tally(); relist();
    };
    const replay = to => {
      delete drafts[key]; save();
      swap(win, slot, lesson, to);
      relist();
    };
    const restart = () => {
      [cfg.prog, cfg.err, cfg.done, cfg.redo].forEach(x => { if (x) delete x[lesson.id]; });
      replay(0);
    };
    const repair = () => {
      const lines = Object.keys(cfg.err[lesson.id]).map(Number).sort((x, y) => x - y);
      (cfg.redo || (cfg.redo = {}))[lesson.id] = lines;
      replay(lines[0]);
    };
    const clear = () => { view.textContent = ''; note.textContent = ''; solved = false; win.classList.remove('dz-checked', 'dz-typing', 'dz-missed'); };
    const check = (silent, stay) => {
      const typed = words(input.value);
      if (!typed.length) {
        if (silent) { fixing = false; clear(); veil(); }
        return;
      }
      clear();
      const ops = align(words(text), typed);
      win.classList.add('dz-checked');
      if (ops.every(right)) {
        fixing = false;
        solved = true;
        const prog = cfg.prog || (cfg.prog = {}), lines = prog[lesson.id] || (prog[lesson.id] = []);
        const fresh = !lines.includes(index);
        if (fresh) lines.push(index);
        const ended = lines.length >= count && !(cfg.done || {})[lesson.id];
        if (ended) (cfg.done || (cfg.done = {}))[lesson.id] = true;
        if (lesson.id && (fresh || ended)) { save(); relist(); }
        if (redo().includes(index)) fixed();
        ops.forEach((x, i) => { if (i) view.append(' '); show(x.w, i); });
        view.append(' ');
        view.insertAdjacentHTML('beforeend', '<svg class="ico dz-thumb"><use href="#i-thumb"/></svg>');
        view.append(note);
        translate();
        return;
      }
      if (!silent) {
        let n = 0;
        fail(ops.flatMap(x => {
          if (x.w === undefined) return [-1 - n];
          const at = n++;
          return right(x) || x.rest ? [] : [at];
        }));
      }
      const attempt = typed.map(norm).join(' ');
      if (!silent && attempt !== failed) { misses++; failed = attempt; }
      if (misses > 1) win.classList.add('dz-missed');
      const wrong = ops.some(x => !x.rest && !right(x));
      const letter = /[\p{L}\p{N}'’‘]/u;
      const tokens = [...input.value.matchAll(/\S+/g)].filter(m => norm(m[0])), spots = [];
      const bad = (a, b, content, slot) => {
        const node = el('u', '', content);
        spots.push({ node, a, b, slot });
        return node;
      };
      let j = 0;
      ops.forEach((x, i) => {
        const token = x.own === undefined ? null : tokens[j++], here = token ? token.index : tokens[j]?.index ?? input.value.length;
        if (i) view.append(' ');
        if (right(x)) { show(x.w, j - 1); return; }
        const w = x.w || '', own = x.own || '';
        const head = w.match(/^[^\p{L}\p{N}'’‘]*/u)[0], tail = w.slice(head.length).match(/[^\p{L}\p{N}'’‘]*$/u)[0];
        const stars = w.slice(head.length, w.length - tail.length).replace(/[\p{L}\p{N}]/gu, '*');
        let node;
        if (x.w === undefined) node = bad(here, here + own.length, own);
        else if (!own) {
          if (x.rest && (wrong || ops[i - 1]?.rest)) { view.append(w.replace(/[\p{L}\p{N}]/gu, '*')); return; }
          node = x.rest ? el('u', '', stars) : bad(here, here, stars, true);
        } else {
          const chars = [...own], first = chars.findIndex(c => letter.test(c)), end = chars.reduce((last, c, k) => (letter.test(c) ? k : last), -1);
          const a = here + chars.slice(0, first).join('').length, typedWord = chars.slice(first, end + 1).join('');
          node = bad(a, a + typedWord.length, typedWord);
        }
        view.append(head, node, tail);
      });
      fixing = !touch && spots.length > 0;
      marks = spots;
      if (fixing) {
        const c = silent ? input.selectionStart : 0, v = input.value;
        const start = v.slice(0, Math.max(0, c - 1)).search(/\S*$/), end = c + v.slice(c).search(/\s|$/);
        const at = input.selectionStart, own = silent && !stay && spots.find(x => !x.slot && at > x.a && at <= x.b);
        if (own) {
          const value = own.node.textContent;
          own.node.textContent = value.slice(0, at - own.a);
          own.node.append(el('span', 'dz-cur'), value.slice(at - own.a));
        } else pick((silent && (spots.find(x => x.a >= start && x.a <= end) || spots.find(x => x.a >= c))) || spots[0]);
      }
      else if (!spots.length) {
        if (!/\s$/.test(input.value)) input.value += ' ';
        input.setSelectionRange(input.value.length, input.value.length);
        keep();
        if (silent && !stay) { clear(); veil(); }
      }
    };

    const key = slot ? keyOf(slot) : 'main', sets = cfg.set || (cfg.set = {}), was = sets[key] || {};
    const opt = sets[key] = { repeat: Math.min(3, Number(was.repeat) || 0), gap: Math.min(15, Math.max(1, Number(was.gap) || 1)), hide: was.hide === true, stars: was.stars !== false };
    const a = new Audio(), me = slots[slot] = { a, frame: 0 };
    a.preload = 'metadata';
    if (src) a.src = src;

    const drafts = cfg.draft || (cfg.draft = {}), draft = drafts[key];
    const mine = Array.isArray(draft) && draft[0] === lesson.id && draft[1] === index;
    let heard = mine && draft[3] === true;
    if (mine) {
      input.value = String(draft[2]);
      (Array.isArray(draft[4]) ? draft[4] : []).forEach(([at, word, got]) => given.set(at, { word, got: new Set(got) }));
    }
    else delete drafts[key];
    const keep = () => { drafts[key] = [lesson.id, index, input.value, heard, [...given].map(([at, g]) => [at, g.word, [...g.got]])]; save(); };
    const veil = () => {
      if (win.classList.contains('dz-checked')) return;
      const on = opt.stars && heard;
      win.classList.toggle('dz-typing', on);
      view.textContent = '';
      if (!on) return;
      const typed = words(input.value), left = input.value.slice(0, input.selectionStart), inside = /\S$/.test(left) && norm(left.split(/\s+/).pop());
      const at = words(left).length - (inside ? 1 : 0), letter = /[\p{L}\p{N}'’‘]/u;
      const spot = inside ? [...left.split(/\s+/).pop()].filter(c => letter.test(c)).length : 0;
      const marked = inside ? left.split(/\s+/).pop().match(/[^\p{L}\p{N}'’‘]*$/u)[0] : '';
      let w = 0, mark = null;
      text.split(/(\s+)/).forEach(part => {
        if (!norm(part)) {
          view.append(part);
          return;
        }
        const own = [...(typed[w] || '')].filter(c => letter.test(c)), chars = [...part];
        const end = chars.reduce((last, c, i) => (letter.test(c) ? i : last), -1);
        let n = 0, skip = 0;
        if (w === at) while (skip < marked.length && chars[end + 1 + skip] === marked[skip]) skip++;
        chars.forEach((c, i) => {
          if (!letter.test(c)) {
            view.append(c);
            if (skip && i === end + skip) { mark = el('span', 'dz-cur'); view.append(mark); }
            return;
          }
          const got = own[n], cell = el('span', got ? '' : 's', got || (/['’‘]/.test(c) ? c : '*'));
          if (w === at && n === spot) { mark = el('span', 'dz-cur'); view.append(mark); }
          view.append(cell);
          n++;
          if (i !== end) return;
          const cut = w === at && !skip && spot >= n ? spot - n : -1, extra = own.slice(n);
          if (cut < 0) { if (extra.length) view.append(extra.join('')); return; }
          mark = el('span', 'dz-cur');
          view.append(extra.slice(0, cut).join(''), mark, extra.slice(cut).join(''));
        });
        w++;
      });
      if (typed.length > w) view.append(' ' + typed.slice(w).join(' '));
      if (mark) {
        const m = mark.getBoundingClientRect(), b = edit.getBoundingClientRect();
        if (m.bottom > b.bottom) edit.scrollTop += m.bottom - b.bottom + 8;
        else if (m.top < b.top) edit.scrollTop -= b.top - m.top + 8;
      }
    };
    const count = lesson.parts.length, last = index === count - 1;
    const jump = (to, n) => swap(win, slot, to, n).querySelector('.dz-play').click();
    win.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
    win.addEventListener('mousedown', e => { if (win.contains(document.activeElement) && !e.target.closest('textarea, input')) e.preventDefault(); });
    win.addEventListener('click', e => { if (!touch && !e.target.closest('.dz-x, textarea, input')) (note.querySelector('input') || input).focus({ preventScroll: true }); });
    win.dzDrop = to => { if (!same(win, to) && (!slot || !widen(keyOf(slot), to))) swap(win, slot, to, from(to)); };
    win.lessonId = lesson.id;
    head.addEventListener('animationend', () => win.classList.remove('blink'));

    const bar = el('div', 'dz-bar'), line = el('div', 'dz-line'), seek = el('input', 'dz-seek');
    const number = el('div', 'dz-count', lesson.empty ? '0 / 0' : `${index + 1} / ${count}${lesson.level ? ' · ' + lesson.level : ''}`), total = el('span', '', clock(0));
    seek.type = 'range'; seek.min = 0; seek.max = 1; seek.step = 'any'; seek.value = 0;
    tally();
    const corner = el('div', 'dz-tally');
    corner.append(faults);
    edit.after(corner);
    line.append(number, seek, total);

    const draw = () => {
      const t = a.currentTime, len = a.duration || 0;
      seek.value = len ? t / len : 0;
      seek.style.setProperty('--p', 100 * seek.value + '%');
    };
    const tick = () => { if (slots[slot] !== me || a.paused) return; draw(); me.frame = requestAnimationFrame(tick); };
    const play = () => { a.play().catch(() => {}); };
    let done = 0, wait = 0;
    const halt = () => {
      if (!wait) return;
      clearTimeout(wait); wait = 0;
      playBtn.innerHTML = icon('play');
    };
    me.halt = halt;
    const playBtn = btn('dz-play', icon('play'), () => {
      if (wait) { halt(); done = 0; return; }
      if (a.paused) play(); else a.pause();
    });
    a.onloadedmetadata = () => { total.textContent = clock(Math.ceil(a.duration)); };
    a.onplay = () => { halt(); slots.forEach(p => { if (p && p !== me) { if (p.halt) p.halt(); p.a.pause(); } }); playBtn.innerHTML = icon('pause'); cancelAnimationFrame(me.frame); tick(); };
    a.onpause = () => { playBtn.innerHTML = icon('play'); draw(); };
    a.ontimeupdate = draw;
    a.onended = () => {
      heard = true; keep(); veil();
      if (done >= opt.repeat) { done = 0; return; }
      done++;
      playBtn.innerHTML = icon('pause');
      wait = setTimeout(() => { wait = 0; play(); }, opt.gap * 1000);
    };
    seek.addEventListener('input', () => { halt(); if (a.duration) { a.currentTime = seek.value * a.duration; draw(); } });

    const prev = btn('dz-btn', icon('prev'), () => jump(lesson, index - 1));
    const next = btn('dz-btn', icon('next'), () => jump(lesson, index + 1));
    prev.disabled = index === 0;
    next.disabled = last;
    const repeat = btn('dz-btn', '', () => { opt.repeat = (opt.repeat + 1) % 4; save(); paint(); });
    const paint = () => {
      repeat.innerHTML = icon('repeat', !opt.repeat);
      if (opt.repeat) repeat.firstChild.insertAdjacentHTML('beforeend', `<text x="12" y="12" dy=".36em">${opt.repeat}</text>`);
      if (opt.repeat) repeat.appendChild(el('span', 'dz-gap', String(opt.gap)));
      else halt();
      repeat.setAttribute('aria-pressed', String(!!opt.repeat));
    };
    paint();
    repeat.classList.add('dz-repeat');
    const setGap = value => {
      const gap = Math.min(15, Math.max(1, value));
      if (gap === opt.gap) return;
      opt.gap = gap; save(); paint();
    };
    repeat.addEventListener('wheel', e => {
      if (!opt.repeat || !e.deltaY) return;
      e.preventDefault();
      setGap(opt.gap + (e.deltaY < 0 ? 1 : -1));
    }, { passive: false });
    let slid = false;
    repeat.addEventListener('click', e => { if (slid) e.stopImmediatePropagation(); slid = false; }, true);
    repeat.addEventListener('pointerdown', e => {
      slid = false;
      if (!opt.repeat || e.button > 0) return;
      const from = opt.gap;
      const follow = ev => {
        const steps = Math.trunc((ev.clientX - e.clientX) / 10);
        if (steps) slid = true;
        if (slid) setGap(from + steps);
      };
      const end = () => {
        window.removeEventListener('pointermove', follow);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
      };
      window.addEventListener('pointermove', follow);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });

    const hint = () => {
      const ops = align(words(text), words(input.value));
      const at = ops.findIndex(x => !right(x));
      if (at >= 0) {
        const x = ops[at], place = ops.slice(0, at).filter(o => o.w !== undefined).length;
        fail([x.w === undefined ? -1 - place : place]);
        if (x.w === undefined) ops.splice(at, 1);
        else {
          const known = matched(x.own || '', x.w), got = new Set([...x.w].map((c, k) => k).filter(k => norm([...x.w][k]) && !known.has(k)));
          x.own = x.w;
          given.set(ops.slice(0, at).filter(o => o.own !== undefined).length, { word: x.w, got });
        }
      }
      fixing = false;
      clear();
      const out = ops.filter(x => x.own !== undefined);
      input.value = out.map(x => (right(x) ? x.w : x.own)).join(' ') + (out.length && ops.some(x => x.own === undefined) ? ' ' : '');
      if (!touch) input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      keep(); misses = 1; check(true, true);
    };
    const reset = () => { fixing = false; given.clear(); clear(); input.value = ''; heard = false; misses = 0; failed = null; keep(); veil(); done = 0; halt(); a.pause(); a.currentTime = 0; draw(); if (!touch) input.focus(); };
    const lead = el('div', 'dz-lead'), keys = el('div', 'dz-btns'), tail = el('div', 'dz-btns');
    const eye = btn('dz-btn', icon(opt.hide ? 'eyeOff' : 'eye'), () => {
      opt.hide = !opt.hide; save();
      eye.innerHTML = icon(opt.hide ? 'eyeOff' : 'eye');
      eye.setAttribute('aria-pressed', String(opt.hide));
      if (solved) translate();
    });
    eye.setAttribute('aria-pressed', String(opt.hide));
    const star = btn('dz-btn dz-star', icon('star'), () => {
      opt.stars = !opt.stars; save(); veil();
      star.setAttribute('aria-pressed', String(opt.stars));
    });
    star.setAttribute('aria-pressed', String(opt.stars));
    keys.append(star, eye, btn('dz-btn', icon('reset'), reset), prev);
    lead.append(keys);
    tail.append(next, repeat, btn('dz-btn dz-hint', icon('hint'), hint), btn('dz-btn', icon('check'), () => { if (solved && peek) peek(); else check(); }));
    const row = el('div', 'dz-row'); row.append(lead, playBtn, tail);
    bar.append(line, row);
    if (lesson.empty) bar.querySelectorAll('button, input').forEach(n => { n.disabled = true; });
    bar.addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });
    box.appendChild(bar);

    input.addEventListener('input', () => {
      keep();
      if (fixing) check(true);
      else { clear(); veil(); }
    });
    input.addEventListener('pointerdown', e => {
      if (solved) return;
      if (fixing && e.pointerType === 'mouse') {
        e.preventDefault();
        input.focus({ preventScroll: true });
        const far = x => {
          const r = x.node.getBoundingClientRect();
          return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), 3 * Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        };
        pick(marks.reduce((best, x) => (far(x) < far(best) ? x : best)));
        return;
      }
      fixing = false; clear(); veil();
    });
    ['keyup', 'click'].forEach(type => input.addEventListener(type, () => { if (win.classList.contains('dz-typing')) veil(); }));
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || lesson.empty) return;
      e.preventDefault();
      if (!solved) { check(); return; }
      advance();
    });
    veil();
    if (input.value && (given.size || (((cfg.prog || {})[lesson.id] || []).includes(index) && align(words(text), words(input.value)).every(right)))) check(true, true);
    if (offered === lesson.id) {
      offered = null;
      const complete = (cfg.done || {})[lesson.id];
      if ((index > 0 || complete) && !input.value) {
        const ask = el('div', 'dz-ask'), hinted = input.placeholder;
        const settle = () => { ask.remove(); input.placeholder = hinted; };
        const bad = Object.keys((cfg.err || {})[lesson.id] || {}).length;
        const go = btn('dz-go', '', () => { if (complete) { repair(); return; } settle(); if (!touch) input.focus(); });
        const again = btn('dz-again', '', restart);
        go.textContent = complete ? `${s('dictFix', 'Fix mistakes')} ${bad} / ${count}` : `${s('dictResume', 'Continue')} ${index + 1} / ${count}`;
        again.innerHTML = icon('restart');
        again.append(s('dictRestart', 'Start over'));
        if (complete && !bad) ask.append(el('div', 'dz-clean', s('dictClean', 'Already completed without mistakes')));
        ask.append(again);
        if (!complete || bad) ask.append(go);
        input.placeholder = '';
        edit.appendChild(ask);
        input.addEventListener('input', settle);
        a.addEventListener('play', settle);
        bar.querySelectorAll('.dz-btns .dz-btn').forEach(n => n.addEventListener('click', settle));
      }
    }
    return win;
  }

  window.welpDictation = { open, stop, side };
})();
