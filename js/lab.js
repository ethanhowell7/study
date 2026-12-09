/* Graph lab: a linear market (Demand P = a − bQ, Supply P = c + dQ) with every
   intervention from the course. compute() returns the numbers AND the shapes to draw. */
window.EC_LAB = (function () {
  const MODES = [
    ['none', 'Free market'], ['ceiling', 'Price ceiling'], ['floor', 'Price floor'], ['quota', 'Quota'],
    ['tax', 'Excise tax'], ['subsidy', 'Subsidy'], ['trade', 'World trade'], ['tariff', 'Tariff'],
    ['negext', 'Negative externality'], ['posext', 'Positive externality']];
  const PAR = {
    ceiling: ['Ceiling price ($)', 0.5, 20, 0.5, 8], floor: ['Floor price ($)', 1, 24, 0.5, 14],
    quota: ['Quota (max units)', 0.5, 20, 0.5, 6], tax: ['Tax per unit ($)', 0, 10, 0.25, 3],
    subsidy: ['Subsidy per unit ($)', 0, 10, 0.25, 3], trade: ['World price ($)', 0, 20, 0.25, 8],
    tariff: ['Tariff per unit ($)', 0, 6, 0.25, 1], negext: ['External cost per unit ($)', 0, 8, 0.25, 3],
    posext: ['External benefit per unit ($)', 0, 8, 0.25, 3] };
  const LESSON = { none: 'mkt', ceiling: 'cf', floor: 'cf', quota: 'quota', tax: 'tax', subsidy: 'tax', trade: 'trade', tariff: 'trade', negext: 'ext', posext: 'ext' };
  const DEF = { a: 20, b: 1, c: 5, d: 0.5 };
  const XM = 25, YM = 25;
  const m2 = x => (x < 0 ? '−$' : '$') + Math.abs(x).toFixed(2);
  const q2 = x => (Math.round(x * 100) / 100).toString();

  /* points of the line P = p0 + m·Q that fall inside the plot box */
  function seg(p0, m) {
    let lo = 0, hi = XM;
    if (m !== 0) { const q0 = (0 - p0) / m, q1 = (YM - p0) / m; lo = Math.max(lo, Math.min(q0, q1)); hi = Math.min(hi, Math.max(q0, q1)); }
    else if (p0 < 0 || p0 > YM) return null;
    return hi > lo ? [[lo, p0 + m * lo], [hi, p0 + m * hi]] : null;
  }
  const clamp = pts => pts.map(([x, y]) => [Math.max(0, Math.min(XM, x)), Math.max(0, Math.min(YM, y))]);

  function compute(st) {
    const { a, b, c, d, mode } = st, v = +st.v, w = +st.w;
    const Dp = q => a - b * q, Sp = q => c + d * q;
    const Qe = Math.max(0, (a - c) / (b + d)), Pe = Dp(Qe);
    const L = [], F = [], G = [], A = [], T = [], rows = [];
    const dl = seg(a, -b), sl = seg(c, d);
    if (st.a !== DEF.a || st.c !== DEF.c) {
      const o1 = seg(DEF.a, -b), o2 = seg(DEF.c, d);
      if (st.a !== DEF.a && o1) L.push({ p: o1, c: 'k', d: 1, w: 1.4 });
      if (st.c !== DEF.c && o2) L.push({ p: o2, c: 'k', d: 1, w: 1.4 });
    }
    if (dl) L.push({ p: dl, c: 'd', l: 'D', at: dl[1], dx: -14, dy: -6 });
    if (sl) L.push({ p: sl, c: 's', l: 'S', at: sl[1], dx: -14, dy: 14 });
    const fill = (p, cl) => F.push({ p: clamp(p), c: cl });
    const hline = (y, lab, cl, dash, dy) => { const s = seg(y, 0); if (s) L.push({ p: s, c: cl || 'a', d: dash ? 1 : 0, l: lab, at: [0, y], dx: 4, dy: dy || -6 }); };
    let out = { Pb: Pe, Ps: Pe, Q: Qe, CS: 0.5 * b * Qe * Qe, PS: 0.5 * d * Qe * Qe, GOV: 0, DWL: 0 };
    let say = '';
    const CS0 = out.CS, PS0 = out.PS;
    const eqShapes = () => { fill([[0, a], [Qe, Pe], [0, Pe]], 'cs'); fill([[0, c], [Qe, Pe], [0, Pe]], 'ps'); G.push([Qe, Pe, 'Q* ' + q2(Qe), 'P* ' + q2(Pe)]); };

    if (Qe <= 0) { say = 'Supply starts above the top of demand, so nothing trades. Move the sliders.'; }
    else if (mode === 'none') {
      eqShapes();
      say = `Equilibrium is where Qd = Qs: <b>P* = ${m2(Pe)}</b>, <b>Q* = ${q2(Qe)}</b>. Consumer surplus (blue) + producer surplus (yellow) = ${m2(CS0 + PS0)}, the most this market can create.`;
      if (st.a !== DEF.a || st.c !== DEF.c) {
        const Q0 = (DEF.a - DEF.c) / (b + d), P0 = DEF.a - b * Q0;
        say += ` Compared with the original market (gray dashed): price ${Pe > P0 + 1e-9 ? 'rose' : Pe < P0 - 1e-9 ? 'fell' : 'stayed'} from ${m2(P0)}, quantity ${Qe > Q0 + 1e-9 ? 'rose' : Qe < Q0 - 1e-9 ? 'fell' : 'stayed'} from ${q2(Q0)}.`;
      }
    } else if (mode === 'ceiling') {
      hline(v, 'Ceiling ' + m2(v), 'a');
      if (v >= Pe) { eqShapes(); say = `The ceiling (${m2(v)}) is at or above P* (${m2(Pe)}), so it <b>doesn't bind</b>: the market stays at equilibrium.`; }
      else {
        const Qs = Math.max(0, (v - c) / d), Qd = Math.max(0, (a - v) / b), Q = Qs;
        out = { Pb: v, Ps: v, Q, CS: (a - v) * Q - b * Q * Q / 2, PS: 0.5 * Math.max(0, v - c) * Q, GOV: 0, DWL: 0.5 * (Dp(Q) - Sp(Q)) * (Qe - Q) };
        fill([[0, a], [Q, Dp(Q)], [Q, v], [0, v]], 'cs'); if (Q > 0) fill([[0, c], [Q, v], [0, v]], 'ps'); fill([[Q, Dp(Q)], [Qe, Pe], [Q, Sp(Q)]], 'dwl');
        G.push([Qs, v, q2(Qs), ''], [Qd, v, q2(Qd), ''], [Qe, Pe, '', 'P* ' + q2(Pe)]);
        A.push([Qs, Math.max(0.6, v - 1.2), Qd, Math.max(0.6, v - 1.2), 1]); T.push([(Qs + Qd) / 2, Math.max(0.6, v - 1.2) - 1.1, 'shortage ' + q2(Qd - Qs), 'sm']);
        rows.push(['Quantity demanded at the ceiling', q2(Qd)], ['Quantity supplied at the ceiling', q2(Qs)], ['Shortage', q2(Qd - Qs)]);
        say = `The ceiling (${m2(v)}) is below P* (${m2(Pe)}), so it <b>binds</b>. Sellers only offer ${q2(Qs)}, buyers want ${q2(Qd)}: a <b>shortage of ${q2(Qd - Qs)}</b>. Only ${q2(Q)} units are sold (the smaller side). Producers lose surplus for sure; the gray triangle is deadweight loss.`;
      }
    } else if (mode === 'floor') {
      hline(v, 'Floor ' + m2(v), 'a');
      if (v <= Pe) { eqShapes(); say = `The floor (${m2(v)}) is at or below P* (${m2(Pe)}), so it <b>doesn't bind</b>.`; }
      else {
        const Qd = Math.max(0, (a - v) / b), Qs = (v - c) / d, Q = Qd;
        out = { Pb: v, Ps: v, Q, CS: 0.5 * Math.max(0, a - v) * Q, PS: (v - c) * Q - d * Q * Q / 2, GOV: 0, DWL: 0.5 * (Dp(Q) - Sp(Q)) * (Qe - Q) };
        fill([[0, a], [Q, v], [0, v]], 'cs'); fill([[0, c], [Q, Sp(Q)], [Q, v], [0, v]], 'ps'); fill([[Q, v], [Qe, Pe], [Q, Sp(Q)]], 'dwl');
        G.push([Qd, v, q2(Qd), ''], [Math.min(Qs, XM), v, q2(Qs), ''], [Qe, Pe, '', 'P* ' + q2(Pe)]);
        const yA = Math.min(YM - 0.8, v + 1.2); A.push([Qd, yA, Math.min(Qs, XM), yA, 1]); T.push([(Qd + Math.min(Qs, XM)) / 2, yA + 0.6, 'surplus ' + q2(Qs - Qd), 'sm']);
        rows.push(['Quantity demanded at the floor', q2(Qd)], ['Quantity supplied at the floor', q2(Qs)], ['Surplus (unsold)', q2(Qs - Qd)]);
        say = `The floor (${m2(v)}) is above P* (${m2(Pe)}), so it <b>binds</b>. Buyers take only ${q2(Qd)} but sellers offer ${q2(Qs)}: a <b>surplus of ${q2(Qs - Qd)}</b>. Surplus moves from consumers to producers; the gray triangle is deadweight loss.`;
      }
    } else if (mode === 'quota') {
      L.push({ p: [[v, 0], [v, YM]], c: 'a', l: 'Quota ' + q2(v), at: [v, YM], dx: 4, dy: 12 });
      if (v >= Qe) { eqShapes(); say = `The quota (${q2(v)}) is at or above Q* (${q2(Qe)}), so it <b>doesn't bind</b>.`; }
      else {
        const Q = v, Pb = Dp(Q), Pl = Sp(Q);
        out = { Pb, Ps: Pb, Q, CS: 0.5 * (a - Pb) * Q, PS: (Pb - c) * Q - d * Q * Q / 2, GOV: 0, DWL: 0.5 * (Pb - Pl) * (Qe - Q) };
        fill([[0, a], [Q, Pb], [0, Pb]], 'cs'); fill([[0, c], [Q, Pl], [Q, Pb], [0, Pb]], 'ps'); fill([[Q, Pb], [Qe, Pe], [Q, Pl]], 'dwl');
        G.push([Q, Pb, '', q2(Pb)], [Q, Pl, '', q2(Pl)], [Qe, Pe, 'Q* ' + q2(Qe), '']);
        rows.push(['Lowest price sellers would take for the last unit', m2(Pl)]);
        say = `Only ${q2(Q)} units can be sold, so buyers bid the price up to the <b>demand price at the quota: ${m2(Pb)}</b> (sellers would have accepted ${m2(Pl)}). This is not a shortage: the law caps sales. No tax revenue; the gray triangle is deadweight loss.`;
      }
    } else if (mode === 'tax') {
      const st2 = seg(c + v, d); if (st2) L.push({ p: st2, c: 's', d: 1, l: 'S + tax', at: st2[1], dx: -52, dy: -6 });
      const Q = Math.max(0, (a - c - v) / (b + d)), Pb = Dp(Q), Ps = Pb - v;
      out = { Pb, Ps, Q, CS: 0.5 * b * Q * Q, PS: 0.5 * d * Q * Q, GOV: v * Q, DWL: 0.5 * (Dp(Q) - Sp(Q)) * (Qe - Q) };
      fill([[0, a], [Q, Pb], [0, Pb]], 'cs'); fill([[0, c], [Q, Ps], [0, Ps]], 'ps'); fill([[0, Ps], [Q, Ps], [Q, Pb], [0, Pb]], 'rev'); fill([[Q, Pb], [Qe, Pe], [Q, Ps]], 'dwl');
      G.push([Q, Pb, q2(Q), q2(Pb)], [Q, Ps, '', q2(Ps)], [Qe, Pe, 'Q* ' + q2(Qe), '']);
      const cb = Pb - Pe, pb = Pe - Ps;
      rows.push(['Burden on buyers (P paid − P*)', `${m2(cb)}${v ? ` (${Math.round(cb / v * 100)}%)` : ''}`], ['Burden on sellers (P* − P kept)', `${m2(pb)}${v ? ` (${Math.round(pb / v * 100)}%)` : ''}`]);
      say = Q <= 0 ? `A ${m2(v)} tax is bigger than the gap between the top of demand and the bottom of supply, so <b>nothing trades</b>: all ${m2(CS0 + PS0)} of surplus is lost.` : `Show a tax by shifting supply <b>up</b> by ${m2(v)}. Quantity falls ${q2(Qe)} → ${q2(Q)}. Buyers pay ${m2(Pb)}, sellers keep ${m2(Ps)}. Revenue (green) = ${m2(v)} × ${q2(Q)} = ${m2(v * Q)}. ${cb > pb + 1e-9 ? 'Buyers carry more of it because demand is less elastic (steeper) than supply.' : cb < pb - 1e-9 ? 'Sellers carry more of it because supply is less elastic (steeper) than demand.' : 'Equal slopes split the burden evenly.'} Try changing the steepness sliders.`;
    } else if (mode === 'subsidy') {
      const ss = seg(c - v, d); if (ss) L.push({ p: ss, c: 's', d: 1, l: 'S − subsidy', at: ss[1], dx: -70, dy: 14 });
      const Q = (a - c + v) / (b + d), Pb = Dp(Q), Ps = Pb + v;
      out = { Pb, Ps, Q, CS: 0.5 * b * Q * Q, PS: 0.5 * d * Q * Q, GOV: -v * Q, DWL: 0.5 * v * (Q - Qe) };
      fill([[0, Pb], [Q, Pb], [Q, Ps], [0, Ps]], 'rev'); fill([[Qe, Pe], [Q, Ps], [Q, Pb]], 'dwl');
      G.push([Q, Ps, q2(Q), q2(Ps)], [Q, Pb, '', q2(Pb)], [Qe, Pe, 'Q* ' + q2(Qe), '']);
      say = `A subsidy is a reverse tax: shift supply <b>down</b> by ${m2(v)}. Quantity rises ${q2(Qe)} → ${q2(Q)}. Buyers pay ${m2(Pb)}, sellers receive ${m2(Ps)}. The government pays ${m2(v)} × ${q2(Q)} = ${m2(v * Q)} (green). Units past Q* cost more than they're worth: the gray triangle is deadweight loss.`;
    } else if (mode === 'trade' || mode === 'tariff') {
      const wp = mode === 'trade' ? v : w, T2 = mode === 'tariff' ? v : 0;
      hline(wp, 'World ' + m2(wp), 'k', true, mode === 'tariff' && wp < Pe ? 14 : -6);
      const Qdw = Math.max(0, (a - wp) / b), Qsw = Math.max(0, (wp - c) / d);
      if (mode === 'trade' || wp >= Pe) {
        const imp = wp < Pe;
        out = { Pb: wp, Ps: wp, Q: imp ? Qdw : Qsw, CS: 0.5 * (a - wp) * Qdw, PS: 0.5 * Math.max(0, wp - c) * Qsw, GOV: 0, DWL: 0 };
        fill([[0, a], [Qdw, wp], [0, wp]], 'cs'); if (Qsw > 0) fill([[0, c], [Qsw, wp], [0, wp]], 'ps');
        if (Math.abs(wp - Pe) > 1e-9) fill(imp ? [[Math.max(Qsw, 0), wp], [Qe, Pe], [Qdw, wp]] : [[Qdw, wp], [Qe, Pe], [Qsw, wp]], 'rev');
        G.push([Qdw, wp, 'Qd ' + q2(Qdw), ''], [Qsw, wp, 'Qs ' + q2(Qsw), ''], [Qe, Pe, '', 'P* ' + q2(Pe)]);
        const gain = out.CS + out.PS - CS0 - PS0;
        rows.push([imp ? 'Imports (Qd − Qs)' : 'Exports (Qs − Qd)', q2(Math.abs(Qdw - Qsw))], ['Gains from trade (green)', m2(gain)]);
        say = mode === 'tariff' ? `The world price (${m2(wp)}) is at or above P* (${m2(Pe)}), so this country wouldn't import. Lower the world price to see a tariff.` :
          imp ? `World price ${m2(wp)} is below the domestic price ${m2(Pe)}, so the country <b>imports</b> ${q2(Qdw - Qsw)} (buys ${q2(Qdw)}, makes ${q2(Qsw)}). Consumers gain a lot, domestic producers lose some, and total surplus rises by ${m2(gain)} (green).`
            : wp > Pe ? `World price ${m2(wp)} is above the domestic price ${m2(Pe)}, so the country <b>exports</b> ${q2(Qsw - Qdw)} (makes ${q2(Qsw)}, buys ${q2(Qdw)}). Producers gain a lot, consumers lose some, and total surplus rises by ${m2(gain)} (green).` : 'World price equals the domestic price: no trade.';
      } else {
        const Pt = wp + T2; hline(Math.min(Pt, Pe), 'World + tariff ' + m2(Math.min(Pt, Pe)), 'a');
        if (Pt >= Pe) {
          eqShapes(); out.DWL = (0.5 * (a - wp) * Qdw + 0.5 * Math.max(0, wp - c) * Qsw) - (CS0 + PS0);
          say = `World price + tariff (${m2(Pt)}) is at or above P* (${m2(Pe)}): the tariff is <b>prohibitive</b>, so imports stop and the market returns to the no-trade equilibrium. All the gains from trade (${m2(out.DWL)}) are lost.`;
        } else {
          const Qdt = (a - Pt) / b, Qst = Math.max(0, (Pt - c) / d), imp = Qdt - Qst;
          const dP = (c - wp) * (Qst - Qsw) + 0.5 * d * (Qst * Qst - Qsw * Qsw), dC = (a - wp) * (Qdw - Qdt) - 0.5 * b * (Qdw * Qdw - Qdt * Qdt);
          out = { Pb: Pt, Ps: Pt, Q: Qdt, CS: 0.5 * (a - Pt) * Qdt, PS: 0.5 * Math.max(0, Pt - c) * Qst, GOV: T2 * imp, DWL: dP + dC };
          fill([[0, a], [Qdt, Pt], [0, Pt]], 'cs'); if (Qst > 0) fill([[0, c], [Qst, Pt], [0, Pt]], 'ps');
          fill([[Qst, wp], [Qdt, wp], [Qdt, Pt], [Qst, Pt]], 'rev');
          fill([[Qsw, wp], [Qsw, Math.max(wp, Sp(Qsw))], [Qst, Pt], [Qst, wp]], 'dwl'); fill([[Qdt, Pt], [Qdw, wp], [Qdt, wp]], 'dwl');
          G.push([Qsw, wp, q2(Qsw), ''], [Qst, Pt, q2(Qst), ''], [Qdt, Pt, q2(Qdt), ''], [Qdw, wp, q2(Qdw), '']);
          rows.push(['Imports before → after', `${q2(Qdw - Qsw)} → ${q2(imp)}`], ['Domestic production before → after', `${q2(Qsw)} → ${q2(Qst)}`]);
          say = `The tariff raises the domestic price from ${m2(wp)} to <b>${m2(Pt)}</b> on every unit, imported or not. Domestic producers make more (${q2(Qsw)} → ${q2(Qst)}), consumers buy less (${q2(Qdw)} → ${q2(Qdt)}), and imports fall to ${q2(imp)}. Tariff revenue (green) = ${m2(T2)} × ${q2(imp)} = ${m2(T2 * imp)}. The two gray triangles are deadweight loss.`;
        }
      }
    } else if (mode === 'negext') {
      const ms = seg(c + v, d); if (ms) L.push({ p: ms, c: 'm', l: 'MSC', at: ms[1], dx: -34, dy: -6 });
      const Qo = Math.max(0, (a - c - v) / (b + d)), Po = Dp(Qo);
      out.DWL = 0.5 * v * (Qe - Qo);
      fill([[Qo, Po], [Qe, Sp(Qe) + v], [Qe, Pe]], 'dwl');
      G.push([Qo, Po, 'Q opt ' + q2(Qo), ''], [Qe, Pe, 'Q mkt ' + q2(Qe), '']);
      rows.push(['Socially optimal quantity', q2(Qo)], ['Overproduction', q2(Qe - Qo)], ['Fix', `a ${m2(v)} per-unit tax (or limit Q to ${q2(Qo)})`]);
      say = `Each unit hurts bystanders by ${m2(v)}, so marginal social cost (purple) sits ${m2(v)} above supply. The market stops at ${q2(Qe)}, but the best quantity is where MSC meets demand: ${q2(Qo)}. The market <b>overproduces</b> at too low a price; the gray triangle is deadweight loss. A ${m2(v)} tax would fix it.`;
    } else if (mode === 'posext') {
      const mb = seg(a + v, -b); if (mb) L.push({ p: mb, c: 'm', l: 'MSB', at: mb[1], dx: -34, dy: -6 });
      const Qo = (a + v - c) / (b + d);
      out.DWL = 0.5 * v * (Qo - Qe);
      fill([[Qe, Pe], [Qe, Dp(Qe) + v], [Qo, Sp(Qo)]], 'dwl');
      G.push([Qe, Pe, 'Q mkt ' + q2(Qe), ''], [Qo, Sp(Qo), 'Q opt ' + q2(Qo), '']);
      rows.push(['Socially optimal quantity', q2(Qo)], ['Underproduction', q2(Qo - Qe)], ['Fix', `a ${m2(v)} per-unit subsidy`]);
      say = `Each unit helps bystanders by ${m2(v)}, so marginal social benefit (purple) sits ${m2(v)} above demand. The market stops at ${q2(Qe)}, but the best quantity is where MSB meets supply: ${q2(Qo)}. The market <b>underproduces</b>; the gray triangle is deadweight loss. A ${m2(v)} subsidy would fix it.`;
    }
    const base = [['Price buyers pay', m2(out.Pb)], ['Price sellers receive', m2(out.Ps)], ['Quantity traded', q2(out.Q)]];
    const ext = mode === 'negext' || mode === 'posext';
    const money = ext ? [['Deadweight loss', m2(out.DWL)]] : [['Consumer surplus', m2(out.CS)], ['Producer surplus', m2(out.PS)], [out.GOV < 0 ? 'Government cost' : 'Government revenue', m2(Math.abs(out.GOV))], ['Deadweight loss', m2(out.DWL)], ['Total surplus (CS + PS + revenue − cost)', m2(out.CS + out.PS + out.GOV)]];
    return { out, say, rows: base.concat(money, rows), svg: window.G({ W: 380, H: 300, x: [0, XM], y: [0, YM], alt: 'Market graph', F, L, G, A, T }) };
  }
  return { MODES, PAR, DEF, LESSON, compute };
})();
