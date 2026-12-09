/* Small SVG graph helper: data coordinates in, SVG string out. Used by lessons and the graph lab. */
window.G = (function () {
  /* keep axis tick labels from overlapping: spread a close pair apart, then shorten to the number, then drop */
  const wid = t => t.length * 5.9 + 1;
  const ext = k => { const w = wid(k.t); return k.an === 'end' ? [k.p + 3 - w, k.p + 3] : k.an === 'start' ? [k.p - 3, k.p - 3 + w] : [k.p - w / 2, k.p + w / 2]; };
  const short = t => t.replace(/^.*\s/, '');
  function ticksX(xt, W) {
    xt.sort((a, b) => a.p - b.p);
    const out = [];
    xt.forEach(c => {
      if (out.some(k => Math.abs(k.p - c.p) < 1 && k.t === c.t)) return;
      const prev = out[out.length - 1], pp = out[out.length - 2];
      const ok = (a, b) => !a || !b || ext(b)[0] >= ext(a)[1] + 3;
      if (ok(prev, c)) { out.push(c); return; }
      const sp = { p: prev.p, t: prev.t, an: 'end' }, sc = { p: c.p, t: c.t, an: 'start' };
      if (prev.an === 'middle' && ok(pp, sp) && ok(sp, sc)) { out[out.length - 1] = sp; out.push(sc); return; }
      const hp = { p: prev.p, t: short(prev.t), an: 'middle' }, hc = { p: c.p, t: short(c.t), an: 'middle' };
      if (ok(pp, hp) && ok(hp, hc)) { out[out.length - 1] = hp; out.push(hc); return; }
      if (ok(prev, hc)) out.push(hc);
    });
    return out.map(k => (ext(k)[1] > W - 1 ? { p: k.p, t: k.t, an: 'end' } : k));
  }
  function ticksY(yt) {
    yt.sort((a, b) => a.p - b.p);
    const out = [];
    yt.forEach(c => { const prev = out[out.length - 1]; if (!prev || c.p - prev.p >= 9) out.push(c); });
    return out;
  }
  function G(s) {
    const W = s.W || 340, H = s.H || 236, L = 38, R = 18, T = 14, B = 30;
    const [x0, x1] = s.x, [y0, y1] = s.y;
    const X = v => +(L + (v - x0) / (x1 - x0) * (W - L - R)).toFixed(1);
    const Y = v => +(H - B - (v - y0) / (y1 - y0) * (H - T - B)).toFixed(1);
    const P = p => p.map(q => X(q[0]) + ',' + Y(q[1])).join(' ');
    let o = `<svg viewBox="0 0 ${W} ${H}" class="gr" role="img" aria-label="${s.alt || 'graph'}">`;
    o += `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ahd"/></marker></defs>`;
    (s.F || []).forEach(f => { o += `<polygon points="${P(f.p)}" class="f-${f.c}"/>`; });
    const xt = [], yt = [];
    (s.G || []).forEach(g => {
      const [gx, gy, xl, yl] = g;
      o += `<polyline points="${X(gx)},${Y(y0)} ${X(gx)},${Y(gy)} ${X(x0)},${Y(gy)}" class="gd"/>`;
      if (xl !== undefined && xl !== '') xt.push({ p: X(gx), t: String(xl), an: 'middle' });
      if (yl !== undefined && yl !== '') yt.push({ p: Y(gy), t: String(yl) });
    });
    o += ticksX(xt, W).map(k => `<text x="${k.p + (k.an === 'end' ? 3 : k.an === 'start' ? -3 : 0)}" y="${H - B + 14}" class="tk" text-anchor="${k.an}">${k.t}</text>`).join('');
    o += ticksY(yt).map(k => `<text x="${L - 4}" y="${k.p + 4}" class="tk" text-anchor="end">${k.t}</text>`).join('');
    o += `<path d="M${L},${T - 6} V${H - B} H${W - R + 8}" class="ax"/>`;
    o += `<text x="${W - R + 6}" y="${H - 6}" class="axl" text-anchor="end">${s.xl || 'Quantity'}</text>`;
    o += `<text x="12" y="${(T + H - B) / 2}" class="axl" text-anchor="middle" transform="rotate(-90 12 ${(T + H - B) / 2})">${s.yl || 'Price'}</text>`;
    (s.L || []).forEach(l => {
      o += `<polyline points="${P(l.p)}" class="ln l-${l.c}${l.d ? ' ds' : ''}"${l.w ? ` style="stroke-width:${l.w}"` : ''}/>`;
      if (l.l) { const a = l.at || l.p[l.p.length - 1]; o += `<text x="${X(a[0]) + (l.dx ?? 4)}" y="${Y(a[1]) + (l.dy ?? 4)}" class="lb t-${l.c}" text-anchor="${l.an || 'start'}">${l.l}</text>`; }
    });
    (s.A || []).forEach(a => { o += `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(a[2])}" y2="${Y(a[3])}" class="ar"${a[4] ? ' marker-start="url(#ah)"' : ''} marker-end="url(#ah)"/>`; });
    (s.D || []).forEach(d => { o += `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="3.6" class="dot"/>`; });
    (s.T || []).forEach(t => { o += `<text x="${X(t[0])}" y="${Y(t[1])}" class="tx ${t[3] || ''}" text-anchor="${t[4] || 'middle'}">${t[2]}</text>`; });
    return o + '</svg>';
  }
  return G;
})();
