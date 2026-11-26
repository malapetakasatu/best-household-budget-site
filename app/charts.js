// Pure Mathematical SVG Generator Functions for FinTrack Sovereign

/**
 * Calculates SVG arc path for a Donut chart wedge
 */
function createDonutArc(cx, cy, radius, innerRadius, startAngle, endAngle) {
  const rad = Math.PI / 180;
  // Prevent full circle 360 degeneracy
  const angleDiff = endAngle - startAngle;
  const clampedAngle = angleDiff >= 360 ? 359.99 : endAngle;

  const x1 = cx + radius * Math.cos((startAngle - 90) * rad);
  const y1 = cy + radius * Math.sin((startAngle - 90) * rad);
  const x2 = cx + radius * Math.cos((clampedAngle - 90) * rad);
  const y2 = cy + radius * Math.sin((clampedAngle - 90) * rad);

  const x3 = cx + innerRadius * Math.cos((clampedAngle - 90) * rad);
  const y3 = cy + innerRadius * Math.sin((clampedAngle - 90) * rad);
  const x4 = cx + innerRadius * Math.cos((startAngle - 90) * rad);
  const y4 = cy + innerRadius * Math.sin((startAngle - 90) * rad);

  const largeArcFlag = angleDiff > 180 ? 1 : 0;

  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Renders 50/30/20 Donut Chart with center label & legend
 */
export function renderDonutChart(allocation, total, width = 340, height = 260) {
  const cx = 130;
  const cy = 130;
  const radius = 95;
  const innerRadius = 65;

  const items = [
    { label: 'Needs (50%)', amount: allocation.needs, color: '#6366F1', targetPct: 50 },
    { label: 'Wants (30%)', amount: allocation.wants, color: '#F59E0B', targetPct: 30 },
    { label: 'Savings & Debt (20%)', amount: allocation.savingsDebt, color: '#10B981', targetPct: 20 },
  ];

  let currentAngle = 0;
  const wedges = items.map((item) => {
    const fraction = item.amount / total;
    const sweepAngle = fraction * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweepAngle;
    currentAngle += sweepAngle;
    const path = createDonutArc(cx, cy, radius, innerRadius, startAngle, endAngle);
    const pct = ((item.amount / total) * 100).toFixed(1);
    return { ...item, path, pct, startAngle, endAngle };
  });

  const legendYStart = 45;
  const legendItemsSvg = items.map((item, idx) => {
    const y = legendYStart + idx * 48;
    const pct = ((item.amount / total) * 100).toFixed(1);
    return `
      <g transform="translate(235, ${y})">
        <rect width="12" height="12" rx="3" fill="${item.color}" />
        <text x="20" y="10" fill="#F9FAFB" font-size="12" font-weight="600">${item.label}</text>
        <text x="20" y="25" fill="#9CA3AF" font-size="11" font-family="ui-monospace, monospace">$${item.amount.toLocaleString()} (${pct}%)</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="chart-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="donut-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000000" flood-opacity="0.3"/>
        </filter>
      </defs>
      <!-- Background subtle ring -->
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#1F2937" stroke-width="${radius - innerRadius}" />
      
      <!-- Wedges -->
      <g filter="url(#donut-shadow)">
        ${wedges.map(w => `
          <path d="${w.path}" fill="${w.color}" opacity="0.95">
            <title>${w.label}: $${w.amount.toLocaleString()} (${w.pct}%)</title>
          </path>
        `).join('')}
      </g>
      
      <!-- Center Circle Cutout Overlay -->
      <circle cx="${cx}" cy="${cy}" r="${innerRadius - 1}" fill="#111827" />
      
      <!-- Center Text -->
      <text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="#9CA3AF" font-size="10" font-weight="600" text-transform="uppercase" letter-spacing="1">TOTAL ALLOCATED</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="700" font-family="ui-monospace, monospace">$${total.toLocaleString()}</text>
      <text x="${cx}" y="${cy + 30}" text-anchor="middle" fill="#10B981" font-size="10" font-weight="600">100% ZERO-BASED</text>
      
      <!-- Legend -->
      ${legendItemsSvg}
    </svg>
  `;
}

/**
 * Dual SVG bar chart for 6 months cashflow comparison
 */
export function renderCashflowChart(history, width = 560, height = 230) {
  const padding = { top: 25, right: 20, bottom: 35, left: 55 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVal = 8500;
  const months = history.map(h => h.month);
  const n = months.length;
  const groupW = chartW / n;
  const barW = Math.max(12, Math.floor(groupW * 0.22));

  // Y-axis gridlines
  const yTicks = [0, 2500, 5000, 7500];
  const gridLines = yTicks.map(val => {
    const y = padding.top + chartH - (val / maxVal) * chartH;
    return `
      <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#374151" stroke-dasharray="3 3" opacity="0.6" />
      <text x="${padding.left - 8}" y="${y + 4}" fill="#9CA3AF" font-size="10" text-anchor="end" font-family="ui-monospace, monospace">$${val}</text>
    `;
  }).join('');

  // Bars for each month
  const barGroups = history.map((item, idx) => {
    const xGroupCenter = padding.left + idx * groupW + groupW / 2;
    
    // Income Bar
    const inH = (item.income / maxVal) * chartH;
    const inX = xGroupCenter - barW * 1.5 - 2;
    const inY = padding.top + chartH - inH;

    // Expense Bar
    const exH = (item.expenses / maxVal) * chartH;
    const exX = xGroupCenter - barW / 2;
    const exY = padding.top + chartH - exH;

    // Savings Bar
    const savH = (item.savings / maxVal) * chartH;
    const savX = xGroupCenter + barW * 0.5 + 2;
    const savY = padding.top + chartH - savH;

    return `
      <g class="bar-group">
        <!-- Inflow -->
        <rect x="${inX}" y="${inY}" width="${barW}" height="${inH}" rx="3" fill="#10B981">
          <title>${item.month} Inflow: $${item.income}</title>
        </rect>
        <!-- Outflow -->
        <rect x="${exX}" y="${exY}" width="${barW}" height="${exH}" rx="3" fill="#EF4444">
          <title>${item.month} Expenses: $${item.expenses}</title>
        </rect>
        <!-- Savings -->
        <rect x="${savX}" y="${savY}" width="${barW}" height="${savH}" rx="3" fill="#6366F1">
          <title>${item.month} Savings: $${item.savings}</title>
        </rect>
        <!-- X Label -->
        <text x="${xGroupCenter}" y="${height - 10}" fill="#9CA3AF" font-size="11" text-anchor="middle">${item.month}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="chart-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <!-- Grid -->
      ${gridLines}
      
      <!-- Bars -->
      ${barGroups}

      <!-- Axis base line -->
      <line x1="${padding.left}" y1="${padding.top + chartH}" x2="${width - padding.right}" y2="${padding.top + chartH}" stroke="#4B5563" />

      <!-- Top Legend -->
      <g transform="translate(${padding.left}, 12)">
        <rect x="0" y="0" width="10" height="10" rx="2" fill="#10B981" />
        <text x="14" y="9" fill="#D1D5DB" font-size="10">Income</text>
        <rect x="75" y="0" width="10" height="10" rx="2" fill="#EF4444" />
        <text x="89" y="9" fill="#D1D5DB" font-size="10">Expenses</text>
        <rect x="155" y="0" width="10" height="10" rx="2" fill="#6366F1" />
        <text x="169" y="9" fill="#D1D5DB" font-size="10">Savings</text>
      </g>
    </svg>
  `;
}

/**
 * Trajectory Curves for Snowball vs Avalanche over time
 */
export function renderDebtPayoffChart(snowballHistory, avalancheHistory, width = 560, height = 230) {
  const padding = { top: 25, right: 30, bottom: 35, left: 55 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxMonths = Math.max(snowballHistory.length, avalancheHistory.length, 36);
  const maxDebt = 36000;

  const getPoints = (hist) => hist.map((pt) => {
    const x = padding.left + (pt.month / maxMonths) * chartW;
    const y = padding.top + chartH - (pt.totalBalance / maxDebt) * chartH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const snowballPts = getPoints(snowballHistory);
  const avalanchePts = getPoints(avalancheHistory);

  // Y-axis grid
  const yTicks = [0, 10000, 20000, 30000];
  const gridLines = yTicks.map(val => {
    const y = padding.top + chartH - (val / maxDebt) * chartH;
    return `
      <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#374151" stroke-dasharray="3 3" opacity="0.6" />
      <text x="${padding.left - 8}" y="${y + 4}" fill="#9CA3AF" font-size="10" text-anchor="end" font-family="ui-monospace, monospace">$${val / 1000}k</text>
    `;
  }).join('');

  // X-axis ticks (every 12 months)
  const xTicks = [1, 12, 24, 36, 48].filter(m => m <= maxMonths);
  const xLabels = xTicks.map(m => {
    const x = padding.left + (m / maxMonths) * chartW;
    return `
      <line x1="${x}" y1="${padding.top + chartH}" x2="${x}" y2="${padding.top + chartH + 4}" stroke="#4B5563" />
      <text x="${x}" y="${height - 12}" fill="#9CA3AF" font-size="10" text-anchor="middle">Mo ${m}</text>
    `;
  }).join('');

  return `
    <svg class="chart-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <!-- Grid -->
      ${gridLines}
      ${xLabels}
      
      <!-- Axis lines -->
      <line x1="${padding.left}" y1="${padding.top + chartH}" x2="${width - padding.right}" y2="${padding.top + chartH}" stroke="#4B5563" />

      <!-- Avalanche Curve (Cyan) -->
      <polyline points="${avalanchePts.join(' ')}" fill="none" stroke="#06B6D4" stroke-width="2.5" stroke-linecap="round" />

      <!-- Snowball Curve (Emerald) -->
      <polyline points="${snowballPts.join(' ')}" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="4 2" />

      <!-- Legend -->
      <g transform="translate(${padding.left + 10}, 12)">
        <line x1="0" y1="5" x2="20" y2="5" stroke="#10B981" stroke-width="2.5" stroke-dasharray="4 2" />
        <circle cx="10" cy="5" r="3" fill="#10B981" />
        <text x="26" y="9" fill="#D1D5DB" font-size="11">Snowball (${snowballHistory.length} mos)</text>

        <line x1="160" y1="5" x2="180" y2="5" stroke="#06B6D4" stroke-width="2.5" />
        <circle cx="170" cy="5" r="3" fill="#06B6D4" />
        <text x="186" y="9" fill="#D1D5DB" font-size="11">Avalanche (${avalancheHistory.length} mos)</text>
      </g>
    </svg>
  `;
}

/**
 * Gradient progress bar
 */
export function renderProgressBar(percent, color = '#10B981') {
  const clamped = Math.min(100, Math.max(0, percent));
  return `
    <div class="progress-track">
      <div class="progress-fill" style="width: ${clamped}%; background-color: ${color};"></div>
    </div>
  `;
}
