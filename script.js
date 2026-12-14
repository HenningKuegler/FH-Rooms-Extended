(() => {
  /* ---------- Helpers ---------- */
  const load = (key, fallback) => {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v && typeof v === 'object' ? { ...fallback, ...v } : fallback;
    } catch (e) {
      return fallback;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  };
  const toMinutes = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const toTime = (min) => {
    const m = Math.round(min);
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  };

  /* ---------- Styles ---------- */
  const injectStyles = () => {
    if (document.getElementById('rcc-styles')) return;
    const style = document.createElement('style');
    style.id = 'rcc-styles';
    style.textContent = `
      .rcc-box { background:var(--rcc-bg,#fff); color:var(--rcc-fg,#171717); margin-bottom:1rem; margin-right:1rem; }
      .rcc-box .rcc-head { border-bottom:1px solid var(--rcc-border,#d4d4d4); padding:.5rem 1rem; }
      .rcc-box .rcc-head h3 { margin:0; font-weight:500; font-size:1.125rem; }
      .rcc-box .rcc-body { display:flex; align-items:center; gap:.5rem; padding:1rem; min-height:4.25rem; }
      .rcc-box label { font-size:.875rem; font-weight:500; white-space:nowrap; }
      .rcc-box select, .rcc-box input[type=number], .rcc-box input[type=text] {
        background:var(--rcc-ctl,#171717); color:var(--rcc-ctl-fg,#fff); border:0; padding:.5rem .75rem;
        font-size:.875rem; font-weight:500;
      }
      .rcc-box select { cursor:pointer; }
      .rcc-box select:hover, .rcc-box input[type=number]:hover, .rcc-box input[type=text]:hover {
        background:color-mix(in srgb, var(--rcc-ctl,#171717) 85%, #fff);
      }
      .rcc-box input[type=number] { width:4.5rem; }
      .rcc-box input[type=text] { width:5rem; }
      .rcc-box input[type=text]::placeholder { color:var(--rcc-ctl-fg,#fff); opacity:.7; }
      .rcc-box input[type=checkbox] { width:1rem; height:1rem; accent-color:#f97316; cursor:pointer; }
      .rcc-box .rcc-check { display:flex; align-items:center; gap:.375rem; margin-left:.5rem; cursor:pointer; }
      .rcc-box select:focus-visible, .rcc-box input:focus-visible { outline:2px solid #f97316; outline-offset:2px; }
      .rcc-hidden { display:none !important; }
      .rcc-bar { display:flex; flex-wrap:wrap; padding-top:.5rem; }
      .rcc-state { margin-left:.5rem; font-weight:400; opacity:.85; white-space:nowrap; }
      .rcc-card-book { display:flex; align-items:center; justify-content:center; gap:.25rem; padding:.375rem .75rem;
        font-size:.875rem; font-weight:500; color:#fff; text-decoration:none; transition:filter .2s; }
      .rcc-card-book:hover { filter:brightness(1.1); }
      .rcc-box button, #rcc-hint button { background:var(--rcc-ctl,#171717); color:var(--rcc-ctl-fg,#fff); border:0;
        padding:.5rem .75rem; font-size:.875rem; font-weight:500; cursor:pointer; }
      .rcc-box button:hover, #rcc-hint button:hover { background:color-mix(in srgb, var(--rcc-ctl,#171717) 85%, #fff); }
      #rcc-extra { margin-right:1rem; }
      #rcc-hint, #rcc-anny, #rcc-chain-out { background:var(--rcc-bg,#fff); color:var(--rcc-fg,#171717); margin-bottom:1rem;
        padding:.5rem 1rem; font-size:.875rem; }
      #rcc-hint { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; border-left:4px solid #f97316; }
      #rcc-hint button { padding:.375rem .625rem; font-size:.8125rem; }
      #rcc-anny { border-left:4px solid #6bb7ff; }
      .rcc-anny-cal { display:inline-block; margin-top:.375rem; background:var(--rcc-ctl,#171717); color:var(--rcc-ctl-fg,#fff);
        padding:.375rem .625rem; font-size:.8125rem; font-weight:500; text-decoration:none; }
      .rcc-anny-cal:hover { background:color-mix(in srgb, var(--rcc-ctl,#171717) 85%, #fff); }
      #rcc-hint:empty, #rcc-anny:empty, #rcc-chain-out:empty { display:none; }
      .rcc-box .rcc-anny-cal { margin-top:0; padding:.5rem .75rem; font-size:.875rem; white-space:nowrap; }
      .rcc-anny-status { display:inline-flex; align-items:center; font-size:.875rem; font-weight:500; white-space:nowrap; }
      .rcc-anny-status::before { content:''; width:.625rem; height:.625rem; border-radius:50%; margin-right:.375rem;
        background:var(--rcc-dot,#a3a3a3); }
      .rcc-chain { padding:.5rem 0; border-bottom:1px solid var(--rcc-border,#d4d4d4); }
      .rcc-chain:last-child { border-bottom:0; }
      .rcc-chain-title { font-weight:600; margin-bottom:.25rem; }
      .rcc-chain a { display:block; text-decoration:underline; white-space:pre-wrap; }
      @media (max-width:639px) {
        .rcc-box { width:100%; margin-right:0; }
        .rcc-box .rcc-body { justify-content:center; flex-wrap:wrap; }
      }
    `;
    document.head.appendChild(style);
  };

  const makeBox = (id, title) => {
    const box = document.createElement('div');
    box.id = id;
    box.className = 'rcc-box';
    const head = document.createElement('div');
    head.className = 'rcc-head';
    head.innerHTML = `<h3>${title}</h3>`;
    const body = document.createElement('div');
    body.className = 'rcc-body';
    box.append(head, body);
    return { box, body };
  };

  const makeLabel = (text, forId) => {
    const l = document.createElement('label');
    l.htmlFor = forId;
    l.textContent = text;
    return l;
  };

  /* ---------- Time selector (combobox: type any time or pick a 15-min suggestion) ---------- */
  const TIME_KEY = 'rcc-time-range-v2';
  // Bookable window of the workspaces ("Buchbar von 08:00 bis 22:00 Uhr")
  const OPEN_MIN = 8 * 60;
  const CLOSE_MIN = 22 * 60;
  const STEP_SUGGEST = 15; // spacing of the dropdown suggestions
  const MIN_GAP = 0;       // smallest allowed range in minutes

  // Accepts "9", "930", "9:30", "9.30", "09:30" ...
  const parseTime = (raw) => {
    const s = String(raw).trim().replace('.', ':');
    let h, m;
    let match = s.match(/^(\d{1,2}):(\d{1,2})$/);
    if (match) {
      h = Number(match[1]);
      m = Number(match[2]);
    } else if ((match = s.match(/^(\d{1,2})$/))) {
      h = Number(match[1]);
      m = 0;
    } else if ((match = s.match(/^(\d{1,2})(\d{2})$/))) {
      h = Number(match[1]);
      m = Number(match[2]);
    } else {
      return null;
    }
    if (h > 23 || m > 59) return null;
    return h * 60 + m;
  };

  const buildTimeInput = (id, value, from, to, fallback) => {
    const listId = `${id}-list`;

    const list = document.createElement('datalist');
    list.id = listId;
    for (let m = from; m <= to; m += STEP_SUGGEST) {
      const opt = document.createElement('option');
      opt.value = toTime(m);
      list.appendChild(opt);
    }

    const input = document.createElement('input');
    input.type = 'text';
    input.id = id;
    input.setAttribute('list', listId);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('inputmode', 'numeric');
    input.maxLength = 5;
    input.placeholder = 'HH:MM';

    const parsed = parseTime(value);
    input.value = parsed !== null && parsed >= from && parsed <= to ? toTime(parsed) : fallback;
    input.dataset.last = input.value;

    // Browsers filter the dropdown by the current text. Clearing the field on
    // focus (old value stays visible as placeholder) shows the full list again.
    input.addEventListener('focus', () => {
      input.dataset.prev = input.value;
      input.placeholder = input.value;
      input.value = '';
    });
    input.addEventListener('blur', () => {
      if (input.value.trim() === '') input.value = input.dataset.prev || input.dataset.last;
      input.placeholder = 'HH:MM';
    });

    return { input, list };
  };

  const buildTimeBox = () => {
    // Default: whole bookable day
    const range = load(TIME_KEY, { start: toTime(OPEN_MIN), end: toTime(CLOSE_MIN) });
    const { box, body } = makeBox('rcc-time-box', 'Zeit');

    const startCtl = buildTimeInput('rcc-start', range.start, OPEN_MIN, CLOSE_MIN - MIN_GAP, toTime(OPEN_MIN));
    const endCtl = buildTimeInput('rcc-end', range.end, OPEN_MIN + MIN_GAP, CLOSE_MIN, toTime(CLOSE_MIN));
    const start = startCtl.input;
    const end = endCtl.input;

    const apply = (changed) => {
      // Invalid input -> fall back to the last valid value
      let s = parseTime(start.value);
      let e = parseTime(end.value);
      if (s === null) s = toMinutes(start.dataset.last);
      if (e === null) e = toMinutes(end.dataset.last);

      // Clamp to the bookable window
      s = Math.min(Math.max(s, OPEN_MIN), CLOSE_MIN - MIN_GAP);
      e = Math.min(Math.max(e, OPEN_MIN + MIN_GAP), CLOSE_MIN);

      // Keep end after start
      if (e <= s) {
        if (changed === 'end') {
          s = Math.max(e - MIN_GAP, OPEN_MIN);
        } else {
          e = Math.min(s + MIN_GAP, CLOSE_MIN);
          s = Math.min(s, e - MIN_GAP);
        }
      }

      start.value = start.dataset.last = toTime(s);
      end.value = end.dataset.last = toTime(e);
      start.dataset.prev = start.value;
      end.dataset.prev = end.value;

      const result = { start: start.value, end: end.value };
      save(TIME_KEY, result);
      document.documentElement.dataset.rccStart = result.start;
      document.documentElement.dataset.rccEnd = result.end;
      document.dispatchEvent(new CustomEvent('rcc:timechange', { detail: result }));
    };

    start.addEventListener('change', () => apply('start'));
    end.addEventListener('change', () => apply('end'));
    // Enter commits and leaves the field
    [start, end].forEach((el) =>
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') el.blur();
      })
    );

    body.append(
      makeLabel('Von', 'rcc-start'), start, startCtl.list,
      makeLabel('Bis', 'rcc-end'), end, endCtl.list
    );
    apply('init');
    return box;
  };

  /* ---------- People selector ---------- */
  const PEOPLE_KEY = 'rcc-people-v2';

  // "4 Arbeitsplätze" / "2 Sitzplätze" from a room's equipment list
  const readEquipment = (root) => {
    let desks = 0;
    let seats = 0;
    root.querySelectorAll('li').forEach((li) => {
      const txt = li.textContent.replace(/\s+/g, ' ').trim();
      let m = txt.match(/^(\d+)\s*Arbeitsplätze/);
      if (m) desks = Number(m[1]);
      m = txt.match(/^(\d+)\s*Sitzplätze/);
      if (m) seats = Number(m[1]);
    });
    return { desks, seats };
  };

  const readCapacities = () => {
    const map = {};
    // Room plan: one hidden <template> per room
    document.querySelectorAll('template[id^="room-properties-template-"]').forEach((t) => {
      const id = t.id.replace('room-properties-template-', '');
      map[id] = { ...readEquipment(t.content), type: (t.dataset.roomDescription || '').trim() };
    });
    // Raumliste / Dashboard: one card per room
    getCards().forEach((c) => {
      map[c.key] = c.cap;
    });
    return map;
  };

  let capacities = null;
  const getCapacities = () => {
    if (!capacities || !Object.keys(capacities).length) capacities = readCapacities();
    return capacities;
  };

  // Largest room: workspaces + seats (or workspaces only if requested)
  const maxCapacity = (onlyDesks) =>
    Math.max(
      1,
      ...Object.values(getCapacities()).map((c) => (onlyDesks ? c.desks : c.desks + c.seats))
    );

  // Returns a function cap -> boolean for the current people / type filters
  const makeFilter = () => {
    const minInput = document.getElementById('rcc-people-min');
    const maxInput = document.getElementById('rcc-people-max');
    const onlyDesks = document.getElementById('rcc-people-desks');
    if (!minInput || !maxInput || !onlyDesks) return () => true;
    const min = Math.max(1, Number(minInput.value) || 1);
    const max = Number(maxInput.value) || Infinity;
    const typeSelect = document.getElementById('rcc-type');
    const type = typeSelect ? typeSelect.value : '';
    return (cap) => {
      const total = onlyDesks.checked ? cap.desks : cap.desks + cap.seats;
      return total >= min && total <= max && matchesType(type, cap.type);
    };
  };

  const applyFilters = () => {
    const minInput = document.getElementById('rcc-people-min');
    const maxInput = document.getElementById('rcc-people-max');
    const onlyDesks = document.getElementById('rcc-people-desks');
    if (!minInput || !maxInput || !onlyDesks) return;
    const caps = getCapacities();

    const pass = makeFilter();
    document.querySelectorAll('#room-plan svg [data-room-details-id]').forEach((el) => {
      const cap = caps[el.dataset.roomDetailsId];
      if (!cap) return;
      const ok = pass(cap);
      el.style.opacity = ok ? '' : '0.15';
      el.style.pointerEvents = ok ? '' : 'none';
    });
    // Raumliste / Dashboard: hide cards that don't match
    getCards().forEach((card) => {
      const ok = pass(card.cap);
      if (pageType() === 'dashboard') {
        // Dashboard: keep every room visible, just gray out the ones that don't fit
        card.filteredOut = !ok;
        styleDashboardCard(card);
      } else {
        card.el.classList.toggle('rcc-hidden', !ok);
      }
    });
  };

  const buildPeopleBox = () => {
    // max: null = "automatic" (size of the largest room)
    const state = load(PEOPLE_KEY, { min: 1, max: null, onlyDesks: false });
    let maxCustom = state.max !== null && state.max !== undefined;
    const { box, body } = makeBox('rcc-people-box', 'Personen');
    body.style.flexWrap = 'wrap';

    const makeNumber = (id, value) => {
      const input = document.createElement('input');
      input.type = 'number';
      input.id = id;
      input.min = '1';
      input.max = '99';
      input.step = '1';
      input.value = String(value);
      return input;
    };

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.id = 'rcc-people-desks';
    check.checked = Boolean(state.onlyDesks);

    const minEl = makeNumber('rcc-people-min', Math.max(1, Number(state.min) || 1));
    const maxEl = makeNumber(
      'rcc-people-max',
      maxCustom ? state.max : maxCapacity(check.checked)
    );

    const persist = () =>
      save(PEOPLE_KEY, {
        min: Math.max(1, Number(minEl.value) || 1),
        max: maxCustom ? Number(maxEl.value) || null : null,
        onlyDesks: check.checked,
      });

    minEl.addEventListener('input', () => {
      const mn = Number(minEl.value);
      const mx = Number(maxEl.value);
      if (mn && mx && mn > mx) {
        maxEl.value = String(mn);
        maxCustom = true;
      }
      persist();
      applyFilters();
    });

    maxEl.addEventListener('input', () => {
      maxCustom = true;
      const mn = Number(minEl.value);
      const mx = Number(maxEl.value);
      if (mn && mx && mx < mn) minEl.value = String(mx);
      persist();
      applyFilters();
    });

    check.addEventListener('change', () => {
      if (!maxCustom) maxEl.value = String(maxCapacity(check.checked));
      persist();
      applyFilters();
    });

    const checkLabel = document.createElement('label');
    checkLabel.className = 'rcc-check';
    checkLabel.append(check, document.createTextNode('Nur Arbeitsplätze'));

    body.append(
      makeLabel('Mind.', 'rcc-people-min'),
      minEl,
      makeLabel('Max.', 'rcc-people-max'),
      maxEl,
      checkLabel
    );
    return box;
  };

  /* ---------- Room type selector ---------- */
  const TYPE_KEY = 'rcc-type-v1';

  // Extra "combined" choices: one option that matches several room types
  const COMBINED_TYPES = [
    {
      value: '__focus_all__',
      label: 'Focus Work (All)',
      types: ['Focus Work', 'Collab & Focus Work'],
    },
  ];

  const matchesType = (selected, roomType) => {
    if (!selected) return true;
    const combined = COMBINED_TYPES.find((c) => c.value === selected);
    return combined ? combined.types.includes(roomType) : roomType === selected;
  };

  const buildTypeBox = () => {
    const state = load(TYPE_KEY, { type: '' });
    const { box, body } = makeBox('rcc-type-box', 'Raumtyp');

    const types = [
      ...new Set(
        Object.values(getCapacities())
          .map((c) => c.type)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b, 'de'));

    const select = document.createElement('select');
    select.id = 'rcc-type';
    const all = document.createElement('option');
    all.value = '';
    all.textContent = 'Alle';
    select.appendChild(all);
    const combined = COMBINED_TYPES.filter((c) => c.types.some((t) => types.includes(t)));
    combined.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.value;
      opt.textContent = c.label;
      select.appendChild(opt);
    });
    types.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      select.appendChild(opt);
    });
    const validValues = [...combined.map((c) => c.value), ...types];
    select.value = validValues.includes(state.type) ? state.type : '';

    select.addEventListener('change', () => {
      save(TYPE_KEY, { type: select.value });
      applyFilters();
    });

    body.append(select);
    return box;
  };

  /* ---------- Copy the page's own colors (works in light + dark mode) ---------- */
  const syncTheme = (dateBox) => {
    const root = document.documentElement.style;
    const set = (name, value) => {
      if (value && value !== 'rgba(0, 0, 0, 0)') root.setProperty(name, value);
    };
    const box = getComputedStyle(dateBox);
    set('--rcc-bg', box.backgroundColor);
    set('--rcc-fg', box.color);
    if (dateBox.firstElementChild) {
      set('--rcc-border', getComputedStyle(dateBox.firstElementChild).borderBottomColor);
    }
    const ctl = document.getElementById('date'); // the dark date pill
    if (ctl) {
      const c = getComputedStyle(ctl);
      set('--rcc-ctl', c.backgroundColor);
      set('--rcc-ctl-fg', c.color);
    }
  };

  /* ---------- Which page are we on? ---------- */
  const pageType = () => {
    if (document.getElementById('room-plan')) return 'plan';
    if (location.pathname.startsWith('/workspace/group/') && document.querySelector('main article')) {
      return 'list';
    }
    if (document.querySelector('button[onclick*="/workspace/day/"]')) return 'dashboard';
    return null;
  };

  const findHeadingBox = (text) => {
    const heading = [...document.querySelectorAll('h3')].find((h) => h.textContent.trim() === text);
    return heading && heading.closest('.bg-white');
  };

  /* ---------- Inject boxes next to the date box ---------- */
  const addBoxes = () => {
    if (document.getElementById('rcc-time-box')) return;
    const page = pageType();
    if (!page) return;

    let refBox;
    let place;
    let anchor = null; // element after which the hint / chain results are inserted
    if (page === 'plan' || page === 'list') {
      // Next to the "Datum" box
      refBox = findHeadingBox('Datum');
      if (!refBox) return;
      anchor = refBox.parentElement;
      place = (boxes) => {
        let prev = refBox;
        boxes.forEach((b) => {
          prev.insertAdjacentElement('afterend', b);
          prev = b;
        });
      };
    } else {
      // Dashboard: own row above the "Raumübersicht" section
      refBox = findHeadingBox('Raumübersicht');
      if (!refBox || !refBox.parentElement) return;
      place = (boxes) => {
        const bar = document.createElement('div');
        bar.className = 'rcc-bar';
        bar.append(...boxes);
        refBox.parentElement.insertAdjacentElement('beforebegin', bar);
        anchor = bar;
      };
    }

    injectStyles();

    const timeBox = buildTimeBox();
    const peopleBox = buildPeopleBox();
    const typeBox = buildTypeBox();
    const chainBox = buildChainBox();
    const annyBox = buildAnnyBox();
    place([timeBox, peopleBox, typeBox, chainBox, annyBox]);
    if (anchor) {
      const extra = document.createElement('div');
      extra.id = 'rcc-extra';
      const hint = document.createElement('div');
      hint.id = 'rcc-hint';
      const anny = document.createElement('div');
      anny.id = 'rcc-anny';
      const chainOut = document.createElement('div');
      chainOut.id = 'rcc-chain-out';
      extra.append(hint, anny, chainOut);
      anchor.insertAdjacentElement('afterend', extra);
    }

    if (page === 'plan') {
      const container = refBox.parentElement;
      container.style.justifyContent = 'flex-start';
      const others = [...container.children].filter(
        (c) => c !== refBox && !c.classList.contains('rcc-box') && c.id !== 'rcc-extra'
      );
      if (others[0]) others[0].style.marginLeft = 'auto';
      refBox.style.marginRight = '1rem';
    }

    const dateBox = refBox;
    syncTheme(dateBox);
    new MutationObserver(() => syncTheme(dateBox)).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
  };

  /* ---------- Availability colors (green = free, red = booked) ---------- */
  const GREEN = '#22c55e';
  const RED = '#ef4444';
  const GRAY = '#a3a3a3';

  let rooms = null; // roomId -> { date, circles: [{ deskId, circle, anchor }] }
  const results = new Map(); // roomId -> { status: 'ok' | 'error', columns }

  const getRange = () => {
    const d = document.documentElement.dataset;
    return {
      start: toMinutes(d.rccStart || '08:00'),
      end: toMinutes(d.rccEnd || '18:00'),
    };
  };

  // Every desk circle is a link like /workspace/book/<deskId>/<date>
  // and carries data-room-details-id="<roomId>".
  const collectRooms = () => {
    const map = new Map();
    document.querySelectorAll('#room-plan svg a[data-room-details-id]').forEach((a) => {
      const roomId = a.dataset.roomDetailsId;
      const href = a.getAttribute('xlink:href') || a.getAttribute('href') || '';
      const m = href.match(/\/workspace\/(?:book|day)\/(\d+)\/(\d{4}-\d{2}-\d{2})/);
      const circle = a.querySelector('circle');
      if (!m || !circle) return;
      if (!map.has(roomId)) map.set(roomId, { date: m[2], circles: [] });
      map.get(roomId).circles.push({ deskId: Number(m[1]), circle, anchor: a });
    });
    map.forEach((room) => room.circles.sort((a, b) => a.deskId - b.deskId));
    return map;
  };

  // Parses the room's day page: one column per desk, bookings are absolutely
  // positioned boxes (top/height in rem, 1 hour = height of one time row).
  const parseDayPage = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const firstTime = doc.querySelector('[id^="time-"]');
    if (!firstTime) return null;
    const tm = firstTime.id.match(/^time-(\d+)-(\d+)$/);
    if (!tm) return null;
    const startMin = Number(tm[1]) * 60 + Number(tm[2]);
    const hourRem = parseFloat(firstTime.style.height) || 4;

    const columns = [];
    doc.querySelectorAll('div.relative').forEach((col) => {
      const header = col.querySelector(':scope > .h-10');
      if (!header) return;
      const slots = [];
      col.querySelectorAll(':scope > .absolute').forEach((b) => {
        const top = parseFloat(b.style.top);
        const height = parseFloat(b.style.height);
        if (Number.isNaN(top) || Number.isNaN(height)) return;
        slots.push([startMin + (top / hourRem) * 60, startMin + ((top + height) / hourRem) * 60]);
      });
      const name = header.textContent.trim();
      const num = Number((name.match(/(\d+)\s*$/) || [])[1]) || 0;
      columns.push({ name, num, slots });
    });
    if (!columns.length) return null;
    columns.sort((a, b) => a.num - b.num);
    return columns;
  };

  const fetchRoom = async (roomId, date) => {
    const res = await fetch(`/workspace/day/${roomId}/${date}`, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const columns = parseDayPage(await res.text());
    if (!columns) throw new Error('Unexpected page format');
    return columns;
  };

  const overlaps = (slots, s, e) => slots.some(([bs, be]) => bs < e && be > s);

  const setCircle = (c, color, label) => {
    c.circle.style.setProperty('fill', color, 'important');
    const t = c.anchor.querySelector('title');
    if (t && t.textContent !== label) t.textContent = label;
  };

  const paintRoom = (roomId) => {
    const room = rooms.get(roomId);
    const info = results.get(roomId);
    const { start, end } = getRange();
    const rangeText = `${toTime(start)}–${toTime(end)}`;

    room.circles.forEach((c, i) => {
      if (!info) return setCircle(c, GRAY, 'Wird geladen …');
      if (info.status === 'error') return setCircle(c, GRAY, 'Status unbekannt');

      const cols = info.columns;
      let booked;
      if (cols.length === room.circles.length) {
        // one circle per desk column
        booked = overlaps(cols[i].slots, start, end);
      } else {
        // circle represents the whole room: booked only if every desk is taken
        booked = cols.every((col) => overlaps(col.slots, start, end));
      }
      setCircle(
        c,
        booked ? RED : GREEN,
        booked ? `Belegt (${rangeText})` : `Frei (${rangeText})`
      );
    });
  };

  const paintAll = () => {
    if (rooms) rooms.forEach((_, roomId) => paintRoom(roomId));
  };

  const initAvailability = () => {
    if (rooms || !document.querySelector('#room-plan svg circle')) return;
    rooms = collectRooms();
    paintAll(); // gray while loading

    const queue = [...rooms.keys()];
    const worker = async () => {
      while (queue.length) {
        const roomId = queue.shift();
        try {
          const columns = await fetchRoom(roomId, rooms.get(roomId).date);
          results.set(roomId, { status: 'ok', columns });
        } catch (e) {
          console.warn('[Room Availability Colors] Could not load room', roomId, e);
          results.set(roomId, { status: 'error' });
        }
        paintRoom(roomId);
      }
    };
    Array.from({ length: 4 }, worker);
  };

  document.addEventListener('rcc:timechange', paintAll);

  /* ---------- "Buchen" button in the room details dialog ---------- */
  // The selected time travels to the booking page in the URL hash,
  // e.g. /workspace/book/157/2026-12-02#rcc-book=09:00-11:00
  const BOOK_HASH = 'rcc-book';

  // Desk to book: the clicked desk if there is one, otherwise the first desk
  // that is free in the selected range (falls back to the first desk).
  const pickDesk = (roomId, preferredDeskId) => {
    const room = rooms && rooms.get(roomId);
    if (!room || !room.circles.length) {
      return preferredDeskId ? { deskId: preferredDeskId, free: null } : null;
    }
    const info = results.get(roomId);
    const { start, end } = getRange();
    const isFree = (i) => {
      if (!info || info.status !== 'ok') return null; // unknown (still loading / error)
      const cols = info.columns;
      if (cols.length === room.circles.length) return !overlaps(cols[i].slots, start, end);
      return !cols.every((col) => overlaps(col.slots, start, end));
    };

    if (preferredDeskId) {
      const i = room.circles.findIndex((c) => c.deskId === preferredDeskId);
      return { deskId: preferredDeskId, free: i >= 0 ? isFree(i) : null };
    }
    for (let i = 0; i < room.circles.length; i++) {
      if (isFree(i) === true) return { deskId: room.circles[i].deskId, free: true };
    }
    return { deskId: room.circles[0].deskId, free: isFree(0) };
  };

  const enhanceModal = () => {
    const content = document.getElementById('room-properties-modal-content');
    if (!content || content.querySelector('.rcc-book-btn')) return;

    const overview = content.querySelector('a[href*="/workspace/day/"]');
    if (!overview) return;
    const m = overview.getAttribute('href').match(/\/workspace\/day\/(\d+)\/(\d{4}-\d{2}-\d{2})/);
    if (!m) return;
    const [, roomId, date] = m;

    // When a desk circle was clicked, the page fills its own (hidden) "Arbeitsplatz buchen" link
    const native = content.querySelector('[data-room-properties-target]');
    const nativeMatch =
      native &&
      !native.classList.contains('hidden') &&
      (native.getAttribute('href') || '').match(/\/workspace\/book\/(\d+)\//);

    const pick = pickDesk(roomId, nativeMatch ? Number(nativeMatch[1]) : null);
    if (!pick) return; // e.g. room is blocked, nothing bookable
    if (native) native.classList.add('hidden'); // ours replaces it

    const { start, end } = getRange();
    const rangeText = `${toTime(start)}–${toTime(end)}`;
    const btn = document.createElement('a');
    btn.className =
      'rcc-book-btn ml-2 inline-flex items-center px-4 py-2 text-white font-medium text-sm transition-colors ' +
      (pick.free === false ? 'bg-gray-600 hover:bg-gray-500' : 'bg-orange-500 hover:bg-orange-600');
    btn.href = `/workspace/book/${pick.deskId}/${date}#${BOOK_HASH}=${toTime(start)}-${toTime(end)}`;
    btn.textContent = 'Buchen';
    btn.title =
      pick.free === false
        ? `Im Zeitraum ${rangeText} ist kein Platz frei`
        : `Buchung für ${rangeText} öffnen`;
    overview.insertAdjacentElement('afterend', btn);
  };

  /* ---------- Booking page: fill in start/end from the URL hash ---------- */
  const readMaxDuration = () => {
    const notice = document.getElementById('maxBookingDurationNotice');
    const value = document.getElementById('maxBookingDurationValue');
    if (!notice || !value || notice.classList.contains('hidden')) return null;
    const t = value.textContent;
    const h = t.match(/(\d+(?:[.,]\d+)?)\s*Stunde/);
    const mm = t.match(/(\d+)\s*Minute/);
    const total = (h ? parseFloat(h[1].replace(',', '.')) * 60 : 0) + (mm ? Number(mm[1]) : 0);
    return total || null;
  };

  const prefillBooking = () => {
    if (!location.pathname.startsWith('/workspace/book/')) return;
    const m = location.hash.match(new RegExp(`${BOOK_HASH}=(\\d{1,2}:\\d{2})-(\\d{1,2}:\\d{2})`));
    if (!m) return;
    const startEl = document.getElementById('start');
    const endEl = document.getElementById('end');
    if (!startEl || !endEl) return;
    // Rooms with fixed time slots hide the free time inputs: leave those alone
    const freeInputs = document.getElementById('freeTimeInputs');
    if (freeInputs && freeInputs.classList.contains('hidden')) return;

    let s = toMinutes(m[1]);
    let e = toMinutes(m[2]);
    const notes = [];

    // Today the page only allows a start from "now" on
    if (startEl.min) {
      const earliest = Math.ceil(toMinutes(startEl.min) / 5) * 5;
      if (s < earliest) {
        s = earliest;
        notes.push(`Beginn auf ${toTime(s)} verschoben (frühestmöglicher Zeitpunkt).`);
      }
    }
    const maxDur = readMaxDuration();
    if (maxDur && e - s > maxDur) {
      e = s + maxDur;
      notes.push(`Ende auf ${toTime(e)} gekürzt (maximale Buchungsdauer).`);
    }
    if (endEl.max) e = Math.min(e, toMinutes(endEl.max));

    if (e <= s) {
      notes.length = 0;
      notes.push('Der gewählte Zeitraum ist heute nicht mehr buchbar – Zeit bitte manuell wählen.');
    } else {
      [
        [startEl, toTime(s)],
        [endEl, toTime(e)],
      ].forEach(([el, v]) => {
        el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }

    if (notes.length) {
      const p = document.createElement('p');
      p.className = 'mt-1 text-sm text-orange-600 dark:text-orange-400';
      p.textContent = notes.join(' ');
      endEl.insertAdjacentElement('afterend', p);
    }
    // Drop the hash so a reload shows the page's own values again
    history.replaceState(null, '', location.pathname + location.search);
  };

  /* ---------- Raumliste + Dashboard ---------- */
  // The room list (/workspace/group/<group>/<date>) has one <article> per room
  // and one row per bookable desk: its booked times and its "book" link.
  const parseSlot = (text) => {
    const m = text.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
    return m ? [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])] : null;
  };

  const parseRoomList = (root) =>
    [...root.querySelectorAll('main article')]
      .map((article) => {
        const h3 = article.querySelector('h3');
        if (!h3) return null;
        const typeEl = article.querySelector('span.break-words');
        const units = [];
        // Desks that are fully booked for the day link to the room's day page
        // (/workspace/day/<roomId>/...) instead of /workspace/book/<deskId>/...
        const links = article.querySelectorAll('a[href*="/workspace/book/"], a[href*="/workspace/day/"]');
        links.forEach((link, i, all) => {
          const m = link
            .getAttribute('href')
            .match(/\/workspace\/(book|day)\/(\d+)\/(\d{4}-\d{2}-\d{2})/);
          if (!m) return;
          const row = link.parentElement;
          let deskId = m[1] === 'book' ? Number(m[2]) : null;
          // Rooms with a single bookable unit are booked under their room id
          if (deskId === null && all.length === 1) deskId = Number(m[2]);
          units.push({
            deskId,
            roomId: m[1] === 'day' ? Number(m[2]) : null,
            date: m[3],
            slots: [...row.querySelectorAll('.tabular-nums')]
              .map((el) => parseSlot(el.textContent))
              .filter(Boolean),
            link,
            status: row.querySelector('div.flex-1.border'),
          });
        });
        return {
          name: h3.textContent.trim(),
          cap: { ...readEquipment(article), type: typeEl ? typeEl.textContent.trim() : '' },
          el: article,
          units,
        };
      })
      .filter(Boolean);

  // Dashboard: one <button> per room that opens /workspace/day/<roomId>/<date>
  const parseDashboard = () =>
    [...document.querySelectorAll('button[onclick*="/workspace/day/"]')].map((btn) => {
      const typeEl = btn.querySelector('span.break-words');
      const status = btn.querySelector('div.flex-1.border');
      const h5 = btn.querySelector('h5');
      return {
        name: (btn.getAttribute('title') || (h5 && h5.textContent) || '').trim(),
        cap: { ...readEquipment(btn), type: typeEl ? typeEl.textContent.trim() : '' },
        el: btn.closest('li') || btn,
        btn,
        status,
        arrow: status && status.nextElementSibling,
        units: null, // filled in from the fetched room list
      };
    });

  let cards = null;
  const getCards = () => {
    if (cards && cards.length) return cards;
    const page = pageType();
    const list = page === 'list' ? parseRoomList(document) : page === 'dashboard' ? parseDashboard() : [];
    cards = list.map((c) => ({ ...c, key: `card:${c.name}` }));
    return cards;
  };

  const FREE_STYLE = { bg: '#86efac', fg: '#14532d' }; // green-300 / green-900
  const BUSY_STYLE = { bg: '#fca5a5', fg: '#7f1d1d' }; // red-300 / red-900
  const paintBox = (el, free) => {
    if (!el) return;
    const s = free ? FREE_STYLE : BUSY_STYLE;
    el.style.backgroundColor = s.bg;
    el.style.color = s.fg;
    el.style.borderColor = s.fg;
  };

  // Small "Frei 09:00–11:00" note next to the page's own label
  const setStateLabel = (statusBox, text) => {
    if (!statusBox) return;
    const host = statusBox.querySelector('.flex.items-center') || statusBox;
    let span = host.querySelector('.rcc-state');
    if (!span) {
      span = document.createElement('span');
      span.className = 'rcc-state';
      host.appendChild(span);
    }
    if (span.textContent !== text) span.textContent = text;
  };

  const bookHref = (deskId, date) => {
    const { start, end } = getRange();
    return `/workspace/book/${deskId}/${date}#${BOOK_HASH}=${toTime(start)}-${toTime(end)}`;
  };

  // Booking page with the selected time; day view if the desk id is unknown
  const unitHref = (u) =>
    u.deskId !== null ? bookHref(u.deskId, u.date) : `/workspace/day/${u.roomId}/${u.date}`;

  // Dashboard: gray out rooms that don't match the filters
  // (booked rooms stay normal, their status just shows red)
  const styleDashboardCard = (card) => {
    const dim = Boolean(card.filteredOut);
    card.el.style.opacity = dim ? '0.45' : '';
    card.el.style.filter = dim ? 'grayscale(1)' : '';
  };

  let dashboardState = null; // null | 'loading' | 'ok' | 'error'

  const renderCards = () => {
    const page = pageType();
    if (page !== 'list' && page !== 'dashboard') return;
    const { start, end } = getRange();
    const rangeText = `${toTime(start)}–${toTime(end)}`;

    getCards().forEach((card) => {
      if (page === 'list') {
        // Every desk row: color by the selected range, book link carries the time
        let firstFree = null;
        card.units.forEach((u) => {
          const free = !overlaps(u.slots, start, end);
          if (free && !firstFree) firstFree = u;
          // Desk row + its book button: green/red like the slot overview
          paintBox(u.status, free);
          paintBox(u.link, free);
          setStateLabel(u.status, `${free ? 'Frei' : 'Belegt'} ${rangeText}`);
          // Keep the site's own link for fully booked desks (it points to the day view)
          if (u.roomId === null) {
            u.link.setAttribute('href', bookHref(u.deskId, u.date));
            u.link.title = `Buchen (${rangeText})`;
          }
        });
        if (!card.units.length) return;

        // Rooms without any free desk in the range are grayed out
        card.el.style.opacity = firstFree ? '' : '0.45';
        card.el.style.filter = firstFree ? '' : 'grayscale(1)';

        // Extra "Buchen" button below the room name (left column)
        const nameCol = card.el.querySelector('h3') && card.el.querySelector('h3').parentElement;
        if (!nameCol) return;
        let btn = nameCol.querySelector(':scope > .rcc-card-book');
        if (!btn) {
          btn = document.createElement('a');
          btn.className = 'rcc-card-book';
          btn.style.marginTop = '.75rem';
          btn.style.display = 'inline-flex';
          btn.textContent = 'Buchen';
          nameCol.appendChild(btn);
        }
        const unit = firstFree || card.units.find((u) => u.deskId !== null) || card.units[0];
        btn.setAttribute('href', unitHref(unit));
        btn.style.backgroundColor = firstFree ? '#f97316' : '#6b7280';
        btn.title = firstFree
          ? `Buchung für ${rangeText} öffnen`
          : `Im Zeitraum ${rangeText} ist kein Platz frei`;
        return;
      }

      // Dashboard
      if (dashboardState !== 'ok' || !card.units || !card.units.length) return;
      const freeUnits = card.units.filter((u) => !overlaps(u.slots, start, end));
      const free = freeUnits.length > 0;
      paintBox(card.status, free);
      paintBox(card.arrow, free);
      card.full = !free;
      styleDashboardCard(card);
      const label =
        card.units.length > 1
          ? `${freeUnits.length}/${card.units.length} frei ${rangeText}`
          : `${free ? 'Frei' : 'Belegt'} ${rangeText}`;
      setStateLabel(card.status, label);

      // "Buchen" bar directly under the card
      let link = card.el.querySelector(':scope > .rcc-card-book');
      if (!link) {
        link = document.createElement('a');
        link.className = 'rcc-card-book';
        link.textContent = 'Buchen';
        card.el.style.flexDirection = 'column';
        card.el.appendChild(link);
      }
      const unit = freeUnits[0] || card.units.find((u) => u.deskId !== null) || card.units[0];
      link.setAttribute('href', unitHref(unit));
      link.style.backgroundColor = free ? '#f97316' : '#6b7280';
      link.title = free
        ? `Buchung für ${rangeText} öffnen`
        : `Im Zeitraum ${rangeText} ist kein Platz frei`;
    });
  };

  // Dashboard: bookings + desk ids come from the group room list(s) it links to
  const loadDashboardData = () => {
    if (dashboardState) return;
    dashboardState = 'loading';
    const urls = [
      ...new Set(
        [...document.querySelectorAll('a[href*="/workspace/group/"]')]
          .map((a) => new URL(a.getAttribute('href'), location.href))
          .filter((u) => u.origin === location.origin && !u.pathname.includes('/view/'))
          .map((u) => u.pathname)
      ),
    ];
    Promise.all(
      urls.map((url) =>
        fetch(url, { credentials: 'same-origin' })
          .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.text();
          })
          .then((html) => parseRoomList(new DOMParser().parseFromString(html, 'text/html')))
          .catch((e) => {
            console.warn('[FH-Rooms] Could not load room list', url, e);
            return [];
          })
      )
    ).then((lists) => {
      const byName = new Map();
      lists.flat().forEach((room) => byName.set(room.name, room));
      getCards().forEach((card) => {
        const room = byName.get(card.name);
        card.units = room ? room.units : null;
      });
      dashboardState = byName.size ? 'ok' : 'error';
      renderCards();
    });
  };

  let cardsReady = false;
  const initCards = () => {
    if (cardsReady) return;
    const page = pageType();
    if ((page !== 'list' && page !== 'dashboard') || !getCards().length) return;
    cardsReady = true;
    if (page === 'dashboard') loadDashboardData();
    renderCards();
  };

  document.addEventListener('rcc:timechange', () => {
    if (cardsReady) renderCards();
  });

  /* ---------- Unified room data (plan, room list, dashboard) ---------- */
  // -> null while loading, else [{ id, label, cap, date, roomId, columns: [{ name, slots, deskId, roomId }] }]
  const roomLabel = (roomId) => {
    const t = document.getElementById(`room-properties-template-${roomId}`);
    const el = t && t.content.querySelector('h1,h2,h3,h4,h5,strong,b');
    const name = el && el.textContent.replace(/\s+/g, ' ').trim();
    return name || `Raum ${roomId}`;
  };

  const getRoomData = () => {
    const page = pageType();
    const out = [];
    if (page === 'plan') {
      if (!rooms || !rooms.size || results.size < rooms.size) return null;
      const caps = getCapacities();
      rooms.forEach((room, roomId) => {
        const info = results.get(roomId);
        if (!info || info.status !== 'ok' || !caps[roomId]) return;
        const same = info.columns.length === room.circles.length;
        const fallbackDesk = room.circles[0] ? room.circles[0].deskId : null;
        out.push({
          id: roomId,
          label: roomLabel(roomId),
          cap: caps[roomId],
          date: room.date,
          roomId,
          columns: info.columns.map((c, i) => ({
            name: c.name,
            slots: c.slots,
            deskId: same ? room.circles[i].deskId : fallbackDesk,
            roomId,
          })),
        });
      });
      return out;
    }
    if (page === 'list' || (page === 'dashboard' && dashboardState === 'ok')) {
      getCards().forEach((card) => {
        if (!card.units || !card.units.length) return;
        out.push({
          id: card.key,
          label: card.name,
          cap: card.cap,
          date: card.units[0].date,
          roomId: card.units[0].roomId,
          columns: card.units.map((u, i) => ({
            name: card.units.length > 1 ? `Platz ${i + 1}` : '',
            slots: u.slots,
            deskId: u.deskId,
            roomId: u.roomId,
          })),
        });
      });
      return out;
    }
    return null;
  };

  const readNeed = () => {
    const el = document.getElementById('rcc-people-min');
    return Math.max(1, Number(el && el.value) || 1);
  };

  const freeColumns = (room, a, b) => room.columns.filter((c) => !overlaps(c.slots, a, b));
  const roomFree = (room, a, b, need) => freeColumns(room, a, b).length >= Math.min(need, room.columns.length);

  // Booking page with the segment's time; day view if the desk id is unknown
  const segmentHref = (room, col, a, b) =>
    col.deskId !== null && col.deskId !== undefined
      ? `/workspace/book/${col.deskId}/${room.date}#${BOOK_HASH}=${toTime(a)}-${toTime(b)}`
      : `/workspace/day/${col.roomId || room.roomId}/${room.date}`;

  /* ---------- Hint: a small time adjustment would free more rooms ---------- */
  const ADJ_STEP = 5;
  const ADJ_MAX = 30;

  const updateHint = () => {
    const out = document.getElementById('rcc-hint');
    if (!out) return;
    out.textContent = '';
    const data = getRoomData();
    if (!data) return;
    const pass = makeFilter();
    const list = data.filter((r) => pass(r.cap));
    const { start, end } = getRange();
    const need = readNeed();
    const count = (s, e) => list.filter((r) => roomFree(r, s, e, need)).length;
    const base = count(start, end);

    const options = [];
    for (let d = ADJ_STEP; d <= ADJ_MAX; d += ADJ_STEP) {
      [[d, 0], [0, d], [d, d]].forEach(([ds, de]) => {
        const s = start + ds;
        const e = end - de;
        if (e - s < ADJ_STEP) return;
        const gain = count(s, e) - base;
        if (gain > 0) options.push({ s, e, gain, shift: ds + de });
      });
    }
    if (!options.length) return;

    // smallest adjustment with any gain, and the biggest gain within the limit
    const smallest = options.slice().sort((a, b) => a.shift - b.shift || b.gain - a.gain)[0];
    const biggest = options.slice().sort((a, b) => b.gain - a.gain || a.shift - b.shift)[0];
    const picks = smallest === biggest ? [smallest] : [smallest, biggest];

    const title = document.createElement('div');
    title.className = 'rcc-chain-title';
    title.textContent = `Tipp: kleine Zeitanpassung öffnet mehr Räume (aktuell ${base})`;
    out.appendChild(title);
    picks.forEach((o) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `${toTime(o.s)}–${toTime(o.e)}: +${o.gain} ${o.gain > 1 ? 'Räume' : 'Raum'} (${o.shift} Min. kürzer)`;
      btn.addEventListener('click', () => {
        const si = document.getElementById('rcc-start');
        const ei = document.getElementById('rcc-end');
        if (!si || !ei) return;
        si.value = toTime(o.s);
        ei.value = toTime(o.e);
        si.dispatchEvent(new Event('change'));
      });
      out.appendChild(btn);
    });
  };

  // Recompute only when something relevant changed (the hint itself mutates the DOM)
  const filterSig = () =>
    ['rcc-people-min', 'rcc-people-max', 'rcc-people-desks', 'rcc-type', 'rcc-chain-min', 'rcc-anny-multi']
      .map((id) => {
        const el = document.getElementById(id);
        return el ? (el.type === 'checkbox' ? el.checked : el.value) : '';
      })
      .join('|');

  let hintSig = '';
  const refreshHint = () => {
    const { start, end } = getRange();
    const sig = [pageType(), start, end, filterSig(), results.size, dashboardState, cardsReady].join('/');
    if (sig === hintSig) return;
    hintSig = sig;
    updateHint();
  };

  /* ---------- Booking chains ---------- */
  const CHAIN_KEY = 'rcc-chain-v1';
  const CHAIN_STEP = 15;   // candidate switch times (minutes)
  const CHAIN_LIMIT = 8;   // max. chains shown

  // Free intervals of a room within [s,e] where at least `need` desks are free
  const freeIntervals = (room, s, e, need) => {
    const pts = new Set([s, e]);
    room.columns.forEach((c) =>
      c.slots.forEach(([a, b]) => {
        if (a > s && a < e) pts.add(a);
        if (b > s && b < e) pts.add(b);
      })
    );
    const sorted = [...pts].sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (!roomFree(room, a, b, need)) continue;
      if (out.length && out[out.length - 1][1] === a) out[out.length - 1][1] = b;
      else out.push([a, b]);
    }
    return out;
  };

  // anny rooms: free fixed slots (merged back-to-back in multi mode), clipped to [s,e]
  const annyIntervals = (room, s, e) =>
    annyRanges(room)
      .map(([a, b]) => [Math.max(a, s), Math.min(b, e)])
      .filter(([a, b]) => b > a);

  // anny allows only one booking per day -> at most one anny segment per chain
  // (unless "Mehrere Buchungen" is switched on)
  const findChains = (data, start, end, minDur, need) => {
    const pass = makeFilter();
    const cand = [];
    data.forEach((room) => {
      if (!pass(room.cap)) return;
      const iv = room.anny ? annyIntervals(room, start, end) : freeIntervals(room, start, end, need);
      // `anny` marks candidates that count against the one-booking-per-day limit
      if (iv.length) cand.push({ room, iv, anny: Boolean(room.anny) && !annyMulti });
    });
    const times = new Set([start, end]);
    for (let t = Math.ceil(start / CHAIN_STEP) * CHAIN_STEP; t < end; t += CHAIN_STEP) times.add(t);
    cand.forEach((r) => r.iv.forEach(([a, b]) => { times.add(a); times.add(b); }));
    const T = [...times].sort((a, b) => a - b);

    const fits = (r, a, b) => r.iv.some(([x, y]) => x <= a && y >= b);
    const memo = new Map();
    // fewest further segments needed to reach `end` from time index i, last room li,
    // `used` = an anny room is already part of the chain
    const f = (i, li, used) => {
      if (T[i] === end) return 0;
      const key = `${i}|${li}|${used}`;
      if (memo.has(key)) return memo.get(key);
      let best = Infinity;
      for (let j = i + 1; j < T.length; j++) {
        if (T[j] - T[i] < minDur) continue;
        for (let k = 0; k < cand.length; k++) {
          if (k === li || (used && cand[k].anny) || !fits(cand[k], T[i], T[j])) continue;
          const v = 1 + f(j, k, used || cand[k].anny);
          if (v < best) best = v;
        }
      }
      memo.set(key, best);
      return best;
    };

    const best = f(0, -1, false);
    if (!isFinite(best)) return [];
    const chains = [];
    const path = [];
    const dfs = (i, li, used, left) => {
      if (chains.length >= CHAIN_LIMIT) return;
      if (T[i] === end) {
        if (left === 0) chains.push(path.slice());
        return;
      }
      if (left <= 0) return;
      for (let j = T.length - 1; j > i; j--) { // longest segments first
        if (T[j] - T[i] < minDur) continue;
        for (let k = 0; k < cand.length; k++) {
          if (k === li || (used && cand[k].anny) || !fits(cand[k], T[i], T[j])) continue;
          const nextUsed = used || cand[k].anny;
          if (f(j, k, nextUsed) !== left - 1) continue;
          path.push({ room: cand[k].room, a: T[i], b: T[j] });
          dfs(j, k, nextUsed, left - 1);
          path.pop();
          if (chains.length >= CHAIN_LIMIT) return;
        }
      }
    };
    dfs(0, -1, false, best);
    return chains;
  };

  // One link per segment: FH booking page or anny booking page (new tab)
  const segmentLink = (room, a, b, need) => {
    const link = document.createElement('a');
    if (room.anny) {
      const slots = annySlotsFor(room, a, b);
      const list = slots.map(([x, y]) => `${toTime(x)}–${toTime(y)}`).join(', ');
      const slotText = slots.length > 1 ? `${slots.length} Slots ${list}` : `Slot ${list}`;
      link.href = annyBookHref(room);
      link.target = '_blank';
      link.rel = 'noopener';
      link.title = `Bei anny buchen (${slotText})`;
      link.textContent = `${toTime(a)}–${toTime(b)}  ${room.label} · anny, ${slotText}`;
      return link;
    }
    const col = freeColumns(room, a, b)[0];
    const n = Math.min(need, room.columns.length);
    const desk = n > 1 ? `${n} Plätze frei` : col.name;
    link.href = segmentHref(room, col, a, b);
    link.title = `Buchung ${toTime(a)}–${toTime(b)} öffnen`;
    link.textContent = `${toTime(a)}–${toTime(b)}  ${room.label}${desk ? ` · ${desk}` : ''}`;
    return link;
  };

  const chainRow = (chain, title, need) => {
    const row = document.createElement('div');
    row.className = 'rcc-chain';
    const h = document.createElement('div');
    h.className = 'rcc-chain-title';
    h.textContent = title;
    row.appendChild(h);
    chain.forEach(({ room, a, b }) => row.appendChild(segmentLink(room, a, b, need)));
    return row;
  };

  const renderChains = (out, chains, start, end, minDur, need) => {
    out.textContent = '';
    if (!chains.length) {
      out.textContent = `Keine Kette gefunden (${toTime(start)}–${toTime(end)}, mind. ${minDur} Min. je Buchung).`;
      return;
    }
    chains.forEach((chain, idx) => {
      out.appendChild(
        chainRow(chain, `Kette ${idx + 1} · ${chain.length} Buchung${chain.length > 1 ? 'en' : ''}`, need)
      );
    });
  };

  const buildChainBox = () => {
    const state = load(CHAIN_KEY, { minDur: 60 });
    const { box, body } = makeBox('rcc-chain-box', 'Buchungsketten');

    const dur = document.createElement('input');
    dur.type = 'number';
    dur.id = 'rcc-chain-min';
    dur.min = '15';
    dur.max = '840';
    dur.step = '15';
    dur.value = String(Math.max(15, Number(state.minDur) || 60));
    dur.addEventListener('input', () => save(CHAIN_KEY, { minDur: Number(dur.value) || 60 }));

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Ketten suchen';
    btn.addEventListener('click', () => {
      const out = document.getElementById('rcc-chain-out');
      if (!out) return;
      const data = getRoomData();
      if (!data) {
        out.textContent = 'Verfügbarkeiten werden noch geladen …';
        return;
      }
      const { start, end } = getRange();
      const minDur = Math.max(15, Number(dur.value) || 60);
      const need = readNeed();
      const all = [...data, ...annyRoomData()];
      renderChains(out, findChains(all, start, end, minDur, need), start, end, minDur, need);
    });

    body.append(makeLabel('Min. Dauer (Min.)', 'rcc-chain-min'), dur, btn);
    return box;
  };

  /* ---------- anny.co: Lernräume (Gruppenräume der Bibliothek) ---------- */
  // Public JSON API behind https://anny.co/explore/fh-dortmund/resources?o-cat=study-room
  const ANNY_API = 'https://b.anny.co/api/v1';
  const ANNY_ORG = 'fh-dortmund';
  const ANNY_CATEGORY = 'study-room';
  const ANNY_CAPACITY = 8; // "Kapazität (8)" – not part of the resource list
  const ANNY_TYPE = 'Lernraum (anny)';
  const ANNY_DEFAULT_SLOT = 120; // "Reservierung · 2 Stunden"
  const ANNY_KEY = 'rcc-anny-v1';
  // false: one booking per day (anny's rule) · true: several consecutive slots / bookings allowed
  let annyMulti = Boolean(load(ANNY_KEY, { multi: false }).multi);

  const pad2 = (n) => String(n).padStart(2, '0');
  const isoDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const nextDay = (date) => {
    const [y, m, d] = date.split('-').map(Number);
    return isoDate(new Date(y, m - 1, d + 1));
  };
  // "+01:00" / "+02:00" for the given day (browser time zone = Europe/Berlin)
  const tzOffset = (date) => {
    const o = -new Date(`${date}T12:00:00`).getTimezoneOffset();
    const a = Math.abs(o);
    return `${o >= 0 ? '+' : '-'}${pad2(Math.floor(a / 60))}:${pad2(a % 60)}`;
  };
  const nowMinutes = () => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  };

  const annyCalendarHref = (date) =>
    `https://anny.co/explore/${ANNY_ORG}/resources?o-cat=${ANNY_CATEGORY}&o-v=calendar&o-cv=day&o-cd=${date}`;
  const annyBookHref = (room) =>
    `https://anny.co/book/${room.anny.slug}?startDate=${encodeURIComponent(
      `${room.date}T00:00:00${tzOffset(room.date)}`
    )}`;

  // Cross-origin request goes through the background worker (host permission for b.anny.co)
  const annyFetch = (url) =>
    new Promise((resolve, reject) => {
      const rt = typeof chrome !== 'undefined' && chrome.runtime;
      if (rt && rt.sendMessage) {
        rt.sendMessage({ type: 'rcc-anny-fetch', url }, (res) => {
          if (rt.lastError || !res) return reject(new Error((rt.lastError && rt.lastError.message) || 'No response'));
          if (res.ok) resolve(res.data);
          else reject(new Error(res.error));
        });
      } else {
        fetch(url, { headers: { Accept: 'application/vnd.api+json' } })
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
          .then(resolve, reject);
      }
    });

  // Date the current FH page is about
  const currentDate = () => {
    if (rooms && rooms.size) return rooms.values().next().value.date;
    const card = (cards || []).find((c) => c.units && c.units.length);
    if (card) return card.units[0].date;
    const m = location.pathname.match(/\/(\d{4}-\d{2}-\d{2})(?:\/|$)/);
    if (m) return m[1];
    const dateInput = document.getElementById('date'); // the page's own date picker
    if (dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value)) return dateInput.value;
    return isoDate(new Date());
  };

  let annyResources = null; // Promise<[{ id, name, slug }]>
  const annyDays = new Map(); // date -> { state: 'loading' | 'ok' | 'error', rooms }

  const loadAnnyResources = () => {
    if (!annyResources) {
      annyResources = annyFetch(
        `${ANNY_API}/organizations/${ANNY_ORG}/resources?filter[category]=${ANNY_CATEGORY}&page[size]=50` // API max: 50
      ).then((j) =>
        (j.data || []).map((d) => ({ id: Number(d.id), name: d.attributes.name, slug: d.attributes.slug }))
      );
    }
    return annyResources;
  };

  // calendar-events: "period" = opening hours, everything else (bookings, blockers) = busy
  const parseAnnyDay = (json, date, resources) => {
    const isToday = date === isoDate(new Date());
    const byId = new Map(resources.map((r) => [r.id, { ...r, periods: [], busy: [], dur: ANNY_DEFAULT_SLOT }]));
    ((json.data && json.data.events) || []).forEach((ev) => {
      const r = byId.get(Number(ev.resource_id));
      const s = ev.local_start_date || '';
      const e = ev.local_end_date || '';
      if (!r || s.slice(0, 10) !== date) return;
      const a = toMinutes(s.slice(11, 16));
      const b = e.slice(0, 10) === date ? toMinutes(e.slice(11, 16)) : 24 * 60;
      if (ev.type === 'period') {
        // Not bookable (e.g. beyond the booking horizon). Today it is also false once the
        // first slot lies in the past, so there the bookings decide.
        if (ev.is_available === false && !isToday) return;
        const svc = ((ev.resource_availability_result || {}).serviceAvailabilityResults || [])[0];
        const d = svc && Number(svc.duration);
        if (d > 0) r.dur = d <= 24 ? d * 60 : d; // hours
        r.periods.push([a, b]);
      } else if (!ev.is_transparent) {
        r.busy.push([a, b]);
      }
    });
    return [...byId.values()]
      .filter((r) => r.periods.length)
      .map((r) => {
        // Fixed slots from the opening time on (08–10, 10–12, ...)
        const slots = [];
        r.periods.forEach(([ps, pe]) => {
          for (let a = ps; a + r.dur <= pe; a += r.dur) {
            if (!overlaps(r.busy, a, a + r.dur)) slots.push([a, a + r.dur]);
          }
        });
        return {
          id: `anny:${r.id}`,
          label: r.name,
          cap: { desks: ANNY_CAPACITY, seats: 0, type: ANNY_TYPE },
          date,
          roomId: null,
          columns: [{ name: '', slots: r.busy, deskId: null, roomId: null }],
          anny: { slug: r.slug, slots },
        };
      });
  };

  // Free slots that have not ended yet
  const annyLiveSlots = (room) => {
    if (room.date !== isoDate(new Date())) return room.anny.slots;
    const now = nowMinutes();
    return room.anny.slots.filter(([, b]) => b > now);
  };
  // Bookable ranges: single slots, or (multi mode) back-to-back free slots merged
  const annyRanges = (room) => {
    const slots = annyLiveSlots(room);
    if (!annyMulti) return slots;
    const out = [];
    slots.forEach(([a, b]) => {
      const last = out[out.length - 1];
      if (last && last[1] === a) last[1] = b;
      else out.push([a, b]);
    });
    return out;
  };
  const annyCoverSlot = (room, a, b) => annyRanges(room).find(([x, y]) => x <= a && y >= b);
  // The individual 2-hour slots needed to cover [a,b]
  const annySlotsFor = (room, a, b) => annyLiveSlots(room).filter(([x, y]) => x < b && y > a);

  const loadAnnyDay = (date) => {
    if (annyDays.has(date)) return;
    annyDays.set(date, { state: 'loading', rooms: [] });
    loadAnnyResources()
      .then((resources) => {
        if (!resources.length) return [];
        const q = new URLSearchParams({
          'filter[compact]': '1',
          'filter[exclude_child_resources]': '1',
          'filter[without_availability]': '0',
          timezone: 'Europe/Berlin',
          start_date: `${date}T00:00:00${tzOffset(date)}`,
          end_date: `${nextDay(date)}T00:00:00${tzOffset(nextDay(date))}`,
        });
        resources.forEach((r) => q.append('resource_id[]', String(r.id)));
        return annyFetch(`${ANNY_API}/calendar-events?${q}`).then((j) => parseAnnyDay(j, date, resources));
      })
      .then(
        (list) => annyDays.set(date, { state: 'ok', rooms: list }),
        (e) => {
          console.warn('[FH-Rooms] Could not load anny rooms', date, e);
          annyDays.set(date, { state: 'error', rooms: [] });
        }
      )
      .then(() => refreshAnny());
  };

  const annyRoomData = () => {
    const day = annyDays.get(currentDate());
    return day && day.state === 'ok' ? day.rooms : [];
  };

  // Notice below the filter boxes: direct anny booking, chain with anny, or free anny slots
  const updateAnny = () => {
    const out = document.getElementById('rcc-anny');
    if (!out) return;
    out.textContent = '';
    const pass = makeFilter();
    const list = annyRoomData().filter((r) => pass(r.cap));
    if (!list.length) return;

    const { start, end } = getRange();
    const rangeText = `${toTime(start)}–${toTime(end)}`;
    const need = readNeed();
    const date = list[0].date;
    const inRange = list
      .map((room) => ({ room, slots: annyLiveSlots(room).filter(([a, b]) => a < end && b > start) }))
      .filter((x) => x.slots.length);
    if (!inRange.length) return; // nothing free at anny in the selected range

    const title = document.createElement('div');
    title.className = 'rcc-chain-title';
    out.appendChild(title);

    const direct = list.filter((room) => annyCoverSlot(room, start, end));
    if (direct.length) {
      title.textContent = `anny: ${direct.length} ${direct.length > 1 ? 'Lernräume' : 'Lernraum'} für ${rangeText} frei`;
      const row = document.createElement('div');
      row.className = 'rcc-chain';
      direct.forEach((room) => row.appendChild(segmentLink(room, start, end, need)));
      out.appendChild(row);
    } else {
      const minEl = document.getElementById('rcc-chain-min');
      const minDur = Math.max(15, Number(minEl && minEl.value) || 60);
      const chains = findChains([...(getRoomData() || []), ...list], start, end, minDur, need)
        .filter((c) => c.some((seg) => seg.room.anny))
        .slice(0, 2);
      if (chains.length) {
        title.textContent = `anny: Buchungskette mit Lernraum für ${rangeText} möglich`;
        chains.forEach((chain, i) =>
          out.appendChild(chainRow(chain, `Kette ${i + 1} · ${chain.length} Buchung${chain.length > 1 ? 'en' : ''}`, need))
        );
      } else {
        title.textContent = `anny: freie Lernraum-Slots im Zeitraum ${rangeText}`;
        const row = document.createElement('div');
        row.className = 'rcc-chain';
        inRange.forEach(({ room, slots }) => {
          const [a, b] = slots[0];
          const link = segmentLink(room, a, b, need);
          link.textContent = `${room.label} · ${slots.map(([x, y]) => `${toTime(x)}–${toTime(y)}`).join(', ')}`;
          row.appendChild(link);
        });
        out.appendChild(row);
      }
    }

    const cal = document.createElement('a');
    cal.className = 'rcc-anny-cal';
    cal.href = annyCalendarHref(date);
    cal.target = '_blank';
    cal.rel = 'noopener';
    cal.textContent = 'Zur anny-Kalenderansicht';
    out.appendChild(cal);
  };

  // Filter-row box: is any anny room free in the selected range? + link to the 5-room overview
  const buildAnnyBox = () => {
    const { box, body } = makeBox('rcc-anny-box', 'EF44 Bibliothek');
    const status = document.createElement('span');
    status.id = 'rcc-anny-status';
    status.className = 'rcc-anny-status';
    status.textContent = 'Wird geladen …';
    const link = document.createElement('a');
    link.id = 'rcc-anny-link';
    link.className = 'rcc-anny-cal';
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Übersicht öffnen';
    link.title = 'anny-Kalenderansicht mit allen Lernräumen öffnen';
    link.href = annyCalendarHref(currentDate());

    const multi = document.createElement('input');
    multi.type = 'checkbox';
    multi.id = 'rcc-anny-multi';
    multi.checked = annyMulti;
    multi.addEventListener('change', () => {
      annyMulti = multi.checked;
      save(ANNY_KEY, { multi: annyMulti });
    });
    const multiLabel = document.createElement('label');
    multiLabel.className = 'rcc-check';
    multiLabel.title = 'anny erlaubt offiziell nur 1 Buchung pro Tag. Aktiviert: mehrere Slots hintereinander zählen.';
    multiLabel.append(multi, document.createTextNode('Mehrere Buchungen'));

    body.style.flexWrap = 'wrap';
    body.append(status, multiLabel, link);
    return box;
  };

  const updateAnnyBox = (date, day) => {
    const status = document.getElementById('rcc-anny-status');
    const link = document.getElementById('rcc-anny-link');
    if (!status || !link) return;
    link.href = annyCalendarHref(date);
    const { start, end } = getRange();
    const rangeText = `${toTime(start)}–${toTime(end)}`;
    let text;
    let color = GRAY;
    let title = rangeText;
    if (!day || day.state === 'loading') {
      text = 'Wird geladen …';
    } else if (day.state === 'error') {
      text = 'Nicht erreichbar';
    } else if (!day.rooms.length) {
      text = 'Nicht buchbar';
      title = 'An diesem Tag geschlossen oder (noch) nicht buchbar';
    } else {
      const free = day.rooms.filter((r) => annyCoverSlot(r, start, end));
      const partly = day.rooms.filter((r) => annyLiveSlots(r).some(([a, b]) => a < end && b > start));
      if (free.length) {
        text = `${free.length} von ${day.rooms.length} frei`;
        color = GREEN;
        title = `Frei ${rangeText}: ${free.map((r) => r.label).join(', ')}`;
      } else if (partly.length) {
        text = 'Nur teilweise frei';
        color = '#f59e0b';
        title = `Kein Raum für ganz ${rangeText} ${
          annyMulti ? 'frei' : 'mit einer Buchung (fester 2-Std.-Slot) abdeckbar'
        }, aber freie Slots in: ${partly
          .map((r) => r.label)
          .join(', ')}`;
      } else {
        text = 'Kein Raum frei';
        color = RED;
      }
    }
    if (status.textContent !== text) status.textContent = text;
    status.style.setProperty('--rcc-dot', color);
    status.title = title;
  };

  let annySig = '';
  const refreshAnny = () => {
    if (!document.getElementById('rcc-anny') && !document.getElementById('rcc-anny-status')) return;
    const date = currentDate();
    loadAnnyDay(date);
    const { start, end } = getRange();
    const day = annyDays.get(date);
    // Minute changes matter today (slots expire)
    const sig = [date, day && day.state, start, end, filterSig(), results.size, dashboardState, cardsReady,
      date === isoDate(new Date()) ? Math.floor(nowMinutes() / 5) : ''].join('/');
    if (sig === annySig) return;
    annySig = sig;
    updateAnnyBox(date, day);
    updateAnny();
  };

  /* ---------- Run + keep alive ---------- */
  const run = () => {
    addBoxes();
    initAvailability();
    initCards();
    applyFilters();
    enhanceModal();
    refreshHint();
    refreshAnny();
  };

  // Time / filter changes don't always touch the DOM -> refresh the notices explicitly
  const refreshNotices = () =>
    setTimeout(() => {
      refreshHint();
      refreshAnny();
    }, 0);
  document.addEventListener('rcc:timechange', refreshNotices);
  ['input', 'change'].forEach((type) =>
    document.addEventListener(type, (ev) => {
      if (ev.target && ev.target.id && ev.target.id.startsWith('rcc-')) refreshNotices();
    })
  );

  prefillBooking();
  run();
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
})();