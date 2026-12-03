(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ece109:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ece109:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const hex = (v, d = 4) => "x" + ((v >>> 0) & (Math.pow(16, d) - 1)).toString(16).toUpperCase().padStart(d, "0");
  const sext = (v, bits) => { v &= (1 << bits) - 1; return (v >> (bits - 1)) ? v - (1 << bits) : v; };
  const CH_NAME = { 2: "Ch 2 Data", 3: "Ch 3 Logic", 4: "Ch 4 von Neumann", 5: "Ch 5 ISA", 6: "Ch 6 Programming", 7: "Ch 7 Assembly", 8: "Ch 8 I/O", 9: "Ch 9 TRAP/Subroutines", 10: "Ch 10 Stack/Interrupts",
    P1: "Program 1 (Ch 5–7: loop/data)", P2: "Program 2 (Ch 9–10: stack/subroutines)", P3: "Program 3 (Ch 8: I/O)" };
  const CH_LINK = { 2: "ch2", 3: "ch3", 4: "ch4", 5: "ch5", 6: "ch6", 7: "ch7", 8: "ch8", 9: "ch9", 10: "ch10", P1: "ch7", P2: "ch10", P3: "ch8" };

  // ---------------- Router ----------------
  function route() {
    const id = (location.hash || "#plan").slice(1);
    let target = document.getElementById(id);
    let page = target && (target.classList.contains("page") ? target : target.closest("section.page"));
    if (!page) { page = $("#plan"); target = page; }
    $$("section.page").forEach(s => s.classList.toggle("active", s === page));
    $$(".tabs a").forEach(a => a.classList.toggle("active", a.dataset.page === page.id));
    if (target !== page) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    else setTimeout(() => window.scrollTo(0, 0), 0);
    const tab = $(`.tabs a[data-page="${page.id}"]`), bar = $(".tabs-inner");
    if (tab && bar) bar.scrollLeft = tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2;
  }
  window.addEventListener("hashchange", route);

  // ---------------- Countdown + Plan ----------------
  const fmtTime = d => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const fmtRange = (a, b) => { const A = fmtTime(a), B = fmtTime(b); return A.slice(-2) === B.slice(-2) ? `${A.slice(0, -3)} – ${B}` : `${A} – ${B}`; };
  function countdown() {
    const ms = new Date(window.EXAM_START) - new Date();
    const el = $("#countdown");
    if (ms <= 0) { el.innerHTML = "Exam time. You've got this."; return; }
    const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4);
    el.innerHTML = `Exam in <b>${h}h ${String(m).padStart(2, "0")}m</b> · Thu 3:30 PM`;
  }
  function renderPlan() {
    const now = new Date();
    let html = "";
    for (const item of window.PLAN) {
      if (item.day) { html += `<div class="tl-day">${item.day}</div>`; continue; }
      const [s, e, title, kind, bullets] = item;
      const sd = new Date(s), ed = new Date(e);
      const state = now >= ed ? "past" : (now >= sd ? "now" : "");
      html += `<div class="tl-item ${state} ${kind}"><div class="tl-time">${kind === "exam" ? fmtTime(sd) : fmtRange(sd, ed)}</div>
        <div><div class="tl-title">${title}</div><ul>${bullets.map(b => `<li>${b}</li>`).join("")}</ul></div></div>`;
    }
    $("#timeline").innerHTML = html;
  }

  // ---------------- Practice Final B ----------------
  const PB = window.PRACTICE_B;
  let pbAnswers = store.get("pfb-answers", {});
  let pbGraded = false;
  function renderPB() {
    const root = $("#pfb-root");
    let html = "", lastProg = null;
    PB.questions.forEach((q, i) => {
      const n = i + 1;
      if (n === 1) html += `<h3>Part A: Questions 1–38</h3>`;
      if (n === 39) html += `<h3>Part B: Program reading (Questions 39–50)</h3><p class="lede">Each program assembles without errors. Write the address next to each line first.</p>`;
      if (typeof q.ch === "string" && q.ch !== lastProg) {
        const p = PB.programs[q.ch];
        html += `<div class="program"><b>${p.title}</b><pre><code>${esc(p.code)}</code></pre></div>`;
        lastProg = q.ch;
      }
      const pill = typeof q.ch === "number" ? `<span class="pill">Ch ${q.ch}</span>` : "";
      html += `<div class="q" id="pfb-q${n}" data-i="${i}"><div class="q-head"><span class="q-num">${n}.</span><div class="q-text">${q.q} ${pill}</div></div>
        ${q.code ? `<pre style="margin-left:28px"><code>${esc(q.code)}</code></pre>` : ""}
        <div class="opts">${q.o.map((o, j) => `<label class="opt" data-j="${j}"><input type="radio" name="pfb${n}" value="${j}" ${pbAnswers[n] === j ? "checked" : ""}><span><span class="letter">(${"ABCD"[j]})</span> ${o}</span></label>`).join("")}</div>
        <div class="why"></div></div>`;
    });
    root.innerHTML = html;
    root.addEventListener("change", ev => {
      const inp = ev.target;
      if (!inp.name || !inp.name.startsWith("pfb")) return;
      const n = +inp.name.slice(3);
      pbAnswers[n] = +inp.value; store.set("pfb-answers", pbAnswers);
      updateProgress();
      if ($("#pfb-study").checked || pbGraded) gradeOne(n);
    });
    updateProgress();
  }
  function updateProgress() { $("#pfb-progress").textContent = `${Object.keys(pbAnswers).length}/50 answered`; }
  function gradeOne(n) {
    const q = PB.questions[n - 1], el = $("#pfb-q" + n), ans = pbAnswers[n];
    el.classList.add("graded");
    el.classList.remove("is-right", "is-wrong", "is-blank");
    el.classList.add(ans === undefined ? "is-blank" : (ans === q.a ? "is-right" : "is-wrong"));
    $$(".opt", el).forEach(o => { const j = +o.dataset.j; o.classList.toggle("correct", j === q.a); o.classList.toggle("wrong", j === ans && j !== q.a); });
    $(".why", el).innerHTML = `<b>Answer: ${"ABCD"[q.a]}.</b> ${q.why}`;
    return ans === q.a;
  }
  function gradeAll() {
    pbGraded = true; stopTimer();
    const by = {};
    let right = 0;
    PB.questions.forEach((q, i) => {
      const ok = gradeOne(i + 1);
      const k = q.ch; by[k] = by[k] || { r: 0, t: 0, miss: [] };
      by[k].t++; if (ok) { by[k].r++; right++; } else by[k].miss.push(i + 1);
    });
    $("#pfb-summary").innerHTML = summaryCard(right, by, "pfb-q");
    $("#pfb-summary").scrollIntoView({ behavior: "smooth" });
  }
  function summaryCard(right, by, qPrefix) {
    const order = [2, 3, 4, 5, 6, 7, 8, 9, 10, "P1", "P2", "P3"];
    const rows = order.filter(k => by[k]).map(k => {
      const b = by[k], pct = b.r / b.t, cls = pct < 0.6 ? "low" : (pct < 0.85 ? "mid" : "");
      const misses = b.miss.length ? b.miss.map(n => qPrefix ? `<a href="#${qPrefix}${n}" onclick="document.getElementById('${qPrefix}${n}').scrollIntoView({behavior:'smooth'});return false;">${n}</a>` : n).join(", ") : "—";
      return `<tr><td><a href="#${CH_LINK[k]}">${CH_NAME[k]}</a></td><td class="mono">${b.r}/${b.t}</td><td style="width:30%"><div class="bar ${cls}"><i style="width:${Math.round(pct * 100)}%"></i></div></td><td>${misses}</td></tr>`;
    }).join("");
    const weakest = order.filter(k => by[k] && by[k].miss.length).sort((a, b) => (by[b].miss.length * 2) - (by[a].miss.length * 2)).slice(0, 3);
    return `<div class="card"><div class="row"><div class="score-big">${right * 2}/100</div><div>${right}/50 correct</div></div>
      ${weakest.length ? `<p><b>Study first:</b> ${weakest.map(k => `<a href="#${CH_LINK[k]}">${CH_NAME[k]}</a>`).join(" → ")}</p>` : "<p><b>Perfect.</b> Go to sleep, or do a few drills to stay warm.</p>"}
      <div class="table-wrap"><table><tr><th>Section</th><th>Score</th><th></th><th>Missed</th></tr>${rows}</table></div></div>`;
  }
  // Timer
  let tLeft = store.get("pfb-time", 75 * 60), tId = null;
  const showT = () => { $("#pfb-timer").textContent = `${Math.floor(tLeft / 60)}:${String(tLeft % 60).padStart(2, "0")}`; };
  function stopTimer() { if (tId) { clearInterval(tId); tId = null; $("#pfb-timer-btn").textContent = "Resume timer"; } }
  function startTimer() {
    if (tId) return stopTimer();
    $("#pfb-timer-btn").textContent = "Pause timer";
    tId = setInterval(() => { tLeft = Math.max(0, tLeft - 1); store.set("pfb-time", tLeft); showT(); if (!tLeft) { stopTimer(); alertTime(); } }, 1000);
  }
  function alertTime() { $("#pfb-timer").textContent = "Time's up: submit"; }

  // ---------------- Class practice checker ----------------
  const CP_KEY = ["B","A","B","B","D","C","D","A","A","A","C","B","B","B","D","B","A","D","C","A","D","B","A","C","C","C","D","C","B","B","B","D","B","A","A","A","B","D","A","D","C","D","A","A","D","C","D","C","C","C"];
  const CP_TOPIC = ["8-bit 2's comp value","16-bit add / overflow","sign extension","bit mask","IEEE 754 decode","6-bit add / overflow","ASCII case convert","CMOS gate ID","Boolean simplify","MUX for any function","SOP from minterms","full adder","memory size","FSM state bits","instruction-cycle phase","memory accesses (LDI)","FETCH result","control unit","encode ADD imm","decode STI","CC after overflow","LDR addressing","PCoffset9 reach","subtraction","copy a register","loop count","infinite loop","absolute value","two-pass assembler","offset out of range","symbol table","pseudo-ops","interrupt condition","TRAP vector","saving R7","JSR reach","callee-save","interrupt pushes","program trace","symbol table","encode BR","modified branch","stack trace","R7 during JSR","stack addresses","modified stack program","keyboard buffer","ready bit","buffer overrun","echo with OUT"];
  const cpCh = n => n <= 7 ? 2 : n <= 14 ? 3 : n <= 18 ? 4 : n <= 25 ? 5 : n <= 28 ? 6 : n <= 32 ? 7 : n <= 33 ? 8 : n <= 37 ? 9 : n <= 38 ? 10 : n <= 42 ? "P1" : n <= 46 ? "P2" : "P3";
  let cpAns = store.get("cp-answers", {});
  function renderCP() {
    let html = "";
    for (let n = 1; n <= 50; n++) {
      html += `<div class="check-row" id="cp${n}"><span class="n">${n}</span>${"ABCD".split("").map(L => `<button data-n="${n}" data-l="${L}" class="${cpAns[n] === L ? "sel" : ""}">${L}</button>`).join("")}<span class="key"></span></div>`;
    }
    $("#cp-grid").innerHTML = html;
    $("#cp-grid").addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return;
      const n = +b.dataset.n; cpAns[n] = cpAns[n] === b.dataset.l ? undefined : b.dataset.l;
      if (cpAns[n] === undefined) delete cpAns[n];
      store.set("cp-answers", cpAns);
      $$(`#cp${n} button`).forEach(x => x.classList.toggle("sel", cpAns[n] === x.dataset.l));
      cpCount();
    });
    cpCount();
  }
  const cpCount = () => { $("#cp-count").textContent = `${Object.keys(cpAns).length}/50 entered`; };
  function gradeCP() {
    const by = {}; let right = 0;
    for (let n = 1; n <= 50; n++) {
      const k = cpCh(n); by[k] = by[k] || { r: 0, t: 0, miss: [] }; by[k].t++;
      const row = $("#cp" + n), ok = cpAns[n] === CP_KEY[n - 1];
      row.classList.toggle("right", ok); row.classList.toggle("wrong", !ok);
      $(".key", row).textContent = ok ? "" : `→ ${CP_KEY[n - 1]}`;
      row.title = CP_TOPIC[n - 1];
      if (ok) { by[k].r++; right++; } else by[k].miss.push(`${n} <span class="score">(${CP_TOPIC[n - 1]})</span>`);
    }
    $("#cp-summary").innerHTML = summaryCard(right, by, null);
  }

  // ---------------- Quick facts ----------------
  const FACTS = [
    ["Range of an n-bit 2's complement integer", "−2<sup>n−1</sup> … 2<sup>n−1</sup>−1 (8-bit −128..127; 16-bit −32768..32767)", 2],
    ["Fast way to read xB4 as a signed 8-bit number", "Unsigned − 256 = 180 − 256 = −76", 2],
    ["How to negate in 2's complement", "Flip every bit, then add 1", 2],
    ["When does 2's complement addition overflow?", "Same-sign operands give a result of the opposite sign. Opposite signs never overflow. A carry-out is NOT overflow.", 2],
    ["Sign-extend 5-bit 10110 to 16 bits", "xFFF6 (copy the MSB upward)", 2],
    ["Masks: clear, set, toggle bits", "AND with 0 clears · OR with 1 sets · XOR with 1 toggles", 2],
    ["IEEE 754 single-precision layout", "1 sign | 8 exponent (bias 127) | 23 fraction. Value = (−1)^S × 1.F × 2^(E−127)", 2],
    ["x3F800000 as a float", "1.0 (E = 127 → 2⁰)", 2],
    ["ASCII codes: '0', 'A', 'a', space, linefeed", "x30, x41, x61, x20, x0A", 2],
    ["Lowercase → uppercase; digit character → value", "Subtract x20; subtract x30", 2],
    ["When does an N-type transistor conduct? A P-type?", "N: gate = 1 (pull-down to ground). P: gate = 0 (pull-up from Vdd)", 3],
    ["N in series + P in parallel = ? N in parallel + P in series = ?", "NAND; NOR", 3],
    ["DeMorgan's laws", "(AB)' = A' + B'  ·  (A + B)' = A'B'", 3],
    ["Decoder with n inputs", "2<sup>n</sup> outputs, exactly one is 1", 3],
    ["MUX with n select lines", "2<sup>n</sup> data inputs; a 2<sup>n</sup>:1 MUX can implement any n-variable function", 3],
    ["Full adder S and Cout", "S = A ⊕ B ⊕ Cin; Cout = 1 when at least two inputs are 1", 3],
    ["Gated D latch when WE = 0", "Holds its stored value (WE = 1: Q follows D)", 3],
    ["Memory size formula", "2<sup>address bits</sup> × addressability", 3],
    ["State bits for an FSM with k states", "⌈log₂ k⌉ (9 states → 4 bits)", 3],
    ["Rows in a next-state table", "2<sup>(state bits + input bits)</sup>", 3],
    ["Five parts of the von Neumann model", "Memory, Processing Unit, Input, Output, Control Unit", 4],
    ["The six instruction-cycle phases", "Fetch, Decode, Evaluate Address, Fetch Operands, Execute, Store Result", 4],
    ["FETCH micro-steps", "MAR ← PC, PC ← PC+1; MDR ← M[MAR]; IR ← MDR", 4],
    ["Memory accesses: LEA? LDR? LDI?", "1 · 2 · 3 (counting the fetch)", 4],
    ["Which unit sequences the instruction phases?", "Control unit (a finite state machine)", 4],
    ["imm5 / offset6 / PCoffset9 / PCoffset11 ranges", "−16..15 · −32..31 · −256..255 · −1024..1023", 5],
    ["PC-relative target formula", "target = (instruction address + 1) + SEXT(offset)", 5],
    ["Which instructions set N/Z/P?", "ADD, AND, NOT, LD, LDI, LDR (LEA only in the 2nd edition / PennSim)", 5],
    ["LEA vs LD vs LDI", "LEA: the address · LD: M[address] · LDI: M[M[address]]", 5],
    ["Copy R2 into R1; clear R1", "ADD R1, R2, #0 · AND R1, R1, #0", 5],
    ["R1 = R2 − R3 (R2, R3 unchanged)", "NOT R1,R3 · ADD R1,R1,#1 · ADD R1,R1,R2 (3 instructions)", 5],
    ["RET is really…", "JMP R7 = xC1C0", 5],
    ["Opcode for each first hex digit", "0 BR 1 ADD 2 LD 3 ST 4 JSR 5 AND 6 LDR 7 STR 8 RTI 9 NOT A LDI B STI C JMP D — E LEA F TRAP", 5],
    ["Three structured-programming constructs", "Sequential, conditional, iterative", 6],
    ["What do CCs reflect at a BR?", "The last instruction that set them (stores and branches don't change them)", 6],
    ["Breakpoint vs single-step", "Stop when the PC reaches an address · run exactly one instruction", 6],
    ["Words used by .STRINGZ \"Hi\\n\"", "4 (H, i, \\n, null)", 7],
    ["What does .END do?", "Marks the end of the source. It is NOT an instruction and doesn't halt.", 7],
    ["Why does the assembler use two passes?", "Forward references: pass 1 builds the symbol table, pass 2 generates code", 7],
    ["Typical assembler errors", "Immediate or offset out of range, undefined label, duplicate label", 7],
    ["KBSR, KBDR, DSR, DDR addresses", "xFE00, xFE02, xFE04, xFE06", 8],
    ["Ready bit, and why the poll uses BRzp", "Bit 15. Ready makes the value negative, so loop while ≥ 0.", 8],
    ["Why LDI/STI for device registers?", "xFE00 is out of PCoffset9 range; store the address with .FILL and go through the pointer", 8],
    ["When can a device interrupt?", "Ready = 1 AND IE (bit 14) = 1 AND device priority > current priority", 8],
    ["Polling vs interrupt-driven I/O", "Polling: the CPU keeps checking ready (wastes cycles). Interrupts: the device signals when ready.", 8],
    ["What TRAP x23 does", "R7 ← PC (incremented); PC ← M[x0023]", 9],
    ["Trap vector table location", "x0000 – x00FF", 9],
    ["GETC / OUT / PUTS / IN / HALT vectors", "x20 / x21 / x22 / x23 / x25", 9],
    ["GETC vs IN", "GETC: no prompt, no echo. IN: prompt + echo. Both put the char in R0.", 9],
    ["PUTS input", "R0 = address of the first character; prints until x0000", 9],
    ["JSRR vs JMP", "JSRR saves the return address in R7; JMP doesn't", 9],
    ["When must a subroutine save R7?", "When it calls another subroutine OR any TRAP", 9],
    ["Callee-save: which register is NOT restored?", "The one carrying the return value (e.g., R0)", 9],
    ["PUSH / POP with R6", "PUSH: ADD R6,R6,#-1; STR R0,R6,#0 · POP: LDR R0,R6,#0; ADD R6,R6,#1", 10],
    ["R6 after k pushes and m pops from S", "S − k + m", 10],
    ["Overflow vs underflow", "Push when full vs pop when empty", 10],
    ["What an interrupt saves, and where", "PSR and PC on the supervisor stack (R6 switches to the SSP if in user mode)", 10],
    ["Interrupt vector table", "x0100 – x01FF; PC ← M[x0100 + INTV]", 10],
    ["What RTI does", "Pops the PC, then the PSR; returning to user mode: Saved.SSP ← R6, R6 ← Saved.USP", 10],
    ["PSR fields", "Bit 15 privilege (1 = user) · bits 10:8 priority · bits 2:0 NZP", 10],
    ["Exception vs interrupt", "Exception: internal (illegal opcode, privilege violation). Interrupt: external device.", 10]
  ];
  let stars = store.get("stars", {}), starredOnly = false;
  function renderFacts() {
    const list = FACTS.map((f, i) => ({ f, i })).filter(x => !starredOnly || stars[x.i]);
    $("#facts-root").innerHTML = list.map(({ f, i }) => `<div class="fact ${stars[i] ? "star" : ""}" data-i="${i}"><span class="tag">Ch ${f[2]} <button class="small star-btn" data-i="${i}" title="Star">${stars[i] ? "★" : "☆"}</button></span><div>${f[0]}</div><div class="a">${f[1]}</div></div>`).join("") || "<p>No starred facts yet.</p>";
    $("#facts-count").textContent = `${list.length} cards · ${Object.keys(stars).length} starred`;
  }

  // ---------------- Drills ----------------
  function parseNum(s) {
    s = String(s).trim().replace(/\s+/g, "").replace(/_/g, "");
    if (!s) return NaN;
    if (/^[01]{16}$/.test(s)) return parseInt(s, 2);
    s = s.replace(/^0x/i, "").replace(/^x/i, "");
    if (!/^[0-9a-f]+$/i.test(s)) return NaN;
    return parseInt(s, 16);
  }
  function parseDec(s) { s = String(s).trim().replace(/^#/, "").replace("−", "-"); return /^[-+]?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; }

  // LC-3 instruction generator: returns {asm, word, addr, note}
  const LBL = ["LOOP", "DATA", "NEXT", "PTR", "DONE", "COUNT", "MSG", "VAL", "SAVE", "TOP"];
  const R = () => rnd(0, 7);
  function genInstr() {
    const addr = 0x3000 + rnd(0, 0x1FF);
    const kind = pick(["ADDr", "ADDi", "ANDr", "ANDi", "NOT", "LDR", "STR", "LD", "ST", "LDI", "STI", "LEA", "BR", "BR", "JSR", "JMP", "TRAP"]);
    const d = R(), s1 = R(), s2 = R();
    let word, asm, note = "", dasm = null;
    const pcrel = (bits, opBits) => {
      const lim = bits === 9 ? 60 : 200, off = rnd(-lim, lim);
      const target = addr + 1 + off, name = pick(LBL);
      return { off, target, name, field: off & ((1 << bits) - 1) };
    };
    switch (kind) {
      case "ADDr": word = 0x1000 | d << 9 | s1 << 6 | s2; asm = `ADD R${d}, R${s1}, R${s2}`; break;
      case "ANDr": word = 0x5000 | d << 9 | s1 << 6 | s2; asm = `AND R${d}, R${s1}, R${s2}`; break;
      case "ADDi": case "ANDi": {
        const imm = rnd(-16, 15), op = kind === "ADDi" ? 0x1000 : 0x5000;
        word = op | d << 9 | s1 << 6 | 0x20 | (imm & 0x1F); asm = `${kind.slice(0, 3)} R${d}, R${s1}, #${imm}`; break;
      }
      case "NOT": word = 0x9000 | d << 9 | s1 << 6 | 0x3F; asm = `NOT R${d}, R${s1}`; break;
      case "LDR": case "STR": {
        const off = rnd(-32, 31), op = kind === "LDR" ? 0x6000 : 0x7000;
        word = op | d << 9 | s1 << 6 | (off & 0x3F); asm = `${kind} R${d}, R${s1}, #${off}`; break;
      }
      case "LD": case "ST": case "LDI": case "STI": case "LEA": {
        const op = { LD: 0x2000, ST: 0x3000, LDI: 0xA000, STI: 0xB000, LEA: 0xE000 }[kind];
        const p = pcrel(9); word = op | d << 9 | p.field; asm = `${kind} R${d}, ${p.name}`; dasm = `${kind} R${d}, ${hex(p.target)}`;
        note = `${p.name} = ${hex(p.target)}  (offset ${p.off >= 0 ? "+" : ""}${p.off})`; break;
      }
      case "BR": {
        const cc = pick([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]]);
        const p = pcrel(9); word = cc[0] << 11 | cc[1] << 10 | cc[2] << 9 | p.field;
        asm = `BR${cc[0] ? "n" : ""}${cc[1] ? "z" : ""}${cc[2] ? "p" : ""} ${p.name}`; dasm = asm.replace(p.name, hex(p.target));
        note = `${p.name} = ${hex(p.target)}  (offset ${p.off >= 0 ? "+" : ""}${p.off})`; break;
      }
      case "JSR": { const p = pcrel(11); word = 0x4800 | p.field; asm = `JSR ${p.name}`; dasm = `JSR ${hex(p.target)}`; note = `${p.name} = ${hex(p.target)}  (offset ${p.off >= 0 ? "+" : ""}${p.off})`; break; }
      case "JMP": word = s1 === 7 ? 0xC1C0 : 0xC000 | s1 << 6; asm = s1 === 7 ? "RET   (JMP R7)" : `JMP R${s1}`; break;
      case "TRAP": { const v = pick([0x20, 0x21, 0x22, 0x23, 0x25]); word = 0xF000 | v; asm = `TRAP ${hex(v, 2)}   (${{ 0x20: "GETC", 0x21: "OUT", 0x22: "PUTS", 0x23: "IN", 0x25: "HALT" }[v]})`; break; }
    }
    const offTxt = note ? "   (offset " + note.split("offset ")[1] : "";
    return { asm, dasm: (dasm || asm) + offTxt, word: word & 0xFFFF, addr, note, label: note ? note.split("  ")[0] : "" };
  }
  const bin16 = w => w.toString(2).padStart(16, "0").replace(/(.{4})(?!$)/g, "$1 ");

  const DRILLS = [
    { id: "h2d", title: "Hex → signed decimal (2's complement)", hint: "Top hex digit 8–F → subtract 2⁸ (or 2¹⁶).",
      gen() { const big = Math.random() < 0.25, n = big ? 16 : 8, v = big ? pick([rnd(0xFF00, 0xFFFF), rnd(0x7F00, 0x7FFF), rnd(0x8000, 0x80FF)]) : rnd(0, 255);
        return { prompt: `${hex(v, n / 4)}  as ${n === 8 ? "an" : "a"} ${n}-bit 2's complement integer = ?`, check: s => parseDec(s) === sext(v, n), answer: `${sext(v, n)}` }; } },
    { id: "d2h", title: "Decimal → 8-bit 2's complement hex", hint: "Negative: write |value| in binary, flip, add 1.",
      gen() { const v = rnd(-128, 127); return { prompt: `${v}  →  8-bit hex = ?`, check: s => parseNum(s) === (v & 0xFF), answer: `${hex(v & 0xFF, 2)}  (${(v & 0xFF).toString(2).padStart(8, "0")})` }; } },
    { id: "sx", title: "Sign-extend to 16 bits", hint: "Copy the leftmost bit into all new upper bits.",
      gen() { const b = pick([5, 6, 9]), v = rnd(0, (1 << b) - 1); return { prompt: `${b}-bit  ${v.toString(2).padStart(b, "0")}  →  16-bit hex = ?`, check: s => parseNum(s) === (sext(v, b) & 0xFFFF), answer: `${hex(sext(v, b))}  (= ${sext(v, b)})` }; } },
    { id: "ovf", title: "8-bit addition and overflow", hint: "Overflow only if both have the same sign and the result's sign differs. Answer like: x96 yes",
      gen() { const a = rnd(0, 255), b = rnd(0, 255), sum = (a + b) & 0xFF, sa = sext(a, 8), sb = sext(b, 8), ov = (sa + sb > 127 || sa + sb < -128);
        return { prompt: `${hex(a, 2)} + ${hex(b, 2)}   (${sa} + ${sb})\nAnswer: <8-bit hex result> <overflow yes/no>`,
          check: s => { const m = String(s).trim().split(/[\s,]+/); return m.length >= 2 && parseNum(m[0]) === sum && (/^y/i.test(m[1]) === ov) && /^(y|n)/i.test(m[1]); },
          answer: `${hex(sum, 2)}, overflow: ${ov ? "YES" : "no"}  (${sa} + ${sb} = ${sa + sb}${ov ? ", outside −128..127" : ""})` }; } },
    { id: "enc", title: "Encode: assembly → hex", hint: "Remember PC+1. Write the bits, then regroup by 4.",
      gen() { const g = genInstr(); return { prompt: `${g.asm}\n; located at ${hex(g.addr)}${g.label ? "   " + g.label : ""}`, check: s => parseNum(s) === g.word, answer: `${hex(g.word)}  =  ${bin16(g.word)}${g.note ? "   [" + g.note + "]" : ""}` }; } },
    { id: "dec", title: "Decode: hex → assembly", hint: "First hex digit = opcode. Then DR / SR / offset. Self-check, then mark yourself.", selfGrade: true,
      gen() { const g = genInstr(); return { prompt: `${hex(g.word)}   at address ${hex(g.addr)}`, answer: `${bin16(g.word)}\n→ ${g.dasm}` }; } },
    { id: "reach", title: "Can it reach?", hint: "PCoffset9: (addr+1) −256…+255. PCoffset11: (addr+1) −1024…+1023. Answer yes or no.",
      gen() { const op = pick(["LD", "ST", "BRz", "LEA", "JSR"]), bits = op === "JSR" ? 11 : 9, lo = -(1 << (bits - 1)), hi = (1 << (bits - 1)) - 1;
        const addr = 0x3000 + rnd(0x100, 0x800), edge = Math.random() < 0.5 ? lo : hi, off = edge + rnd(-2, 2), target = addr + 1 + off, ok = off >= lo && off <= hi;
        return { prompt: `${op} at ${hex(addr)}  →  label at ${hex(target)}.  Legal?`, check: s => /^y/i.test(s.trim()) === ok && /^(y|n)/i.test(s.trim()), answer: `${ok ? "YES" : "NO (assembler error)"}: offset = ${hex(target)} − ${hex(addr + 1)} = ${off}; range ${lo}…${hi}` }; } },
    { id: "ieee", title: "IEEE 754 single precision", hint: "S | E (bias 127) | F. Hex → value: answer a decimal. Value → hex: answer 8 hex digits.",
      gen() {
        const m = pick([1, 1.5, 1.25, 1.75, 1.125, 1.375, 1.625, 1.875, 1.0625]), e = rnd(-3, 7), v = (Math.random() < 0.4 ? -1 : 1) * m * Math.pow(2, e);
        const dv = new DataView(new ArrayBuffer(4)); dv.setFloat32(0, v); const w = dv.getUint32(0) >>> 0, h8 = "x" + w.toString(16).toUpperCase().padStart(8, "0");
        const bits = w.toString(2).padStart(32, "0"), parts = `${bits[0]} | ${bits.slice(1, 9)} | ${bits.slice(9, 20)}…`, E = parseInt(bits.slice(1, 9), 2);
        const expl = `${parts}  →  S=${bits[0]}, E=${E} (−127 = ${E - 127}), value = ${v}`;
        if (Math.random() < 0.5) return { prompt: `${h8}  →  decimal value = ?`, check: s => parseDec(s) === v, answer: `${v}\n${expl}` };
        return { prompt: `${v}  →  IEEE 754 hex = ?`, check: s => parseNum(s) === w, answer: `${h8}\n${expl}` };
      } }
  ];
  function renderDrills() {
    const root = $("#drill-root");
    root.innerHTML = DRILLS.map(d => `<div class="drill" id="drill-${d.id}"><div class="row"><h3 style="margin:0">${d.title}</h3><span class="spacer"></span><span class="score" data-score>0/0</span></div>
      <div class="score" style="margin-top:4px">${d.hint}</div><div class="prompt" data-prompt></div>
      <div class="row">${d.selfGrade ? `<button data-act="reveal">Show answer</button><button data-act="right" class="small">I got it ✓</button><button data-act="wrong" class="small">Missed ✗</button>` : `<input type="text" data-input autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="answer"><button data-act="check" class="primary">Check</button><button data-act="reveal" class="small">Show answer</button>`}<button data-act="next" class="small">Next →</button></div>
      <div class="feedback" data-fb></div><div class="reveal mono" style="white-space:pre-wrap" data-ans></div></div>`).join("");
    DRILLS.forEach(d => {
      const el = $("#drill-" + d.id), st = { r: 0, t: 0, cur: null, done: false };
      const next = () => { st.cur = d.gen(); st.done = false; $("[data-prompt]", el).textContent = st.cur.prompt; $("[data-ans]", el).textContent = st.cur.answer; $("[data-ans]", el).classList.remove("show"); $("[data-fb]", el).textContent = ""; $("[data-fb]", el).className = "feedback"; const i = $("[data-input]", el); if (i) { i.value = ""; } };
      const score = ok => { if (st.done) return; st.done = true; st.t++; if (ok) st.r++; $("[data-score]", el).textContent = `${st.r}/${st.t}`; };
      el.addEventListener("click", ev => {
        const act = ev.target.dataset && ev.target.dataset.act; if (!act) return;
        if (act === "next") next();
        if (act === "reveal") { $("[data-ans]", el).classList.add("show"); if (!d.selfGrade) score(false); }
        if (act === "right" || act === "wrong") { $("[data-ans]", el).classList.add("show"); score(act === "right"); next(); }
        if (act === "check") {
          const v = $("[data-input]", el).value, ok = st.cur.check(v), fb = $("[data-fb]", el);
          fb.textContent = ok ? "Correct ✓" : "Not quite. Try again, or Show answer."; fb.className = "feedback " + (ok ? "good" : "bad");
          if (ok) { score(true); $("[data-ans]", el).classList.add("show"); }
        }
      });
      const inp = $("[data-input]", el);
      if (inp) inp.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); if (st.done) next(); else $("[data-act=check]", el).click(); } });
      next();
    });
  }

  window.__ece109 = { genInstr, DRILLS, parseNum, parseDec, sext, hex }; // for testing

  // ---------------- Init ----------------
  document.addEventListener("DOMContentLoaded", () => {
    countdown(); setInterval(countdown, 30000);
    renderPlan(); setInterval(renderPlan, 60000);
    renderPB(); showT();
    $("#pfb-timer-btn").onclick = startTimer;
    $("#pfb-timer-reset").onclick = () => { stopTimer(); tLeft = 75 * 60; store.set("pfb-time", tLeft); showT(); $("#pfb-timer-btn").textContent = "Start timer"; };
    $("#pfb-submit").onclick = gradeAll; $("#pfb-submit2").onclick = gradeAll;
    $("#pfb-reset").onclick = () => { if (!confirmClear()) return; pbAnswers = {}; store.set("pfb-answers", {}); pbGraded = false; $("#pfb-summary").innerHTML = ""; renderPB(); };
    $("#pfb-study").checked = store.get("pfb-study", false);
    $("#pfb-study").onchange = e => store.set("pfb-study", e.target.checked);
    renderCP();
    $("#cp-grade").onclick = gradeCP;
    $("#cp-clear").onclick = () => { cpAns = {}; store.set("cp-answers", {}); $("#cp-summary").innerHTML = ""; renderCP(); };
    renderFacts();
    $("#facts-root").addEventListener("click", ev => {
      const sb = ev.target.closest(".star-btn");
      if (sb) { const i = sb.dataset.i; if (stars[i]) delete stars[i]; else stars[i] = 1; store.set("stars", stars); renderFacts(); return; }
      const f = ev.target.closest(".fact"); if (f) f.classList.toggle("open");
    });
    $("#facts-all").onclick = () => { starredOnly = false; renderFacts(); };
    $("#facts-starred").onclick = () => { starredOnly = true; renderFacts(); };
    $("#facts-open").onclick = () => $$(".fact").forEach(f => f.classList.add("open"));
    $("#facts-close").onclick = () => $$(".fact").forEach(f => f.classList.remove("open"));
    renderDrills();
    route();
  });
  // A non-blocking "are you sure": press twice within 3 seconds
  let clearArmed = 0;
  function confirmClear() {
    const now = Date.now();
    if (now - clearArmed < 3000) { clearArmed = 0; $("#pfb-reset").textContent = "Clear my answers"; return true; }
    clearArmed = now; $("#pfb-reset").textContent = "Tap again to clear";
    setTimeout(() => { $("#pfb-reset").textContent = "Clear my answers"; }, 3000);
    return false;
  }
})();
