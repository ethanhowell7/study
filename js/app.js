/* EC 205 Final Prep: app logic (routing, plan, lessons, practice, drills, lab, cards, progress). */
{
  const LS = window.EC_LESSONS, CT = window.EC_CONTENT, PLAN = window.EC_PLAN, DR = window.EC_DRILLS, LAB = window.EC_LAB, G = window.G;
  const L = LS.L, TOP = {}; L.forEach(l => { TOP[l.id] = l; });
  const QE = window.EC_QE || { src: {}, q: [] }, QX = window.EC_QX || [];
  const SRC = Object.assign({}, QE.src, { NEW: 'Extra practice (original)' });
  const Q = QE.q.concat(QX), QI = {}; Q.forEach(q => { QI[q.id] = q; });
  const HAS_EXAMS = QE.q.length > 0;
  const unitOf = t => (TOP[t] ? TOP[t].u : 'Micro');
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LET = 'ABCDEF';
  const KEY = 'ec205-final-v1';
  let ST = {};
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') ST = v; } catch (e) { /* storage blocked */ }
  ['ans', 'plan', 'flags', 'drills', 'cards', 'conf'].forEach(k => { if (!ST[k] || typeof ST[k] !== 'object' || Array.isArray(ST[k])) ST[k] = {}; });
  if (!Array.isArray(ST.mocks)) ST.mocks = [];
  ST.streak = +ST.streak || 0; ST.best = +ST.best || 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { /* ignore */ } };

  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const acc = ids => { let n = 0, ok = 0; ids.forEach(id => { const a = ST.ans[id]; if (a && QI[id]) { n++; if (a.ok) ok++; } }); return { n, ok, p: n ? ok / n : null }; };
  const topicIds = t => Q.filter(q => q.t === t).map(q => q.id);
  const unitIds = u => Q.filter(q => unitOf(q.t) === u).map(q => q.id);
  const missedIds = () => Q.filter(q => ST.ans[q.id] && !ST.ans[q.id].ok).map(q => q.id);
  const flaggedIds = () => Q.filter(q => ST.flags[q.id]).map(q => q.id);
  const meter = p => p == null ? '<div class="meter"></div>' : `<div class="meter"><i class="${p < 0.6 ? 'lo' : p < 0.8 ? 'mid' : ''}" style="width:${Math.max(4, Math.round(p * 100))}%"></i></div>`;
  const pct = p => (p == null ? '–' : Math.round(p * 100) + '%');
  let toastT = null;
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200);
  }
  const TOOLS = { elas: { d: ['elasMid', 'pctQ', 'revenue'] }, ielas: { d: ['incomeElas', 'crossElas'] }, infl: { d: ['inflation', 'cpiConvert', 'compound', 'realRate'] }, real: { d: ['realGDP', 'growth'] }, unemp: { d: ['unemp'] }, cycle: { d: ['gap'] }, gdp: { d: ['gdpExp'] }, percap: { d: ['perCap'] }, ppf: { d: ['compTime', 'compUnits'] }, mkt: { d: ['equil'], lab: 'none' }, sd: { lab: 'none' }, surp: { d: ['surplus'], lab: 'none' }, cf: { d: ['ceilFloor'], lab: 'ceiling' }, quota: { d: ['quota'], lab: 'quota' }, tax: { d: ['tax'], lab: 'tax' }, trade: { lab: 'tariff' }, ext: { lab: 'negext' } };

  /* ---------------- time & plan ---------------- */
  const parseDT = (date, t) => { const [y, m, d] = date.split('-').map(Number); const [h, mi] = t.split(':').map(Number); return new Date(y, m - 1, d, h, mi); };
  const hm12 = t => { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return [`${h}:${String(m).padStart(2, '0')}`, ap]; };
  const t12 = t => hm12(t).join(' ');
  const [exD, exT] = PLAN.exam.start.split('T'), [enD, enT] = PLAN.exam.end.split('T');
  const EXAM = parseDT(exD, exT), EXAM_END = parseDT(enD, enT);
  const dayLabel = date => {
    const d = parseDT(date, '12:00'), now = new Date(), tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const same = (x, y) => x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
    return [d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }), same(d, now) ? 'Today' : same(d, tom) ? 'Tomorrow' : ''];
  };
  function flatPlan() {
    const F = [];
    PLAN.days.forEach(day => day.items.forEach(it => F.push({ day, it, id: `${day.date}-${it.t}`, start: parseDT(day.date, it.t), end: it.e ? parseDT(day.date, it.e) : null })));
    F.forEach((x, i) => {
      const n = F[i + 1], midnight = new Date(x.start.getFullYear(), x.start.getMonth(), x.start.getDate() + 1);
      x.endEff = x.end || (n && n.day === x.day ? n.start : n ? new Date(Math.min(midnight, n.start)) : new Date(x.start.getTime() + 3.6e6));
    });
    return F;
  }
  const actBtns = (act, first) => act ? `<div class="acts">${act.map((a, j) => `<button class="btn${j === 0 && first ? ' pri' : ''}" data-act="${esc(a[1])}">${esc(a[0])}</button>`).join('')}</div>` : '';
  function renderHome() {
    const now = new Date(), F = flatPlan(), cur = F.findIndex(x => now >= x.start && now < x.endEff), nxt = F.findIndex(x => x.start > now);
    let card = '';
    if (cur >= 0) {
      const x = F[cur], left = Math.max(1, Math.ceil((x.endEff - now) / 60000)), frac = Math.min(1, (now - x.start) / (x.endEff - x.start)), then = F[cur + 1];
      card = `<div class="now"><div class="lbl">Right now · ${t12(x.it.t)}${x.it.e ? '–' + t12(x.it.e) : ''}</div><h2>${esc(x.it.h)}</h2>${x.it.p ? `<p>${esc(x.it.p)}</p>` : ''}<div class="bar"><i style="width:${Math.round(frac * 100)}%"></i></div><div class="cap" style="margin:0">${left >= 60 ? Math.floor(left / 60) + ' h ' + (left % 60) + ' min' : left + ' min'} left in this block</div>${actBtns(x.it.act, true)}${then ? `<div class="then">Then at ${t12(then.it.t)}: ${esc(then.it.h)}</div>` : ''}</div>`;
    } else if (nxt >= 0) {
      const x = F[nxt], mins = Math.ceil((x.start - now) / 60000);
      card = `<div class="now"><div class="lbl">Up next · ${dayLabel(x.day.date)[1] || dayLabel(x.day.date)[0]} at ${t12(x.it.t)} (in ${mins >= 60 ? Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min' : mins + ' min'})</div><h2>${esc(x.it.h)}</h2>${x.it.p ? `<p>${esc(x.it.p)}</p>` : ''}${actBtns(x.it.act, true)}</div>`;
    } else {
      card = `<div class="now"><div class="lbl">Plan complete</div><h2>${now > EXAM_END ? 'The exam is done. Nice work.' : 'Nothing else scheduled.'}</h2><p>Everything here still works for review.</p></div>`;
    }
    $('#nowCard').innerHTML = card;
    let h = '';
    PLAN.days.forEach(day => {
      const [lab, rel] = dayLabel(day.date);
      h += `<h3 class="day">${esc(lab)}${rel ? ` <span class="tag">${rel}</span>` : ''}</h3>`;
      day.items.forEach(it => {
        const x = F.find(f => f.day === day && f.it === it), isCur = cur >= 0 && F[cur] === x, past = now >= x.endEff, done = !!ST.plan[x.id];
        const [tm, ap] = hm12(it.t);
        const chk = it.k === 'do' ? `<button class="chk" data-plan="${x.id}" aria-pressed="${done}" aria-label="Mark ${esc(it.h)} done">${done ? '✓' : ''}</button>` : '';
        h += `<div class="slot ${it.k}${isCur ? ' cur' : past ? ' past' : ''}${done ? ' done' : ''}"><div class="tm">${tm}<span class="ap">${ap}</span>${it.e ? `<small>to ${t12(it.e)}</small>` : ''}</div><div><h3>${chk}<span class="tt">${esc(it.h)}</span>${isCur ? '<span class="tag">Now</span>' : ''}</h3>${it.p ? `<p>${esc(it.p)}</p>` : ''}${past && !isCur ? '' : actBtns(it.act, false)}</div></div>`;
      });
    });
    $('#planList').innerHTML = h;
    const ex = PLAN.exam;
    $('#examCard').innerHTML = `<h3>The exam</h3><dl class="kv"><dt>When</dt><dd>${esc(EXAM.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }))} · ${t12(exT)}–${t12(enT)}</dd><dt>Where</dt><dd>${esc(ex.room)}</dd><dt>What</dt><dd>Cumulative multiple choice (macro + micro) plus a 2-point extra-credit question</dd></dl><p class="note" style="margin:12px 0 6px">${esc(ex.note)}</p><b style="font-size:14px">Bring</b><ul class="bring"><li>Pencil and eraser</li><li>Calculator (check what's allowed)</li><li>Student ID</li></ul>`;
    const a = acc(Object.keys(ST.ans)), mac = acc(unitIds('Macro')), mic = acc(unitIds('Micro')), got = Object.values(ST.conf).filter(v => v === 2).length, best = ST.mocks.length ? Math.max(...ST.mocks.map(m => m.ok / m.n)) : null;
    $('#homeProg').innerHTML = `<h3>Your progress</h3><div class="urow"><span>Macro</span>${meter(mac.p)}<span>${pct(mac.p)}</span></div><div class="urow"><span>Micro</span>${meter(mic.p)}<span>${pct(mic.p)}</span></div><p class="cap">${a.n} of ${Q.length} questions done · ${missedIds().length} to retry · ${got} of ${CT.TOPICS.length} topics "got it"${best != null ? ` · best mock ${pct(best)}` : ''}</p><div class="acts"><a class="btn sm" href="#progress">Full progress</a></div>`;
  }

  function renderStats() {
    const a = acc(Object.keys(ST.ans));
    $('#stats').innerHTML = `<span><b>${a.n}</b> of ${Q.length} questions done</span><span><b>${pct(a.p)}</b> correct</span><span><b>${missedIds().length}</b> to retry</span>`;
  }
  function countdown() {
    const ms = EXAM - new Date();
    if (ms <= 0) { $('#cdv').textContent = new Date() < EXAM_END ? 'Now' : 'Done'; $('#cdl').textContent = new Date() < EXAM_END ? 'good luck' : 'exam finished'; return; }
    const h = Math.floor(ms / 3.6e6), m = Math.floor(ms % 3.6e6 / 6e4);
    $('#cdv').textContent = h >= 48 ? `${Math.floor(h / 24)} days` : h >= 1 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m} min`;
  }
  $('#examline').textContent = `${EXAM.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${t12(exT)} · ${PLAN.exam.room} · cumulative, macro + micro`;

  /* ---------------- learn ---------------- */
  function renderLearn() {
    let h = '';
    ['Macro', 'Micro'].forEach(u => {
      h += `<h3 class="h3" id="u-${u}">${u}economics</h3><div class="ugrid">`;
      L.filter(l => l.u === u).forEach(l => {
        const ids = topicIds(l.id), a = acc(ids);
        h += `<a class="tile" href="#lesson-${l.id}"><b>${esc(l.name)}</b><small><span>${ids.length} questions</span><span>${a.n ? pct(a.p) + ' right' : 'not started'}</span></small>${meter(a.p)}</a>`;
      });
      h += '</div>';
    });
    $('#learnList').innerHTML = h;
    renderTopics();
  }
  function renderTopics() {
    const vals = CT.TOPICS.map((_, i) => ST.conf[i]);
    $('#topicSum').innerHTML = `<span><b>${vals.filter(v => v === 2).length}</b> got it</span><span><b>${vals.filter(v => v === 1).length}</b> shaky</span><span><b>${vals.filter(v => v === 0).length}</b> not yet</span><span><b>${vals.filter(v => v === undefined).length}</b> unrated</span>`;
    $('#topics').innerHTML = CT.TOPICS.map(([u, name, ls], i) => `<div class="trow"><div><b>${esc(name)}</b> <span class="empty">· ${u}</span><div class="links">${ls.map(id => `<a href="#lesson-${id}">${esc(TOP[id].name)}</a>`).join('')}<a href="#practice" data-act="topics:${ls.join(',')}">Practice →</a></div></div><div class="seg" role="group" aria-label="How confident: ${esc(name)}">${['Not yet', 'Shaky', 'Got it'].map((t, j) => `<button class="c${j}" data-conf="${i}:${j}" aria-pressed="${ST.conf[i] === j}">${t}</button>`).join('')}</div></div>`).join('') +
      `<div class="trow"><div><b>Extra credit question (2 pts)</b> <span class="empty">· on the exam</span><div class="cap" style="margin:2px 0 0">Always answer it. A guess can't cost you anything.</div></div></div>`;
  }
  let LQ = null;
  function renderLesson(id) {
    const l = TOP[id];
    if (!l) { location.hash = '#learn'; return; }
    const i = L.indexOf(l), prev = L[i - 1], next = L[i + 1], ids = topicIds(id), a = acc(ids), tools = TOOLS[id] || {};
    const figs = (l.pic ? `<div class="fig">${LS.PIC[l.pic]}</div>` : '') + l.g.map(g => `<div class="fig">${G(g.s)}<p class="cap">${g.cap}</p></div>`).join('');
    const toolBtns = (tools.d || []).map(d => `<button class="btn sm" data-act="drill:${d}">Drill: ${esc(DR.BY[d].name)}</button>`).join('') + (tools.lab ? `<button class="btn sm" data-act="lab:${tools.lab}">Try it in the graph lab</button>` : '');
    const pool = shuffle(ids.slice()).sort((x, y) => (ST.ans[x] ? (ST.ans[x].ok ? 2 : 0) : 1) - (ST.ans[y] ? (ST.ans[y].ok ? 2 : 0) : 1));
    LQ = { id, ids: pool.slice(0, 3), fb: {} };
    $('#lesson').innerHTML = `<div class="ltop"><a class="btn sm" href="#learn">← All lessons</a><span class="sub" style="margin:0">${l.u} · lesson ${i + 1} of ${L.length}${a.n ? ` · you're at ${pct(a.p)}` : ''}</span></div>
      <h2 class="h2">${esc(l.name)}</h2><p class="big">${l.big}</p>
      <div class="lgrid"><div>${figs}<div class="box fx"><h3>Formulas & rules</h3>${l.f.map(f => `<code>${esc(f)}</code>`).join('')}</div></div>
      <div><ul>${l.pts.map(p => `<li>${p}</li>`).join('')}</ul>
      <div class="box"><h3>Worked examples from your exams</h3><p style="margin:0">${l.ex}</p></div>
      <div class="box trap"><h3>Traps</h3><ul>${l.tr.map(t => `<li>${t}</li>`).join('')}</ul></div>
      ${toolBtns ? `<div class="box"><h3>Tools for this topic</h3><div class="acts" style="margin:0">${toolBtns}</div></div>` : ''}
      <div class="acts"><button class="btn pri" data-act="topics:${id}">Practice all ${ids.length} questions</button></div></div></div>
      <h3 class="h3">Quick check</h3><p class="sub" style="margin-bottom:4px">Three questions on this topic (ones you haven't gotten right come first).</p><div id="quick"></div>
      <div class="acts" style="margin-top:18px">${prev ? `<a class="btn" href="#lesson-${prev.id}">← ${esc(prev.name)}</a>` : ''}${next ? `<a class="btn" href="#lesson-${next.id}">${esc(next.name)} →</a>` : ''}</div>`;
    renderQuick();
    window.scrollTo(0, 0);
  }
  const qBody = q => q.img ? `<div class="qimgw"><img class="qimg" src="${esc(q.img)}" alt="${esc(q.s)}" loading="lazy"></div><p class="cap" style="margin:4px 0 0">Tap the figure to zoom.</p>` : `<p class="qstem">${esc(q.s)}</p>`;
  function renderQuick() {
    const el = $('#quick'); if (!el || !LQ) return;
    if (!LQ.ids.length) { el.innerHTML = '<p class="empty">No questions for this topic in the bank.</p>'; return; }
    el.innerHTML = LQ.ids.map((id, k) => {
      const q = QI[id], p = LQ.fb[id];
      const opts = q.o.map((o, j) => `<button class="opt${p !== undefined ? (j === q.a ? ' right' : j === p ? ' wrong' : '') : ''}" data-qo="${id}:${j}"${p !== undefined ? ' disabled' : ''}><b>${LET[j]}</b><span>${esc(o)}</span></button>`).join('');
      return `<div class="qc"><div class="qhead"><span><b>${k + 1}.</b> ${esc(SRC[q.src] || q.src)} #${q.n}</span></div>${qBody(q)}<div class="opts">${opts}</div>${p !== undefined ? `<div class="exp"><div class="v ${p === q.a ? 'ok">Correct' : `no">Not quite. The answer is ${LET[q.a]}.`}</div><p>${esc(q.e)}</p></div>` : ''}</div>`;
    }).join('');
  }

  /* ---------------- practice ---------------- */
  let SES = null, tick = null;
  function smart(n) {
    const tacc = {}; L.forEach(l => { tacc[l.id] = acc(topicIds(l.id)).p; });
    const pool = Q.map(q => {
      const a = ST.ans[q.id], tp = tacc[q.t], tw = tp == null ? 1.3 : 1 + (1 - tp) * 2;
      let w = !a ? 2 : a.ok ? 0.35 : 3.5; if (ST.flags[q.id]) w += 1.5; if (/F26$/.test(q.src)) w *= 1.2;
      return [q.id, w * tw];
    });
    const out = [];
    while (out.length < n && pool.length) {
      let r = Math.random() * pool.reduce((s, x) => s + x[1], 0), i = 0;
      for (; i < pool.length - 1; i++) { r -= pool[i][1]; if (r <= 0) break; }
      out.push(pool[i][0]); pool.splice(i, 1);
    }
    return out;
  }
  function mock() {
    const pick = (arr, n) => {
      const by = {}; arr.forEach(q => { (by[q.t] = by[q.t] || []).push(q); });
      Object.values(by).forEach(shuffle);
      const keys = shuffle(Object.keys(by)), out = [];
      for (let r = 0; out.length < n; r++) { let added = false; keys.forEach(k => { if (out.length < n && by[k][r]) { out.push(by[k][r]); added = true; } }); if (!added) break; }
      return out;
    };
    return shuffle(pick(Q.filter(q => unitOf(q.t) === 'Macro'), 17).concat(pick(Q.filter(q => unitOf(q.t) === 'Micro'), 33))).map(q => q.id);
  }
  function startSet(o) {
    let ids = [], label = '', exam = false;
    if (o.kind === 'src') { ids = Q.filter(q => q.src === o.src).map(q => q.id); label = SRC[o.src] || o.src; }
    else if (o.kind === 'topics') { ids = shuffle(Q.filter(q => o.topics.includes(q.t)).map(q => q.id)); label = o.topics.length === 1 && TOP[o.topics[0]] ? TOP[o.topics[0]].name : 'Mixed topics'; }
    else if (o.kind === 'unit') { ids = shuffle(unitIds(o.u)); label = o.u + ' only'; }
    else if (o.kind === 'all') { ids = shuffle(Q.map(q => q.id)); label = 'Everything, shuffled'; }
    else if (o.kind === 'missed') { ids = shuffle(missedIds()); label = 'Retry missed'; }
    else if (o.kind === 'flagged') { ids = shuffle(flaggedIds()); label = 'Flagged'; }
    else if (o.kind === 'smart') { ids = smart(20); label = 'Smart review'; }
    else if (o.kind === 'mock') { ids = mock(); label = 'Mock final'; exam = true; }
    SES = { o, label, ids, i: 0, exam, picks: {}, t0: Date.now(), fb: null, done: false };
    const d = $('#pickD'); if (d) d.open = false;
    if (location.hash !== '#practice') location.hash = '#practice'; else renderPractice();
    setTimeout(() => { const el = $('#qarea'); if (!el) return; const top = el.getBoundingClientRect().top; if (top < 0 || top > innerHeight * 0.6) el.scrollIntoView({ block: 'start' }); }, 40);
  }
  function renderPicker() {
    const cur = SES ? JSON.stringify(SES.o) : '';
    const chip = (o, label, n) => { const j = JSON.stringify(o); return `<button class="chip" data-set='${j}' aria-pressed="${cur === j}">${label}${n !== undefined ? `<span class="n">${n}</span>` : ''}</button>`; };
    const srcChip = (s, label) => { const ids = Q.filter(q => q.src === s).map(q => q.id); return ids.length ? chip({ kind: 'src', src: s }, label, `${acc(ids).n}/${ids.length}`) : ''; };
    const opts = u => L.filter(l => l.u === u).map(l => `<option value="${l.id}">${esc(l.name)} (${topicIds(l.id).length})</option>`).join('');
    $('#pickCur').textContent = SES ? `· now: ${SES.label}` : '';
    $('#setpick').innerHTML = `
      <div class="grp">Start here</div><div class="sets">${chip({ kind: 'smart' }, 'Smart review · 20')}${srcChip('T1F26', "Your Test 1 (F'26)")}${srcChip('T2F26', "Your Test 2 (F'26)")}${srcChip('T3F26', "Your Test 3 (F'26)")}</div>
      <div class="grp">Exam-style</div><div class="sets">${chip({ kind: 'mock' }, 'Mock final · 50 Q · timed')}${srcChip('FS23', "Spring '23 final")}${chip({ kind: 'missed' }, 'Retry missed', missedIds().length)}${chip({ kind: 'flagged' }, 'Flagged', flaggedIds().length)}${chip({ kind: 'unit', u: 'Macro' }, 'Macro only')}${chip({ kind: 'unit', u: 'Micro' }, 'Micro only')}${chip({ kind: 'all' }, 'Everything')}</div>
      ${HAS_EXAMS ? `<div class="grp">Past tests</div><div class="sets">${srcChip('T1S26', "Test 1 S'26")}${srcChip('T1F25', "Test 1 F'25")}${srcChip('T2S26', "Test 2 S'26")}${srcChip('T2S25', "Test 2 S'25")}${srcChip('T3S26', "Test 3 S'26")}${srcChip('NEW', 'Original questions')}</div>` : `<div class="sets">${srcChip('NEW', 'Original questions')}</div>`}
      <div class="grp">One topic</div><div class="sets"><label for="tsel" class="sr">Topic</label><select id="tsel" class="chip"><optgroup label="Macro">${opts('Macro')}</optgroup><optgroup label="Micro">${opts('Micro')}</optgroup></select><button class="btn sm" data-topic="1">Start topic</button></div>`;
  }
  function renderQ() {
    const box = $('#qarea');
    if (!SES) { box.innerHTML = `<div class="qcard"><p class="qstem">Pick a set above. Not sure where to start? <b>Smart review</b> pulls 20 questions weighted toward topics you miss and questions you haven't seen. Your own Fall '26 tests are the closest thing to the final.</p><div class="acts"><button class="btn pri" data-set='{"kind":"smart"}'>Start smart review</button><button class="btn" data-set='{"kind":"mock"}'>Mock final</button></div></div>`; return; }
    if (!SES.ids.length) { box.innerHTML = `<div class="qcard"><p class="qstem">${SES.o.kind === 'missed' ? 'Nothing to retry. Every question you miss lands here.' : SES.o.kind === 'flagged' ? 'No flagged questions yet. Tap "Flag" on any question to save it here.' : SES.o.kind === 'src' && !HAS_EXAMS ? 'Your past exams aren\'t in this copy of the site (they\'re left out of the public version). Try Smart review, a topic, or the original questions instead.' : 'No questions in this set.'}</p></div>`; return; }
    if (SES.done || SES.i >= SES.ids.length) { renderEnd(); return; }
    const q = QI[SES.ids[SES.i]], n = SES.ids.length;
    const picked = SES.exam ? SES.picks[q.id] : (SES.fb ? SES.fb.p : undefined), answered = !SES.exam && !!SES.fb;
    const prior = !answered && !SES.exam && ST.ans[q.id] ? `<p class="prev">Last time you got this ${ST.ans[q.id].ok ? 'right' : 'wrong'}.</p>` : '';
    const opts = q.o.map((o, j) => {
      let c = ''; if (answered) c = j === q.a ? ' right' : (j === picked ? ' wrong' : ''); else if (SES.exam && j === picked) c = ' pick';
      return `<button class="opt${c}" data-o="${j}"${answered ? ' disabled' : ''}><b>${LET[j]}</b><span>${esc(o)}</span></button>`;
    }).join('');
    const tl = TOOLS[q.t] || {};
    const exp = answered ? `<div class="exp" aria-live="polite"><div class="v ${picked === q.a ? 'ok">Correct' : `no">Not quite. The answer is ${LET[q.a]}.`}</div><p>${esc(q.e)}</p><div class="links"><a href="#lesson-${q.t}">Lesson: ${esc(TOP[q.t].name)} →</a>${tl.d ? `<a href="#drills" data-act="drill:${tl.d[0]}">Drill this math →</a>` : ''}${tl.lab ? `<a href="#lab" data-act="lab:${tl.lab}">Graph lab →</a>` : ''}</div></div>` : '';
    const nav = SES.exam
      ? `<div class="qnav"><button class="btn" data-nav="prev"${SES.i === 0 ? ' disabled' : ''}>← Back</button><button class="btn" data-nav="finish">Finish early</button><button class="btn pri" data-nav="next">${SES.i === n - 1 ? 'Finish & grade' : 'Next →'}</button></div>`
      : `<div class="qnav"><button class="btn" data-nav="skip">${answered ? 'End set' : 'Skip'}</button><button class="btn pri" data-nav="next"${answered ? '' : ' disabled'}>${SES.i === n - 1 ? 'See results' : 'Next →'}</button></div>`;
    box.innerHTML = `<div class="qhead"><span><b>${esc(SES.label)}</b> · ${SES.i + 1} of ${n}${SES.exam ? ` · <span class="timer" id="tmr"></span>` : ''}</span><span>${esc(SRC[q.src] || q.src)} #${q.n} · ${esc(TOP[q.t].name)} <button class="flag" data-flag="${q.id}" aria-pressed="${!!ST.flags[q.id]}">${ST.flags[q.id] ? '★ Flagged' : '☆ Flag'}</button></span></div>
      <div class="prog"><i style="width:${Math.round(SES.i / n * 100)}%"></i></div>
      <div class="qcard">${prior}${qBody(q)}<div class="opts">${opts}</div>${exp}</div>${nav}`;
    if (SES.exam) runTimer(); else stopTimer();
  }
  function runTimer() {
    const upd = () => {
      const el = $('#tmr'); if (!el || !SES || !SES.exam || SES.done) { stopTimer(); return; }
      const left = 50 * 60 - Math.floor((Date.now() - SES.t0) / 1000);
      el.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : "time's up: finish when ready";
    };
    upd(); if (!tick) tick = setInterval(upd, 1000);
  }
  function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }
  function record(id, p) { const q = QI[id], old = ST.ans[id]; ST.ans[id] = { ok: p === q.a, p, ts: Date.now(), n: (old && old.n || 0) + 1 }; }
  function answer(j) {
    if (!SES || SES.done) return;
    const q = QI[SES.ids[SES.i]]; if (!q || j >= q.o.length) return;
    if (SES.exam) { SES.picks[q.id] = j; renderQ(); return; }
    if (SES.fb) return;
    SES.fb = { p: j }; record(q.id, j); save();
    renderQ(); renderWeak(); renderStats();
  }
  function next() {
    if (!SES || SES.done) return;
    if (SES.exam && SES.i === SES.ids.length - 1) { finishExam(); return; }
    if (!SES.exam && !SES.fb) return;
    SES.i++; SES.fb = null; renderQ();
    const el = $('#qarea'); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }
  function finishExam() {
    if (!SES || SES.done) return;
    let ok = 0; const u = { Macro: [0, 0], Micro: [0, 0] };
    SES.ids.forEach(id => { const p = SES.picks[id], q = QI[id], un = unitOf(q.t); u[un][1]++; if (p !== undefined) record(id, p); if (p === q.a) { ok++; u[un][0]++; } });
    ST.mocks.push({ ts: Date.now(), ok, n: SES.ids.length, mac: u.Macro, mic: u.Micro, min: Math.round((Date.now() - SES.t0) / 60000) });
    save(); SES.done = true; stopTimer(); renderPractice(); renderStats();
  }
  function renderEnd() {
    const ids = SES.ids; let ok = 0, tried = 0; const by = {};
    ids.forEach(id => {
      const q = QI[id], p = SES.exam ? SES.picks[id] : (ST.ans[id] || {}).p, good = p === q.a;
      if (p !== undefined) tried++; if (good) ok++;
      by[q.t] = by[q.t] || { n: 0, ok: 0 }; by[q.t].n++; if (good) by[q.t].ok++;
    });
    const rows = Object.entries(by).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([t, v]) => `<button class="wrow" data-set='${JSON.stringify({ kind: 'topics', topics: [t] })}'>${esc(TOP[t].name)}<span>${v.ok}/${v.n}</span>${meter(v.ok / v.n)}</button>`).join('');
    const misses = SES.exam ? ids.filter(id => SES.picks[id] !== QI[id].a).map(id => {
      const q = QI[id], p = SES.picks[id];
      return `<div class="miss">${qBody(q)}<p style="margin:8px 0 4px">${p === undefined ? 'Skipped.' : `You chose <b>${LET[p]}</b> (${esc(q.o[p])}).`} Answer: <b>${LET[q.a]}</b> (${esc(q.o[q.a])}).</p><div class="exp"><p style="margin:0 0 6px">${esc(q.e)}</p><a href="#lesson-${q.t}">Lesson: ${esc(TOP[q.t].name)} →</a></div></div>`;
    }).join('') : '';
    $('#qarea').innerHTML = `<div class="qcard res"><div class="sub" style="margin:0">${esc(SES.label)}${SES.exam ? ` · ${Math.round((Date.now() - SES.t0) / 60000)} min` : ''}</div><div class="score">${ok}/${ids.length}</div><p style="font-size:18px;margin:6px 0 0">${Math.round(ok / ids.length * 100)}% correct${tried < ids.length ? ` · ${ids.length - tried} skipped` : ''}</p>
      <div class="acts" style="justify-content:center;margin-top:16px"><button class="btn pri" data-set='{"kind":"missed"}'>Retry everything I've missed</button><button class="btn" data-set='{"kind":"smart"}'>Smart review</button><button class="btn" data-set='${JSON.stringify(SES.o)}'>Redo this set</button></div></div>
      <h3 class="h3">By topic (weakest first)</h3>${rows}${misses ? `<h3 class="h3">Review your misses</h3>${misses}` : ''}`;
  }
  function renderWeak() {
    const rows = L.map(l => ({ l, a: acc(topicIds(l.id)) })).filter(r => r.a.n > 0).sort((x, y) => x.a.p - y.a.p || y.a.n - x.a.n).slice(0, 10);
    $('#weak').innerHTML = `<div class="card"><h3>Your weak spots</h3>${rows.length ? rows.map(r => `<button class="wrow" data-set='${JSON.stringify({ kind: 'topics', topics: [r.l.id] })}'>${esc(r.l.name)}<span>${pct(r.a.p)}</span>${meter(r.a.p)}</button>`).join('') + '<p class="empty">Tap a topic to drill it.</p>' : '<p class="empty">Answer a few questions and your weakest topics show up here, worst first.</p>'}</div>`;
  }
  function renderPractice() { renderPicker(); renderQ(); renderWeak(); }

  /* ---------------- drills ---------------- */
  const DS = { sel: 'mix', p: null, id: null, done: false, ok: null, pick: null, val: '' };
  function drillOpts() {
    const grp = u => DR.D.filter(d => unitOf(d.t) === u).map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
    $('#dsel').innerHTML = `<option value="mix">Mixed: all drills</option><option value="mixMacro">Mixed: macro drills</option><option value="mixMicro">Mixed: micro drills</option><optgroup label="Macro">${grp('Macro')}</optgroup><optgroup label="Micro">${grp('Micro')}</optgroup>`;
    $('#dsel').value = DS.sel;
  }
  function newDrill() {
    let pool = DR.D;
    if (DS.sel === 'mixMacro') pool = DR.D.filter(d => unitOf(d.t) === 'Macro'); else if (DS.sel === 'mixMicro') pool = DR.D.filter(d => unitOf(d.t) === 'Micro'); else if (DR.BY[DS.sel]) pool = [DR.BY[DS.sel]];
    const d = pool[Math.floor(Math.random() * pool.length)];
    DS.id = d.id; DS.p = d.gen(); DS.done = false; DS.ok = null; DS.pick = null; DS.val = '';
  }
  function renderDrills() {
    drillOpts(); if (!DS.p) newDrill();
    const d = DR.BY[DS.id], p = DS.p;
    let body = `<div class="card dcard"><div class="qhead"><span><b>${esc(d.name)}</b></span><a href="#lesson-${d.t}">Lesson: ${esc(TOP[d.t].name)}</a></div><p class="dq">${p.q}</p>`;
    if (p.type === 'num') {
      body += `<form class="ans" id="dform" autocomplete="off"><label for="dinp" class="sr">Your answer</label><div class="inp">${p.unit === '$' ? '<span>$</span>' : ''}<input id="dinp" inputmode="decimal" value="${esc(DS.val)}" ${DS.done ? 'disabled' : ''} placeholder="answer">${p.unit === '%' ? '<span>%</span>' : ''}</div>${DS.done ? '' : '<button class="btn pri" type="submit">Check</button>'}</form><p class="hint">${esc(p.hint || '')} Use − for negatives.</p>`;
    } else {
      body += `<div class="opts">${p.opts.map((o, j) => `<button class="opt${DS.done ? (j === p.a ? ' right' : j === DS.pick ? ' wrong' : '') : ''}" data-dr="pick:${j}"${DS.done ? ' disabled' : ''}><b>${LET[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>`;
    }
    if (DS.done) body += `<div class="exp" aria-live="polite"><div class="v ${DS.ok ? 'ok">Correct' : `no">Not quite. The answer is ${p.type === 'num' ? esc(DR.show(p)) : LET[p.a] + ' (' + esc(p.opts[p.a]) + ')'}.`}</div><ol class="steps">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol></div><div class="qnav"><span></span><button class="btn pri" data-dr="next">Next problem →</button></div>`;
    else body += `<div class="qnav"><button class="btn" data-dr="show">Show me how</button><button class="btn" data-dr="skip">New problem</button></div>`;
    $('#drillMain').innerHTML = body + '</div>';
    const s = ST.drills, tot = Object.values(s).reduce((a, x) => [a[0] + x.n, a[1] + x.ok], [0, 0]);
    const rows = DR.D.filter(x => s[x.id]).map(x => `<div class="wrow" style="cursor:default">${esc(x.name)}<span>${s[x.id].ok}/${s[x.id].n}</span>${meter(s[x.id].ok / s[x.id].n)}</div>`).join('');
    $('#dstats').innerHTML = `<div class="streak"><div>Streak<br><b>${ST.streak}</b></div><div>Best<br><b>${ST.best}</b></div><div>Solved<br><b>${tot[1]}/${tot[0]}</b></div></div>${rows || '<p class="empty">Your accuracy per drill shows up here.</p>'}`;
    if (!DS.done && p.type === 'num' && location.hash === '#drills') { const i = $('#dinp'); if (i && matchMedia('(pointer:fine)').matches) i.focus(); }
  }
  function gradeDrill(ok, extra) {
    const s = ST.drills[DS.id] = ST.drills[DS.id] || { n: 0, ok: 0 };
    s.n++; if (ok) { s.ok++; ST.streak++; ST.best = Math.max(ST.best, ST.streak); } else ST.streak = 0;
    DS.done = true; DS.ok = ok; Object.assign(DS, extra || {}); save(); renderDrills();
  }

  /* ---------------- graph lab ---------------- */
  const LB = Object.assign({ mode: 'none', v: 0, w: 8 }, LAB.DEF);
  function setLabMode(m) { LB.mode = m; if (LAB.PAR[m]) LB.v = LAB.PAR[m][4]; if (m === 'tariff') LB.w = 8; }
  function renderLab() {
    $('#labModes').innerHTML = LAB.MODES.map(([k, n]) => `<button class="chip" data-lab="mode:${k}" aria-pressed="${LB.mode === k}">${n}</button>`).join('');
    const P = LAB.PAR[LB.mode];
    let ctl = '';
    if (LB.mode === 'tariff') ctl += `<div class="ctl"><label for="lw">World price ($)</label><output id="ow">$${(+LB.w).toFixed(2)}</output><input type="range" id="lw" min="0" max="12" step="0.25" value="${LB.w}"><small>Must be below the domestic price for imports</small></div>`;
    if (P) ctl += `<div class="ctl"><label for="lv">${P[0]}</label><output id="ov">${P[0].includes('$') ? '$' + (+LB.v).toFixed(2) : LB.v}</output><input type="range" id="lv" min="${P[1]}" max="${P[2]}" step="${P[3]}" value="${LB.v}"></div>`;
    else ctl += `<p class="cap" style="margin-top:0">No intervention. Use the market sliders below to shift demand and supply; the gray dashed lines show the original market.</p>`;
    $('#labCtl').innerHTML = ctl;
    [['la', 'a'], ['lc', 'c'], ['lb', 'b'], ['ld', 'd']].forEach(([id, k]) => { $('#' + id).value = LB[k]; });
    drawLab();
  }
  function drawLab() {
    const r = LAB.compute(LB);
    $('#labFig').innerHTML = r.svg;
    $('#labSay').innerHTML = r.say;
    $('#labTab').innerHTML = r.rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('');
    $('#oa').textContent = LB.a; $('#oc').textContent = LB.c; $('#ob').textContent = LB.b; $('#od').textContent = LB.d;
    const les = LAB.LESSON[LB.mode];
    $('#labLinks').innerHTML = `<a class="btn sm" href="#lesson-${les}">Lesson: ${esc(TOP[les].name)}</a><button class="btn sm" data-act="topics:${les}">Practice questions</button>`;
  }

  /* ---------------- formulas & flashcards ---------------- */
  function renderFormulas() { $('#formList').innerHTML = CT.FORM.map(g => `<div class="box fx"><h3>${esc(g[0])}</h3><ul>${g[1].map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`).join(''); }
  const FC = { set: 'All', order: null, i: 0, back: false };
  const cardList = () => CT.CARDS.filter(c => FC.set === 'All' || unitOf(c[2]) === FC.set);
  const boxOf = term => ST.cards[term];
  function fcBuild() { FC.order = shuffle(cardList().map(c => c[0])).sort((x, y) => (boxOf(x) ?? 0.5) - (boxOf(y) ?? 0.5)); FC.i = 0; FC.back = false; }
  function renderFC() {
    if (!FC.order) fcBuild();
    const all = cardList(), byT = {}; all.forEach(c => { byT[c[0]] = c; });
    const nNew = all.filter(c => boxOf(c[0]) === undefined).length, nM = all.filter(c => boxOf(c[0]) >= 3).length;
    $('#fcsets').innerHTML = ['All', 'Macro', 'Micro'].map(s => `<button class="chip" data-fc="set:${s}" aria-pressed="${FC.set === s}">${s}</button>`).join('') + '<button class="chip" data-fc="shuffle">Reshuffle</button><button class="chip" data-fc="resetdeck">Reset deck</button>';
    $('#fcboxes').innerHTML = `<div><b>${nNew}</b><span>new</span></div><div><b>${all.length - nNew - nM}</b><span>learning</span></div><div><b>${nM}</b><span>mastered</span></div>`;
    const c = byT[FC.order[FC.i]]; if (!c) { fcBuild(); return renderFC(); }
    const bx = boxOf(c[0]);
    $('#fc').innerHTML = `<button class="flip${FC.back ? ' back' : ''}" data-fc="flip" aria-label="Flip card">${FC.back ? `<span class="d">${esc(c[1])}</span>` : `<span class="t">${esc(c[0])}</span>`}<small>${FC.back ? esc(TOP[c[2]].name) : bx === undefined ? 'new card · tap to flip' : bx >= 3 ? 'mastered · tap to flip' : 'learning · tap to flip'}</small></button>
      <div class="fcnav"><button class="btn sm" data-fc="prev" aria-label="Previous card">←</button><span class="sub" style="margin:0">${FC.i + 1} / ${FC.order.length}</span><div class="grade"><button class="btn" data-fc="again">Again</button><button class="btn pri" data-fc="got">Got it</button></div><button class="btn sm" data-fc="next" aria-label="Next card">→</button></div>`;
  }
  function fcDo(a) {
    const n = FC.order ? FC.order.length : 0, term = FC.order && FC.order[FC.i];
    if (a === 'flip') FC.back = !FC.back;
    else if (a === 'next') { FC.i = (FC.i + 1) % n; FC.back = false; }
    else if (a === 'prev') { FC.i = (FC.i - 1 + n) % n; FC.back = false; }
    else if (a === 'again' || a === 'got') {
      ST.cards[term] = a === 'got' ? Math.min(3, (ST.cards[term] ?? -1) + 1 + (ST.cards[term] === undefined ? 1 : 0)) : 0; save();
      if (FC.i + 1 >= n) { fcBuild(); toast('Deck finished. Reshuffled with "Again" cards first.'); } else { FC.i++; FC.back = false; }
    }
    else if (a === 'shuffle') fcBuild();
    else if (a === 'resetdeck') { cardList().forEach(c => { delete ST.cards[c[0]]; }); save(); fcBuild(); toast('Deck reset'); }
    else if (a.startsWith('set:')) { FC.set = a.slice(4); fcBuild(); }
    renderFC();
  }

  /* ---------------- progress ---------------- */
  let resetArm = false;
  function renderProgress() {
    const a = acc(Object.keys(ST.ans)), got = Object.values(ST.conf).filter(v => v === 2).length, best = ST.mocks.length ? Math.max(...ST.mocks.map(m => m.ok / m.n)) : null;
    const status = r => r.n === 0 ? '<span class="st st0">Not started</span>' : r.p < 0.6 ? '<span class="st st1">Needs work</span>' : r.p >= 0.8 && r.n >= 4 ? '<span class="st st3">Strong</span>' : '<span class="st st2">Getting there</span>';
    const trows = ['Macro', 'Micro'].map(u => `<tr><th colspan="4" style="padding-top:14px">${u}</th></tr>` + L.filter(l => l.u === u).map(l => { const ids = topicIds(l.id), r = acc(ids); return `<tr data-set='${JSON.stringify({ kind: 'topics', topics: [l.id] })}' style="cursor:pointer"><td>${esc(l.name)}</td><td class="num hide-s">${r.n}/${ids.length}</td><td>${meter(r.p)}</td><td class="num">${pct(r.p)} ${status(r)}</td></tr>`; }).join('')).join('');
    const srows = Object.keys(SRC).filter(s => Q.some(q => q.src === s)).map(s => { const ids = Q.filter(q => q.src === s).map(q => q.id), r = acc(ids); return `<tr data-set='${JSON.stringify({ kind: 'src', src: s })}' style="cursor:pointer"><td>${esc(SRC[s])}</td><td class="num">${r.n}/${ids.length}</td><td>${meter(r.p)}</td><td class="num">${pct(r.p)}</td></tr>`; }).join('');
    const mrows = ST.mocks.slice().reverse().map(m => `<tr><td>${esc(new Date(m.ts).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' }))}</td><td class="num">${m.ok}/${m.n}</td><td>${meter(m.ok / m.n)}</td><td class="num">${pct(m.ok / m.n)}<span class="empty hide-s"> · macro ${m.mac[0]}/${m.mac[1]}, micro ${m.mic[0]}/${m.mic[1]}</span></td></tr>`).join('');
    const dt = Object.values(ST.drills).reduce((s, x) => [s[0] + x.n, s[1] + x.ok], [0, 0]);
    const cv = Object.values(ST.cards), code = (() => { try { return btoa(unescape(encodeURIComponent(JSON.stringify(ST)))); } catch (e) { return ''; } })();
    $('#progMain').innerHTML = `<div class="tiles"><div><b>${a.n}/${Q.length}</b><span>questions done</span></div><div><b>${pct(a.p)}</b><span>correct</span></div><div><b>${missedIds().length}</b><span>to retry</span></div><div><b>${got}/${CT.TOPICS.length}</b><span>exam topics "got it"</span></div><div><b>${best == null ? '–' : pct(best)}</b><span>best mock final</span></div><div><b>${dt[1]}/${dt[0]}</b><span>drills solved</span></div></div>
      <div class="two"><div>
        <h3 class="h3" style="margin-top:0">Topic mastery</h3><div class="scroll"><table class="mt"><thead><tr><th>Topic</th><th class="hide-s">Done</th><th>Accuracy</th><th style="text-align:right">Status</th></tr></thead><tbody>${trows}</tbody></table></div>
        <h3 class="h3">By exam</h3><div class="scroll"><table class="mt"><tbody>${srows}</tbody></table></div>
        <h3 class="h3">Mock finals</h3>${mrows ? `<div class="scroll"><table class="mt"><tbody>${mrows}</tbody></table></div>` : '<p class="empty">No mock finals yet. <a href="#practice" data-act="mock">Take one</a> (50 questions, 50 minutes).</p>'}
      </div><aside>
        <div class="card"><h3>Flashcards</h3><p class="cap" style="margin:0">${cv.filter(v => v >= 3).length} mastered · ${cv.filter(v => v < 3).length} learning · ${CT.CARDS.length - cv.length} new</p></div>
        <div class="card"><h3>Back up or move your progress</h3><p class="cap" style="margin:0 0 8px">Progress lives in this browser only. Copy this code, then paste it on your other device.</p><label class="sr" for="expCode">Your progress code</label><textarea class="code" id="expCode" readonly>${esc(code)}</textarea><div class="acts"><button class="btn sm" data-copy="1">Copy code</button></div>
          <label for="impCode" style="display:block;font-weight:700;font-size:14px;margin-top:14px">Paste a code to load it</label><textarea class="code" id="impCode" placeholder="Paste your progress code here"></textarea><div class="acts"><button class="btn sm" data-import="1">Load progress</button></div></div>
        <div class="card"><h3>Start over</h3><p class="cap" style="margin:0 0 8px">Clears answers, flags, mocks, drills, flashcards and topic ratings.</p><button class="btn sm" data-reset="1">${resetArm ? 'Tap again to erase everything' : 'Reset all progress'}</button></div>
      </aside></div>`;
  }

  /* ---------------- routing ---------------- */
  const VIEWS = ['home', 'learn', 'lesson', 'practice', 'drills', 'lab', 'formulas', 'cards', 'progress'];
  function route() {
    const h = location.hash.slice(1) || 'home';
    let v = h.startsWith('lesson-') ? 'lesson' : h === 'plan' ? 'home' : h;
    if (!VIEWS.includes(v)) v = 'home';
    document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
    document.querySelectorAll('nav.tabs a').forEach(a => { const t = a.getAttribute('href').slice(1); if (t === v || (v === 'lesson' && t === 'learn')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (v !== 'practice') stopTimer();
    ({ home: renderHome, learn: renderLearn, lesson: () => renderLesson(h.slice(7)), practice: renderPractice, drills: renderDrills, lab: renderLab, formulas: renderFormulas, cards: renderFC, progress: renderProgress })[v]();
    renderStats();
  }
  function act(a) {
    if (a.startsWith('src:')) startSet({ kind: 'src', src: a.slice(4) });
    else if (a.startsWith('topics:')) startSet({ kind: 'topics', topics: a.slice(7).split(',') });
    else if (['mock', 'missed', 'smart', 'flagged', 'all'].includes(a)) startSet({ kind: a });
    else if (a.startsWith('learn:')) { if (location.hash !== '#learn') location.hash = '#learn'; setTimeout(() => { const el = document.getElementById('u-' + a.slice(6)); if (el) el.scrollIntoView(); }, 60); }
    else if (a.startsWith('lesson:')) location.hash = '#lesson-' + a.slice(7);
    else if (a.startsWith('view:')) location.hash = '#' + a.slice(5);
    else if (a.startsWith('drill:')) { DS.sel = a.slice(6); DS.p = null; if (location.hash !== '#drills') location.hash = '#drills'; else renderDrills(); }
    else if (a.startsWith('lab:')) { setLabMode(a.slice(4)); if (location.hash !== '#lab') location.hash = '#lab'; else renderLab(); }
    else if (a === 'print') { const v = $('#v-formulas'); v.classList.add('print'); try { window.print(); } catch (e) { toast('Printing is blocked here. Open the site in its own tab to print.'); } setTimeout(() => v.classList.remove('print'), 500); }
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-plan],[data-o],[data-set],[data-nav],[data-fc],[data-topic],[data-flag],[data-conf],[data-qo],[data-lab],[data-dr],[data-jump],[data-copy],[data-import],[data-reset]');
    if (!t) { const im = e.target.closest('.qimg'); if (im) im.parentElement.classList.toggle('zoom'); return; }
    const ds = t.dataset;
    if (ds.act) { e.preventDefault(); act(ds.act); }
    else if (ds.plan) { ST.plan[ds.plan] = !ST.plan[ds.plan]; save(); renderHome(); }
    else if (ds.o !== undefined) answer(+ds.o);
    else if (ds.set) { if (SES && SES.exam && !SES.done && Object.keys(SES.picks).length && !t.closest('.res')) finishExam(); startSet(JSON.parse(ds.set)); }
    else if (ds.topic) startSet({ kind: 'topics', topics: [$('#tsel').value] });
    else if (ds.nav) {
      if (ds.nav === 'next') next();
      else if (ds.nav === 'prev') { SES.i = Math.max(0, SES.i - 1); renderQ(); }
      else if (ds.nav === 'finish') finishExam();
      else if (ds.nav === 'skip') { if (SES.fb) { SES.i = SES.ids.length; SES.fb = null; renderQ(); } else { SES.i++; renderQ(); } }
    }
    else if (ds.flag) { const id = ds.flag; if (ST.flags[id]) delete ST.flags[id]; else ST.flags[id] = true; save(); renderQ(); renderPicker(); toast(ST.flags[id] ? 'Flagged for review' : 'Flag removed'); }
    else if (ds.conf) { const [i, j] = ds.conf.split(':').map(Number); if (ST.conf[i] === j) delete ST.conf[i]; else ST.conf[i] = j; save(); renderTopics(); }
    else if (ds.qo) { const [id, j] = ds.qo.split(':'); if (LQ && LQ.fb[id] === undefined) { LQ.fb[id] = +j; record(id, +j); save(); renderQuick(); renderStats(); } }
    else if (ds.lab) { if (ds.lab === 'reset') Object.assign(LB, LAB.DEF); else setLabMode(ds.lab.slice(5)); renderLab(); }
    else if (ds.dr) {
      if (ds.dr === 'next' || ds.dr === 'skip') { newDrill(); renderDrills(); }
      else if (ds.dr === 'show') gradeDrill(false, { pick: null });
      else if (ds.dr.startsWith('pick:')) { const j = +ds.dr.slice(5); gradeDrill(j === DS.p.a, { pick: j }); }
    }
    else if (ds.jump) { e.preventDefault(); const el = document.getElementById(ds.jump); if (el) el.scrollIntoView({ block: 'start' }); }
    else if (ds.copy) { const ta = $('#expCode'); const done = () => toast('Progress code copied'); try { navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); toast('Select-all done: copy it manually'); }); } catch (err) { ta.select(); toast('Select-all done: copy it manually'); } }
    else if (ds.import) { try { const v = JSON.parse(decodeURIComponent(escape(atob($('#impCode').value.trim())))); if (!v || typeof v !== 'object' || !v.ans) throw new Error('bad'); localStorage.setItem(KEY, JSON.stringify(v)); location.reload(); } catch (err) { toast("That code didn't work. Copy the whole thing and try again."); } }
    else if (ds.reset) { if (!resetArm) { resetArm = true; renderProgress(); setTimeout(() => { resetArm = false; }, 5000); } else { try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } location.hash = '#home'; location.reload(); } }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'dform') return;
    e.preventDefault();
    if (DS.done) return;
    const v = $('#dinp').value; DS.val = v; const r = DR.check(DS.p, v);
    if (r === null) { toast('Type a number first'); return; }
    gradeDrill(r);
  });
  document.addEventListener('input', e => {
    const id = e.target.id, map = { la: 'a', lc: 'c', lb: 'b', ld: 'd', lv: 'v', lw: 'w' };
    if (map[id]) {
      LB[map[id]] = +e.target.value;
      if (id === 'lv') { const P = LAB.PAR[LB.mode]; $('#ov').textContent = P[0].includes('$') ? '$' + LB.v.toFixed(2) : LB.v; }
      if (id === 'lw') $('#ow').textContent = '$' + LB.w.toFixed(2);
      drawLab();
    }
  });
  document.addEventListener('change', e => { if (e.target.id === 'dsel') { DS.sel = e.target.value; newDrill(); renderDrills(); } });
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const v = location.hash.slice(1) || 'home';
    if (e.target.closest('input,select,textarea')) { if (v === 'drills' && e.key === 'Enter' && DS.done) { newDrill(); renderDrills(); e.preventDefault(); } return; }
    if (v === 'practice' && SES && !SES.done && SES.ids.length) {
      const q = QI[SES.ids[SES.i]], k = e.key.toLowerCase();
      let idx = k.length === 1 ? '123456'.indexOf(k) : -1;
      if (idx < 0 && k.length === 1 && 'abcde'.includes(k)) idx = 'abcde'.indexOf(k);
      if (k === 'f' && q && q.o.length === 6) idx = 5;
      if (q && idx >= 0 && idx < q.o.length) { answer(idx); e.preventDefault(); }
      else if (k === 'f' && !SES.exam) { const b = $('[data-flag]'); if (b) b.click(); }
      else if (e.key === 'Enter' || e.key === 'ArrowRight') { next(); e.preventDefault(); }
    } else if (v === 'cards') {
      if (e.key === 'ArrowRight') fcDo('next'); else if (e.key === 'ArrowLeft') fcDo('prev'); else if (e.key === ' ') { fcDo('flip'); e.preventDefault(); } else if (e.key === '1') fcDo('again'); else if (e.key === '2') fcDo('got');
    } else if (v === 'drills' && DS.done && (e.key === 'Enter' || e.key === 'ArrowRight')) { newDrill(); renderDrills(); }
  });
  window.addEventListener('hashchange', route);
  countdown(); setInterval(countdown, 30000);
  setInterval(() => { if ((location.hash.slice(1) || 'home') === 'home') renderHome(); }, 60000);
  route();
}
