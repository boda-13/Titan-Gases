/* ================================================================
   TITAN GASES – Charts (SVG-based, no dependencies)
   ================================================================ */

/**
 * Area chart for weekly sales
 */
function areaChart(data) {
    const max = Math.max(...data.map(d => d[1]), 1);
    const points = data.map((d, i) => [20 + i * 62, 140 - (d[1] / max) * 110]);
    const line = points.map(p => p.join(',')).join(' ');
    const area = '20,140 ' + line + ' 392,140';
    const dots = points.map((p, i) =>
        `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#D6A85F"/>
     <text x="${p[0]}" y="162" text-anchor="middle" font-size="10" fill="#A8B0B8">${data[i][0]}</text>`
    ).join('');
    return `
    <svg viewBox="0 0 410 175" width="100%" class="chart-container">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#D6A85F" stop-opacity=".45"/>
          <stop offset="1" stop-color="#D6A85F" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="${area}" fill="url(#areaGrad)"/>
      <polyline points="${line}" fill="none" stroke="#D6A85F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      ${dots}
    </svg>
  `;
}

/**
 * Donut chart for inventory distribution
 */
function donutChart() {
    const gasKeys = Object.keys(DB.gases);
    const colors = ['#D6A85F', '#E7C98F', '#0B1420'];
    let total = 0;
    const segments = gasKeys.map(k => {
        const q = sumBy(DB.tanks.filter(t => t.gas === k), 'quantity');
        total += q;
        return [gasName(k), q, colors[gasKeys.indexOf(k) % 3]];
    });
    const circ = 2 * Math.PI * 40;
    let offset = 0;
    let paths = '';
    segments.forEach(s => {
        const dash = total ? (s[1] / total) * circ : 0;
        paths += `<circle cx="60" cy="60" r="40" fill="none" stroke="${s[2]}" stroke-width="16"
      stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;
        offset += dash;
    });
    const legend = segments.map(s =>
        `<span style="color:${s[2]}">●</span> ${s[0]} ${fmtDec(s[1] / 1000, 1)} طن`
    ).join(' · ');
    return `
    <svg viewBox="0 0 120 120" width="150" style="display:block;margin:auto">${paths}</svg>
    <p style="text-align:center;margin-top:10px;font-size:13px">${legend}</p>
  `;
}