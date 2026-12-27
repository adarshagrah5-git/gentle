// Gentle — Clean Warm SVG Charts & Rings (no heavy chart dependencies)

export function renderWeeklyChartSvg(daysData, selectedIndex = 6) {
  const width = 620;
  const height = 210;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxMins = Math.max(
    180,
    ...daysData.map((d) => d.totals.totalMins)
  );
  const ceilH = Math.ceil(maxMins / 60) * 60;
  const slotW = innerW / daysData.length;
  const barW = Math.min(42, slotW * 0.56);

  const gridLines = [0, 0.5, 1].map((frac) => {
    const y = padT + innerH - innerH * frac;
    const label = `${Math.round((ceilH * frac) / 60)}h`;
    return `
      <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="4 4" />
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="var(--ink-muted)" font-size="11">${label}</text>
    `;
  }).join('');

  const bars = daysData.map((d, i) => {
    const cx = padL + slotW * i + slotW / 2;
    const x = cx - barW / 2;
    const workH = (d.totals.workMins / ceilH) * innerH;
    const commH = (d.totals.commMins / ceilH) * innerH;
    const leisureH = (d.totals.leisureMins / ceilH) * innerH;

    const yWork = padT + innerH - workH;
    const yComm = yWork - commH;
    const yLeisure = yComm - leisureH;
    const isSel = i === selectedIndex;

    return `
      <g class="chart-bar-group" data-day-idx="${i}" role="button" tabindex="0" aria-label="${d.label} ${Math.round(d.totals.totalMins)} minutes">
        ${isSel ? `<rect x="${x - 5}" y="${padT - 4}" width="${barW + 10}" height="${innerH + 8}" rx="12" fill="var(--clay-soft)" opacity="0.6" />` : ''}
        ${workH > 0 ? `<rect x="${x}" y="${yWork}" width="${barW}" height="${workH}" rx="4" fill="var(--sage)" opacity="${isSel ? '1' : '0.8'}" />` : ''}
        ${commH > 0 ? `<rect x="${x}" y="${yComm}" width="${barW}" height="${Math.max(commH - 1, 1)}" rx="3" fill="var(--sky)" opacity="${isSel ? '1' : '0.8'}" />` : ''}
        ${leisureH > 0 ? `<rect x="${x}" y="${yLeisure}" width="${barW}" height="${Math.max(leisureH - 1, 1)}" rx="6" fill="var(--clay)" opacity="${isSel ? '1' : '0.85'}" />` : ''}
        ${d.totals.breaksCount > 0 ? `<circle cx="${cx}" cy="${Math.max(padT + 4, yLeisure - 8)}" r="3.2" fill="var(--marigold)" />` : ''}
        <text x="${cx}" y="${height - 12}" text-anchor="middle" fill="${isSel ? 'var(--ink)' : 'var(--ink-muted)'}" font-size="11.5" font-weight="${isSel ? '700' : '500'}">${d.label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" aria-label="Weekly screen time pattern">
      ${gridLines}
      ${bars}
    </svg>
  `;
}

export function renderProgressRing(progress01, color = 'var(--clay)', size = 216, stroke = 11) {
  const r = (size - stroke * 2) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress01));
  const offset = c * (1 - clamped);
  return `
    <svg viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-tint)" stroke-width="${stroke}" />
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${offset}" style="transition: stroke-dashoffset 0.6s var(--ease);" />
    </svg>
  `;
}
