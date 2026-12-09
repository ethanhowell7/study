/* Calculation drills: each generator makes a fresh problem with random numbers
   and a worked, step-by-step solution in your professor's formulas.
   type 'num' = type a number (checked with a tolerance); type 'mc' = pick one. */
window.EC_DRILLS = (function () {
  const R = (a, b, step = 1) => { const n = Math.floor((b - a) / step + 1e-9); return +(a + step * Math.floor(Math.random() * (n + 1))).toFixed(6); };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const f = (x, dp = 2) => { const v = Math.abs(x) < Math.pow(10, -dp) / 2 ? 0 : x; return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }); };
  const g = (x, dp = 2) => { const s = f(x, dp); return s.includes('.') ? s.replace(/\.?0+$/, '') : s; };
  const sg = (x, dp = 2) => (x > 0 ? '+' : '') + f(x, dp);
  const $ = (x, dp = 2) => (x < 0 ? '−$' : '$') + f(Math.abs(x), dp);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const GOODS = ['coffee', 'concert tickets', 'sneakers', 'gasoline', 'pizza', 'textbooks', 'phone plans', 'movie tickets', 'bananas', 'gym memberships', 'energy drinks', 'headphones'];
  const NAMES = [['Maya', 'Jordan'], ['Luis', 'Priya'], ['Ava', 'Sam'], ['Noah', 'Zara'], ['Eli', 'Kim'], ['Rosa', 'Dev']];
  const TASKS = [['pizza', 'salad'], ['oil change', 'car cleaning'], ['manicure', 'pedicure'], ['gumbo', 'pork chop'], ['sweater', 'hat'], ['resume', 'cover letter']];
  const art = n => (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n;
  const co = k => k === 1 ? '' : g(k);

  /* linear market with tidy numbers: D: P = a − bQ, S: P = c + dQ */
  function market() {
    const b = pick([0.5, 1, 2]), d = pick([0.5, 1, 2]), Qe = R(8, 40, 2), c = R(2, 20), Pe = c + d * Qe, a = Pe + b * Qe;
    return { a, b, c, d, Qe, Pe };
  }
  const mkt = m => `Demand: P = ${g(m.a)} − ${co(m.b)}Q. Supply: P = ${g(m.c)} + ${co(m.d)}Q.`;

  const D = [
    { id: 'elasMid', name: 'Price elasticity (midpoint)', t: 'elas', gen() {
      const gd = pick(GOODS), P1 = R(2, 40); let P2;
      do { P2 = P1 + pick([-1, 1]) * R(1, Math.max(1, Math.round(P1 * 0.4))); } while (P2 <= 0 || P2 === P1);
      const Q1 = R(40, 600, 10), pP = (P2 - P1) / ((P1 + P2) / 2); let e; do { e = R(0.2, 3, 0.1); } while (Math.abs(e * pP) >= 1.2); const t = -e * pP;
      let Q2 = Math.round(Q1 * (2 + t) / (2 - t)); if (Q2 <= 0 || Q2 === Q1) Q2 = Q1 + (P2 > P1 ? -10 : 10);
      const pQ = (Q2 - Q1) / ((Q1 + Q2) / 2), E = pQ / pP;
      return { type: 'num', a: E, unit: '', dp: 2, tol: { abs: 0.02 }, hint: 'Enter it with its sign, to 2 decimals.',
        q: `The price of ${gd} ${P2 > P1 ? 'rises' : 'falls'} from ${$(P1)} to ${$(P2)}, and quantity demanded ${Q2 > Q1 ? 'rises' : 'falls'} from ${f(Q1, 0)} to ${f(Q2, 0)}. Using the midpoint method, what is the price elasticity of demand?`,
        steps: [`%ΔQ = (${f(Q2, 0)} − ${f(Q1, 0)}) ÷ ${g((Q1 + Q2) / 2)} = ${f(pQ * 100)}%`, `%ΔP = (${$(P2)} − ${$(P1)}) ÷ ${$((P1 + P2) / 2)} = ${f(pP * 100)}%`, `Ed = ${f(pQ * 100)}% ÷ ${f(pP * 100)}% = <b>${f(E)}</b>`, `|Ed| ${Math.abs(E) > 1 ? '> 1 → elastic: price and total revenue move in opposite directions.' : '< 1 → inelastic: price and total revenue move in the same direction.'}`] };
    } },
    { id: 'pctQ', name: '% change in quantity from elasticity', t: 'elas', gen() {
      const E = -R(0.2, 3, 0.1), dP = pick([-1, 1]) * R(2, 30), dQ = E * dP, gd = pick(GOODS);
      return { type: 'num', a: dQ, unit: '%', dp: 1, tol: { abs: 0.1 }, hint: 'Percent, with sign (+ = increase).',
        q: `The price elasticity of demand for ${gd} is ${f(E, 1)}. If the price ${dP > 0 ? 'rises' : 'falls'} by ${Math.abs(dP)}%, by what percent does quantity demanded change?`,
        steps: [`%ΔQd = Ed × %ΔP`, `= ${f(E, 1)} × ${sg(dP, 0)}% = <b>${sg(dQ, 1)}%</b>`] };
    } },
    { id: 'revenue', name: 'Elasticity & total revenue', t: 'elas', gen() {
      let E; do { E = -R(0.1, 3, 0.1); } while (E === -1);
      const up = Math.random() < 0.5, el = -E > 1, gd = pick(GOODS), ans = el ? (up ? 1 : 0) : (up ? 0 : 1);
      return { type: 'mc', opts: ['Total revenue rises', 'Total revenue falls', 'Total revenue stays the same'], a: ans,
        q: `Demand for ${gd} has a price elasticity of ${f(E, 1)}. The seller ${up ? 'raises' : 'cuts'} the price. What happens to total revenue?`,
        steps: [`|Ed| = ${f(-E, 1)} ${el ? '> 1 → elastic' : '< 1 → inelastic'}.`, el ? 'Elastic: P and TR move in OPPOSITE directions.' : 'Inelastic: P and TR move in the SAME direction.', `Price ${up ? 'up' : 'down'} → total revenue <b>${ans === 0 ? 'rises' : 'falls'}</b>.`] };
    } },
    { id: 'incomeElas', name: 'Income elasticity: what kind of good?', t: 'ielas', gen() {
      const dI = pick([-1, 1]) * R(2, 20), IE = pick([R(-2, -0.1, 0.1), R(0.1, 0.9, 0.1), R(1.2, 3, 0.1)]), dQ = +(IE * dI).toFixed(1), ie = dQ / dI, gd = pick(GOODS);
      return { type: 'mc', opts: ['an inferior good', 'a normal good (necessity)', 'a normal good (luxury)'], a: ie < 0 ? 0 : ie <= 1 ? 1 : 2,
        q: `Incomes ${dI > 0 ? 'rise' : 'fall'} ${Math.abs(dI)}% and the quantity demanded of ${gd} ${dQ > 0 ? 'rises' : 'falls'} ${Math.abs(dQ)}%. ${cap(gd)} ${gd.endsWith('s') ? 'are' : 'is'}:`,
        steps: [`Income elasticity = %ΔQd ÷ %ΔIncome = ${sg(dQ, 1)}% ÷ ${sg(dI, 0)}% = <b>${f(ie)}</b>`, 'Below 0 → inferior. 0 to 1 → normal necessity. Above 1 → normal luxury.'] };
    } },
    { id: 'crossElas', name: 'Cross-price elasticity: substitutes or complements?', t: 'ielas', gen() {
      const sub = Math.random() < 0.5, dP = pick([-1, 1]) * R(5, 25), c = sub ? R(0.2, 2, 0.1) : -R(0.2, 2, 0.1), dQ = +(c * dP).toFixed(1), ce = dQ / dP;
      const [A, B] = pick(sub ? [['coffee', 'tea'], ['Uber rides', 'Lyft rides'], ['butter', 'margarine'], ['Coke', 'Pepsi'], ['kayak tours', 'paddleboard rentals']] : [['peanut butter', 'jelly'], ['hot dogs', 'hot dog buns'], ['printers', 'ink cartridges'], ['gaming consoles', 'video games'], ['tortilla chips', 'salsa']]);
      return { type: 'mc', opts: ['substitutes', 'complements', 'unrelated'], a: ce > 0 ? 0 : 1,
        q: `The price of ${A} ${dP > 0 ? 'rises' : 'falls'} ${Math.abs(dP)}% and the quantity demanded of ${B} ${dQ > 0 ? 'rises' : 'falls'} ${Math.abs(dQ)}%. These goods are:`,
        steps: [`Cross-price elasticity = %ΔQd of ${B} ÷ %ΔP of ${A} = ${sg(dQ, 1)}% ÷ ${sg(dP, 0)}% = <b>${f(ce)}</b>`, ce > 0 ? 'Positive → substitutes.' : 'Negative → complements.'] };
    } },
    { id: 'inflation', name: 'Inflation rate from the CPI', t: 'infl', gen() {
      const c1 = R(100, 300, 0.1), gr = R(-1.5, 9, 0.1), c2 = +(c1 * (1 + gr / 100)).toFixed(1), r = (c2 - c1) / c1 * 100, y = R(2010, 2024);
      return { type: 'num', a: r, unit: '%', dp: 2, tol: { abs: 0.02 }, hint: 'Percent, 2 decimals (negative = deflation).',
        q: `The CPI was ${f(c1, 1)} in ${y} and ${f(c2, 1)} in ${y + 1}. What was the inflation rate in ${y + 1}?`,
        steps: [`Inflation = (CPI new − CPI old) ÷ CPI old × 100`, `= (${f(c2, 1)} − ${f(c1, 1)}) ÷ ${f(c1, 1)} × 100 = <b>${f(r)}%</b>`, r < 0 ? 'Negative → deflation.' : 'Divide by the EARLIER year.'] };
    } },
    { id: 'cpiConvert', name: 'Convert dollars between years', t: 'infl', gen() {
      const y1 = R(1960, 2000), y2 = R(2015, 2025), c1 = +(29.6 * Math.pow(1.041, y1 - 1960) * R(0.95, 1.05, 0.01)).toFixed(2), c2 = +(237 + (y2 - 2015) * 8 + R(0, 6, 0.01)).toFixed(2), amt = R(500, 60000, 25), a = amt * c2 / c1;
      return { type: 'num', a, unit: '$', dp: 2, tol: { rel: 0.002, abs: 0.5 }, hint: 'Dollars, to the cent.',
        q: `A worker earned ${$(amt, 0)} in ${y1}, when the CPI was ${f(c1)}. In ${y2} the CPI was ${f(c2)}. What is that income worth in ${y2} dollars?`,
        steps: [`$ in ${y2} = $ in ${y1} × (CPI ${y2} ÷ CPI ${y1})`, `= ${$(amt, 0)} × (${f(c2)} ÷ ${f(c1)}) = <b>${$(a)}</b>`] };
    } },
    { id: 'compound', name: 'Compound inflation over several years', t: 'infl', gen() {
      const amt = pick([50, 100, 200, 250, 500, 1000]), r = [R(1, 9, 0.5), R(1, 9, 0.5), R(1, 9, 0.5)], a = amt * r.reduce((p, x) => p * (1 + x / 100), 1);
      return { type: 'num', a, unit: '$', dp: 2, tol: { abs: 0.02 }, hint: 'Dollars, to the cent.',
        q: `A basket of groceries costs ${$(amt, 0)}. Prices then rise ${g(r[0])}%, ${g(r[1])}% and ${g(r[2])}% over the next three years. What does the basket cost after year 3?`,
        steps: [`Multiply year by year (don't just add the rates):`, `${$(amt, 0)} × ${f(1 + r[0] / 100, 3)} × ${f(1 + r[1] / 100, 3)} × ${f(1 + r[2] / 100, 3)} = <b>${$(a)}</b>`] };
    } },
    { id: 'realRate', name: 'Real interest rate / real raise', t: 'infl', gen() {
      const inf = R(0, 7, 0.1);
      if (Math.random() < 0.5) { const i = R(0.5, 8, 0.25), a = i - inf; return { type: 'num', a, unit: '%', dp: 2, tol: { abs: 0.01 }, hint: 'Percent, with sign.', q: `A CD pays ${f(i)}% interest and inflation is ${f(inf, 1)}%. What is the real interest rate?`, steps: [`Real interest rate = nominal rate − inflation`, `= ${f(i)}% − ${f(inf, 1)}% = <b>${f(a)}%</b>`, a < 0 ? 'Negative: your savings lose purchasing power.' : 'Positive: your purchasing power grows.'] }; }
      const raise = R(0, 8, 0.5), a = raise - inf;
      return { type: 'num', a, unit: '%', dp: 2, tol: { abs: 0.01 }, hint: 'Percent, with sign.', q: `You get a ${f(raise, 1)}% raise while inflation is ${f(inf, 1)}%. By about what percent does your real wage change?`, steps: [`Real wage change ≈ raise − inflation`, `= ${f(raise, 1)}% − ${f(inf, 1)}% = <b>${f(a)}%</b>`, a < 0 ? 'Negative: you can buy less than before.' : 'Positive: you can buy more than before.'] };
    } },
    { id: 'realGDP', name: 'Real GDP and the price index', t: 'real', gen() {
      if (Math.random() < 0.6) { const nom = R(500, 30000, 0.1), idx = R(95, 135, 0.1), a = nom / (idx / 100); return { type: 'num', a, unit: '$', dp: 1, tol: { rel: 0.002 }, hint: 'Billions of dollars, 1 decimal.', q: `Nominal GDP is ${$(nom, 1)} billion and the GDP deflator is ${f(idx, 1)} (base year = 100). What is real GDP in billions of base-year dollars?`, steps: [`Real GDP = Nominal ÷ (index ÷ 100)`, `= ${f(nom, 1)} ÷ ${f(idx / 100, 3)} = <b>${$(a, 1)} billion</b>`] }; }
      const real = R(10, 25, 0.1), nom = +(real * R(1.02, 1.3, 0.001)).toFixed(1), a = nom / real * 100;
      return { type: 'num', a, unit: '', dp: 1, tol: { abs: 0.1 }, hint: 'Index number, 1 decimal.', q: `Nominal GDP is $${f(nom, 1)} trillion and real GDP is $${f(real, 1)} trillion. What is the price index?`, steps: [`Price index = Nominal ÷ Real × 100`, `= ${f(nom, 1)} ÷ ${f(real, 1)} × 100 = <b>${f(a, 1)}</b>`] };
    } },
    { id: 'growth', name: 'Real growth shortcut', t: 'real', gen() {
      const n = R(2, 12, 0.1), i = R(0.5, 8, 0.1);
      if (Math.random() < 0.5) return { type: 'num', a: n - i, unit: '%', dp: 1, tol: { abs: 0.05 }, hint: 'Percent, with sign.', q: `Nominal GDP grew ${f(n, 1)}% and inflation was ${f(i, 1)}%. About how fast did real GDP grow?`, steps: [`Real growth ≈ nominal growth − inflation`, `= ${f(n, 1)}% − ${f(i, 1)}% = <b>${f(n - i, 1)}%</b>`] };
      const r = R(0.5, 6, 0.1), nn = +(r + i).toFixed(1);
      return { type: 'num', a: nn - r, unit: '%', dp: 1, tol: { abs: 0.05 }, hint: 'Percent.', q: `Nominal GDP grew ${f(nn, 1)}% while real GDP grew ${f(r, 1)}%. About what was inflation?`, steps: [`Inflation ≈ nominal growth − real growth`, `= ${f(nn, 1)}% − ${f(r, 1)}% = <b>${f(nn - r, 1)}%</b>`] };
    } },
    { id: 'unemp', name: 'Unemployment rate & LFPR', t: 'unemp', gen() {
      const E = R(500, 9000, 10), U = Math.round(E * R(0.03, 0.12, 0.005)), N = R(200, 5000, 10), lf = E + U, which = Math.random() < 0.5 ? 'u' : 'l';
      const a = which === 'u' ? U / lf * 100 : lf / (lf + N) * 100;
      return { type: 'num', a, unit: '%', dp: 2, tol: { abs: 0.02 }, hint: 'Percent, 2 decimals.',
        q: `A city has ${f(E, 0)} thousand employed adults, ${f(U, 0)} thousand unemployed adults who are looking for work, and ${f(N, 0)} thousand adults not in the labor force (retirees, students, discouraged workers). What is the ${which === 'u' ? 'unemployment rate' : 'labor force participation rate'}?`,
        steps: [`Labor force = employed + unemployed = ${f(E, 0)} + ${f(U, 0)} = ${f(lf, 0)}`, which === 'u' ? `Unemployment rate = ${f(U, 0)} ÷ ${f(lf, 0)} × 100 = <b>${f(a)}%</b>` : `LFPR = labor force ÷ adults = ${f(lf, 0)} ÷ ${f(lf + N, 0)} × 100 = <b>${f(a)}%</b>`, which === 'u' ? 'Divide by the labor force, not by all adults.' : 'Discouraged workers count as adults but not in the labor force.'] };
    } },
    { id: 'gap', name: 'Output gap %', t: 'cycle', gen() {
      const pot = R(200, 25000), gp = pick([R(-6, -0.3, 0.1), R(0.3, 6, 0.1)]), act = Math.round(pot * (1 + gp / 100)), r = (act - pot) / pot * 100;
      return { type: 'num', a: r, unit: '%', dp: 2, tol: { abs: 0.02 }, hint: 'Percent, with sign.',
        q: `Potential GDP is ${$(pot, 0)} billion and actual GDP is ${$(act, 0)} billion. What is the output gap as a percent of potential GDP?`,
        steps: [`Gap = actual − potential = ${$(act - pot, 0)} billion`, `Gap % = gap ÷ potential × 100 = <b>${f(r)}%</b>`, r > 0 ? 'Positive → inflationary gap (contractionary policy: raise rates, cut spending).' : 'Negative → recessionary gap (expansionary policy: lower rates, more spending/tax cuts).'] };
    } },
    { id: 'gdpExp', name: 'GDP = C + I + G + NX', t: 'gdp', gen() {
      const C = R(10, 16, 0.001), I = R(2.5, 4.5, 0.001), Gv = R(3, 4.5, 0.001), X = R(2, 3.2, 0.001), M = R(2.5, 4, 0.001), a = C + I + Gv + X - M;
      return { type: 'num', a, unit: '$', dp: 3, tol: { abs: 0.002 }, hint: 'Trillions, 3 decimals.',
        q: `Consumption $${f(C, 3)}T, investment $${f(I, 3)}T, government purchases $${f(Gv, 3)}T, exports $${f(X, 3)}T, imports $${f(M, 3)}T. What is GDP (in trillions)?`,
        steps: [`GDP = C + I + G + (X − M)`, `= ${f(C, 3)} + ${f(I, 3)} + ${f(Gv, 3)} + (${f(X, 3)} − ${f(M, 3)}) = <b>$${f(a, 3)}T</b>`, `Net exports = ${f(X - M, 3)}: ${X < M ? 'negative, so they subtract from GDP' : 'positive, so they add to GDP'}.`] };
    } },
    { id: 'perCap', name: 'GDP per capita', t: 'percap', gen() {
      const gb = R(50, 25000), pm = R(2, 400, 0.01), a = gb * 1000 / pm;
      return { type: 'num', a, unit: '$', dp: 0, tol: { rel: 0.002, abs: 2 }, hint: 'Dollars per person.',
        q: `A country's GDP is ${$(gb, 0)} billion and its population is ${f(pm)} million. What is GDP per capita?`,
        steps: [`GDP per capita = GDP ÷ population`, `${f(gb, 0)} billion ÷ ${f(pm)} million = ${f(gb, 0)} ÷ ${f(pm)} thousand = <b>${$(a, 0)}</b>`, 'Billions ÷ millions = thousands.'] };
    } },
    { id: 'compTime', name: 'Comparative advantage (hours per task)', t: 'ppf', gen() {
      const [A, B] = pick(NAMES), [X, Y] = pick(TASKS); let x1, y1, x2, y2;
      do { x1 = R(1, 6, 0.5); y1 = R(1, 6, 0.5); x2 = R(1, 6, 0.5); y2 = R(1, 6, 0.5); } while (Math.abs(x1 / y1 - x2 / y2) < 0.05);
      const oA = x1 / y1, oB = x2 / y2, win = oA < oB ? 0 : 1;
      return { type: 'mc', opts: [A, B, 'Neither: their opportunity costs are equal'], a: win,
        q: `${A} takes ${g(x1)} hours to make ${art(X)} and ${g(y1)} hours to make ${art(Y)}. ${B} takes ${g(x2)} hours for ${art(X)} and ${g(y2)} hours for ${art(Y)}. Who has the comparative advantage in making ${X}s?`,
        steps: [`Time formula: OC of 1 ${X} = time for ${X} ÷ time for ${Y}`, `${A}: ${g(x1)} ÷ ${g(y1)} = ${f(oA)} ${Y}s`, `${B}: ${g(x2)} ÷ ${g(y2)} = ${f(oB)} ${Y}s`, `Lower OC → <b>${win ? B : A}</b>. (${win ? A : B} has the comparative advantage in ${Y}s.) Who is faster doesn't matter.`] };
    } },
    { id: 'compUnits', name: 'Opportunity cost (output per day)', t: 'ppf', gen() {
      const [A] = pick(NAMES), [X, Y] = pick(TASKS), N = [2, 4, 5, 8, 10, 12, 20, 25, 40, 50, 100];
      let xA, yA; do { xA = pick(N); yA = pick(N); } while (xA === yA);
      const a = yA / xA;
      return { type: 'num', a, unit: '', dp: 2, tol: { abs: 0.01 }, hint: `Number of ${Y}s, 2 decimals.`,
        q: `In one day, ${A} can make ${xA} ${X}s or ${yA} ${Y}s. What is ${A}'s opportunity cost of one ${X}, measured in ${Y}s?`,
        steps: [`Units formula: OC of 1 ${X} = ${Y}s given up ÷ ${X}s made`, `= ${yA} ÷ ${xA} = <b>${f(a)} ${Y}s</b>`, `The flip side: one ${Y} costs ${f(xA / yA)} ${X}s.`] };
    } },
    { id: 'equil', name: 'Equilibrium from equations', t: 'mkt', gen() {
      const b = R(1, 8), d = R(1, 8), P = R(5, 40), c = R(0, 60, 5), Q = c + d * P, a = Q + b * P, w = Math.random() < 0.5 ? 'price' : 'quantity';
      return { type: 'num', a: w === 'price' ? P : Q, unit: w === 'price' ? '$' : '', dp: 0, tol: { abs: 0.01 }, hint: w === 'price' ? 'Dollars.' : 'Units.',
        q: `Demand: Qd = ${a} − ${b === 1 ? '' : b}P. Supply: Qs = ${c ? c + ' + ' : ''}${d === 1 ? '' : d}P. What is the equilibrium ${w}?`,
        steps: [`Set Qd = Qs: ${a} − ${b}P = ${c ? c + ' + ' : ''}${d}P`, `${a - c} = ${b + d}P → P* = <b>$${P}</b>`, `Q* = ${c ? c + ' + ' : ''}${d} × ${P} = <b>${Q}</b>`] };
    } },
    { id: 'ceilFloor', name: 'Shortage or surplus from a ceiling/floor', t: 'cf', gen() {
      let b, d, P, c, Q, a, ceil, m, pc, qd, qs;
      do { b = R(1, 6); d = R(1, 6); P = R(8, 40); c = R(0, 40, 5); Q = c + d * P; a = Q + b * P; ceil = Math.random() < 0.5; m = R(1, Math.min(6, P - 2)); pc = ceil ? P - m : P + m; qd = a - b * pc; qs = c + d * pc; } while (qd <= 0 || qs <= 0);
      const ans = Math.abs(qd - qs);
      return { type: 'num', a: ans, unit: '', dp: 0, tol: { abs: 0.01 }, hint: 'Units.',
        q: `Demand: Qd = ${a} − ${b === 1 ? '' : b}P. Supply: Qs = ${c ? c + ' + ' : ''}${d === 1 ? '' : d}P. The government sets a price ${ceil ? 'ceiling' : 'floor'} of $${pc}. How large is the ${ceil ? 'shortage' : 'surplus'}?`,
        steps: [`Equilibrium: ${a} − ${b}P = ${c ? c + ' + ' : ''}${d}P → P* = $${P}. The ${ceil ? 'ceiling is below' : 'floor is above'} P*, so it binds.`, `At $${pc}: Qd = ${a} − ${b}×${pc} = ${qd}; Qs = ${c ? c + ' + ' : ''}${d}×${pc} = ${qs}`, `${ceil ? 'Shortage = Qd − Qs' : 'Surplus = Qs − Qd'} = <b>${ans}</b>. Units actually sold = ${Math.min(qd, qs)} (the smaller side).`] };
    } },
    { id: 'tax', name: 'Excise tax: prices, revenue, DWL', t: 'tax', gen() {
      const m = market(), k = R(2, 6), t = (m.b + m.d) * k, Qt = m.Qe - k, Pc = m.a - m.b * Qt, Pp = Pc - t, rev = t * Qt, dwl = 0.5 * t * k;
      const W = pick([['the price buyers pay', Pc], ['the price sellers keep after the tax', Pp], ["the government's tax revenue", rev], ['the deadweight loss', dwl]]);
      return { type: 'num', a: W[1], unit: '$', dp: 2, tol: { abs: 0.01 }, hint: 'Dollars.',
        q: `${mkt(m)} The government puts a ${$(t)} per-unit tax on sellers. What is ${W[0]}?`,
        steps: [`No tax: ${g(m.a)} − ${co(m.b)}Q = ${g(m.c)} + ${co(m.d)}Q → Q* = ${m.Qe}, P* = ${$(m.Pe)}`, `The tax shifts supply UP by ${$(t)}: ${g(m.a)} − ${co(m.b)}Q = ${g(m.c + t)} + ${co(m.d)}Q → Q = ${Qt}`, `Buyers pay ${g(m.a)} − ${g(m.b)}×${Qt} = ${$(Pc)}; sellers keep ${$(Pc)} − ${$(t)} = ${$(Pp)}`, `Revenue = tax × Q = ${$(t)} × ${Qt} = ${$(rev)}`, `DWL = ½ × tax × (Q* − Q) = ½ × ${$(t)} × ${k} = ${$(dwl)}`, `Answer: <b>${$(W[1])}</b>`] };
    } },
    { id: 'quota', name: 'Quota: price and DWL', t: 'quota', gen() {
      const m = market(), k = R(2, 6), q = m.Qe - k, Pb = m.a - m.b * q, Ps = m.c + m.d * q, dwl = 0.5 * (Pb - Ps) * k, which = Math.random() < 0.5;
      return { type: 'num', a: which ? Pb : dwl, unit: '$', dp: 2, tol: { abs: 0.01 }, hint: 'Dollars.',
        q: `${mkt(m)} A quota limits sales to ${q} units. What is ${which ? 'the price buyers pay' : 'the deadweight loss'}?`,
        steps: [`Q* = ${m.Qe} at P* = ${$(m.Pe)}. The quota (${q}) is below Q*, so it binds.`, `Buyers pay the DEMAND price at ${q}: ${g(m.a)} − ${g(m.b)}×${q} = ${$(Pb)}`, `The supply price at ${q} is ${g(m.c)} + ${g(m.d)}×${q} = ${$(Ps)}`, `DWL = ½ × (${$(Pb)} − ${$(Ps)}) × (${m.Qe} − ${q}) = ${$(dwl)}`, `Answer: <b>${$(which ? Pb : dwl)}</b>`] };
    } },
    { id: 'surplus', name: 'Consumer or producer surplus (triangle)', t: 'surp', gen() {
      const a = R(10, 60), P = R(3, a - 3), Q = R(10, 400, 10), cs = Math.random() < 0.5;
      if (cs) return { type: 'num', a: 0.5 * (a - P) * Q, unit: '$', dp: 2, tol: { abs: 0.01 }, hint: 'Dollars.', q: `A linear demand curve starts at ${$(a, 0)} (the most anyone will pay). At a market price of ${$(P, 0)}, ${f(Q, 0)} units are sold. What is consumer surplus?`, steps: [`CS = ½ × base × height = ½ × Q × (top of demand − price)`, `= ½ × ${f(Q, 0)} × (${$(a, 0)} − ${$(P, 0)}) = <b>${$(0.5 * (a - P) * Q)}</b>`] };
      const c = R(0, P - 1);
      return { type: 'num', a: 0.5 * (P - c) * Q, unit: '$', dp: 2, tol: { abs: 0.01 }, hint: 'Dollars.', q: `A linear supply curve starts at ${$(c, 0)} (the lowest marginal cost). At a market price of ${$(P, 0)}, ${f(Q, 0)} units are sold. What is producer surplus?`, steps: [`PS = ½ × Q × (price − bottom of supply)`, `= ½ × ${f(Q, 0)} × (${$(P, 0)} − ${$(c, 0)}) = <b>${$(0.5 * (P - c) * Q)}</b>`] };
    } }
  ];
  const BY = {}; D.forEach(d => { BY[d.id] = d; });
  /* answer check: strips $, %, commas, spaces; accepts the Unicode minus */
  function check(p, raw) {
    const v = parseFloat(String(raw).replace(/[−–]/g, '-').replace(/[$,%\s]/g, ''));
    if (!isFinite(v)) return null;
    const tol = Math.max(p.tol.abs || 0, (p.tol.rel || 0) * Math.abs(p.a));
    return Math.abs(v - p.a) <= tol + 1e-9;
  }
  const show = p => p.unit === '$' ? $(p.a, p.dp) : p.unit === '%' ? f(p.a, p.dp) + '%' : f(p.a, p.dp);
  return { D, BY, check, show };
})();
