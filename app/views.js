// View Renderers for FinTrack Sovereign Single-Page Application
// Modular pure ES Module with reactive HTML rendering

import { renderDonutChart, renderCashflowChart, renderDebtPayoffChart, renderRunwayMeter, renderProgressBar } from './charts.js';
import { formatMoney, calculateDebtPayoff, calculateRunway, CURRENCIES, BUDGET_PRESETS } from './data.js';

export function renderDashboard(state) {
  const cur = state.currency || 'USD';
  const curSymbol = CURRENCIES[cur]?.symbol || '$';
  const inflow = state.monthlyIncome;
  const livingOutflow = state.realizedAllocation.needs + state.realizedAllocation.wants;
  const capitalRetained = state.realizedAllocation.savingsDebt;
  const savingsRate = ((capitalRetained / inflow) * 100).toFixed(1);
  const runway = calculateRunway(state.household.liquidSavings, state.realizedAllocation.needs, livingOutflow);

  // Grouped category envelopes
  const renderEnvelopeGroup = (bucket, title, badgeClass) => {
    const list = state.categories.filter(c => c.bucket === bucket);
    const bucketBudgeted = list.reduce((a, b) => a + b.budgeted, 0);
    const bucketSpent = list.reduce((a, b) => a + b.spent, 0);
    const pct = bucketBudgeted > 0 ? Math.round((bucketSpent / bucketBudgeted) * 100) : 0;

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">
              <span>${title}</span>
              <span class="pill ${badgeClass}">${pct}% of Cap</span>
            </div>
            <div class="card-subtitle">${formatMoney(bucketSpent, cur)} spent of ${formatMoney(bucketBudgeted, cur)} budgeted</div>
          </div>
        </div>
        <div class="envelope-list">
          ${list.map(c => {
            const itemPct = Math.min(100, Math.round((c.spent / c.budgeted) * 100));
            const isFull = itemPct >= 100;
            const barColor = isFull ? '#F43F5E' : itemPct > 85 ? '#F59E0B' : '#10B981';
            return `
              <div class="envelope-row">
                <div class="envelope-header">
                  <span class="envelope-name">${c.name}</span>
                  <span class="envelope-stats">${formatMoney(c.spent, cur)} / ${formatMoney(c.budgeted, cur)}</span>
                </div>
                ${renderProgressBar(itemPct, barColor)}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  };

  return `
    <div class="dashboard-view">
      <!-- KPI Metric Row -->
      <div class="grid grid-cols-4" style="margin-bottom: 20px;">
        <div class="kpi-card kpi-inflow">
          <span class="kpi-label">Monthly Inflow</span>
          <span class="kpi-value">${formatMoney(inflow, cur)}</span>
          <span class="kpi-meta"><span style="color: #10B981;">&bull;</span> 2 Verified Deposits</span>
        </div>
        <div class="kpi-card kpi-outflow">
          <span class="kpi-label">Living Outflows</span>
          <span class="kpi-value">${formatMoney(livingOutflow, cur)}</span>
          <span class="kpi-meta">Needs + Wants (75.4%)</span>
        </div>
        <div class="kpi-card kpi-savings">
          <span class="kpi-label">Capital Retained</span>
          <span class="kpi-value">${formatMoney(capitalRetained, cur)}</span>
          <span class="kpi-meta"><span style="color: #6366F1;">&bull;</span> ${savingsRate}% Savings Velocity</span>
        </div>
        <div class="kpi-card kpi-surplus">
          <span class="kpi-label">Unallocated Buffer</span>
          <span class="kpi-value">${formatMoney(state.realizedAllocation.remaining, cur)}</span>
          <span class="kpi-meta"><span style="color: #06B6D4;">&bull;</span> Zero-Based Balanced</span>
        </div>
      </div>

      <!-- Main Visualizations Grid -->
      <div class="grid grid-cols-2" style="margin-bottom: 20px;">
        <!-- 50/30/20 Rule Analysis -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">50 / 30 / 20 Rule Allocation</h2>
              <p class="card-subtitle">Benchmark comparison against realized monthly distribution</p>
            </div>
            <div style="display: flex; gap: 6px;">
              <select id="budget-preset-select" class="form-select" style="font-size: 11px; padding: 4px 8px; width: auto;">
                <option value="standard" ${state.budgetPreset === 'standard' ? 'selected' : ''}>Standard 50/30/20</option>
                <option value="fire" ${state.budgetPreset === 'fire' ? 'selected' : ''}>FIRE 40/20/40</option>
                <option value="starter" ${state.budgetPreset === 'starter' ? 'selected' : ''}>Debt Focus 45/25/30</option>
              </select>
            </div>
          </div>
          <div class="chart-container">
            ${renderDonutChart(state.realizedAllocation, inflow, 460, 240, curSymbol)}
          </div>
          <div class="grid grid-cols-3" style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);">
            <div style="text-align: center;">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">NEEDS TARGET</div>
              <div style="font-size: 14px; font-weight: 700; color: #818CF8;">48.9% <span style="font-size: 11px; font-weight: normal; color: var(--text-dim);">(Cap 50%)</span></div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">WANTS TARGET</div>
              <div style="font-size: 14px; font-weight: 700; color: #FBBF24;">26.6% <span style="font-size: 11px; font-weight: normal; color: var(--text-dim);">(Cap 30%)</span></div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">SAVINGS &amp; DEBT</div>
              <div style="font-size: 14px; font-weight: 700; color: #34D399;">24.6% <span style="font-size: 11px; font-weight: normal; color: var(--text-dim);">(Min 20%)</span></div>
            </div>
          </div>
        </div>

        <!-- 6-Month Cashflow Trajectory -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">6-Month Cashflow Trajectory</h2>
              <p class="card-subtitle">Historical income, spending and capital retention</p>
            </div>
            <span class="status-pill status-balanced">Consistent Surplus</span>
          </div>
          <div class="chart-container">
            ${renderCashflowChart(state.historicalCashflow, 500, 240, curSymbol)}
          </div>
          <div style="margin-top: 14px; padding: 10px 14px; background: rgba(99, 102, 241, 0.08); border-radius: var(--radius-sm); border: 1px solid rgba(99, 102, 241, 0.2); font-size: 12px; color: #C7D2FE;">
            <strong>Household Trajectory:</strong> Living expenses averaged <strong>${formatMoney(5625, cur)}/mo</strong> with net retained savings exceeding <strong>${formatMoney(10450, cur)}</strong> over the past two quarters.
          </div>
        </div>
      </div>

      <!-- Emergency Runway & Sinking Funds Banner -->
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Sovereign Emergency Runway &amp; Safety Fortress</h2>
            <p class="card-subtitle">Liquid cash coverage against essential monthly household obligations</p>
          </div>
          <span class="status-pill status-balanced">${runway.grade} Prime Tier</span>
        </div>
        ${renderRunwayMeter(runway, 800, 110)}
      </div>

      <!-- Envelope Categories Breakdown -->
      <div class="grid grid-cols-3" style="margin-bottom: 20px;">
        ${renderEnvelopeGroup('needs', 'Essential Needs (50% Cap)', 'pill-needs')}
        ${renderEnvelopeGroup('wants', 'Discretionary Wants (30% Cap)', 'pill-wants')}
        ${renderEnvelopeGroup('savings', 'Savings & Sinking Funds (20%+)', 'pill-savings')}
      </div>

      <!-- Sovereign Financial Health Insights -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Sovereign Financial Health &amp; Strategy Levers</h2>
          <span class="status-pill status-balanced">Audited Healthy</span>
        </div>
        <div class="grid grid-cols-3">
          <div style="padding: 12px; background: var(--surface-card); border-radius: var(--radius-sm); border: 1px solid var(--border);">
            <div style="font-weight: 700; color: #10B981; margin-bottom: 4px;">Housing Shelter Ratio: 28.8%</div>
            <div style="font-size: 12px; color: var(--text-muted);">Mortgage ($2,150) sits safely under the standard 30% gross shelter ceiling, preserving discretionary family flexibility.</div>
          </div>
          <div style="padding: 12px; background: var(--surface-card); border-radius: var(--radius-sm); border: 1px solid var(--border);">
            <div style="font-weight: 700; color: #6366F1; margin-bottom: 4px;">Emergency Liquidity: ${runway.leanMonths} Mos</div>
            <div style="font-size: 12px; color: var(--text-muted);">${formatMoney(state.household.liquidSavings, cur)} liquid high-yield reserve covers over 5 months of core overhead ($3,640/mo), on track for 6-month goal.</div>
          </div>
          <div style="padding: 12px; background: var(--surface-card); border-radius: var(--radius-sm); border: 1px solid var(--border);">
            <div style="font-weight: 700; color: #06B6D4; margin-bottom: 4px;">Snowball Multiplier: Active</div>
            <div style="font-size: 12px; color: var(--text-muted);">$100/mo extra allocation to Chase Sapphire (22.99% APR) eliminates high-interest liability in 19 months.</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderLedger(state) {
  const cur = state.currency || 'USD';
  const txs = state.transactions;
  const totalInflow = txs.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const totalOutflow = txs.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);

  return `
    <div class="ledger-view">
      <!-- Ledger Controls Bar -->
      <div class="card" style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap;">
          <div style="display: flex; gap: 10px; flex: 1; max-width: 600px;">
            <input type="text" id="ledger-search" class="form-input" placeholder="Search payee, memo or category..." />
            <select id="ledger-category-filter" class="form-select" style="max-width: 220px;">
              <option value="all">All Category Envelopes</option>
              ${state.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              <option value="salary">Direct Income / Retainer</option>
            </select>
          </div>
          <div style="display: flex; align-items: center; gap: 14px;">
            <div style="font-size: 12px; color: var(--text-muted);">
              Inflow: <span style="color: #10B981; font-weight: 700;">${formatMoney(totalInflow, cur)}</span> | Outflow: <span style="color: #F43F5E; font-weight: 700;">${formatMoney(totalOutflow, cur)}</span>
            </div>
            <button id="btn-open-add-tx" class="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>Add Transaction</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Category Envelopes Quick Cards -->
      <div class="grid grid-cols-4" style="margin-bottom: 20px;">
        ${state.categories.slice(0, 4).map(c => {
          const pct = Math.min(100, Math.round((c.spent / c.budgeted) * 100));
          const remaining = Math.max(0, c.budgeted - c.spent);
          return `
            <div class="card" style="padding: 14px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-size: 13px; font-weight: 600; color: #FFFFFF;">${c.name.split(' ')[0]}</span>
                <span class="pill pill-${c.bucket}">${c.bucket}</span>
              </div>
              <div style="font-size: 18px; font-weight: 700; font-family: var(--font-mono); color: #F8FAFC; margin-bottom: 6px;">
                ${formatMoney(remaining, cur)} <span style="font-size: 11px; color: var(--text-muted); font-weight: normal;">left</span>
              </div>
              ${renderProgressBar(pct, pct > 90 ? '#F43F5E' : '#10B981')}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Transactions Table -->
      <div class="card" style="padding: 0; overflow: hidden;">
        <div class="table-container">
          <table class="data-table" id="transactions-table">
            <thead>
              <tr>
                <th style="width: 105px;">Date</th>
                <th>Payee / Memo</th>
                <th style="width: 180px;">Envelope</th>
                <th style="width: 130px;">Method</th>
                <th class="col-numeric" style="width: 120px;">Amount</th>
                <th style="width: 100px; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody id="transactions-tbody">
              ${txs.map(tx => {
                const isIncome = tx.type === 'income';
                const amtFormatted = isIncome ? `+${formatMoney(tx.amount, cur)}` : `-${formatMoney(tx.amount, cur)}`;
                const amtColor = isIncome ? '#10B981' : '#F8FAFC';
                const statusPill = tx.status === 'cleared' ? 'pill-cleared' : 'pill-pending';
                const catObj = state.categories.find(c => c.id === tx.category);
                const catName = catObj ? catObj.name : tx.category === 'salary' ? 'Direct Income' : tx.category;

                return `
                  <tr data-category="${tx.category}" data-search="${(tx.payee + ' ' + (tx.notes || '') + ' ' + catName).toLowerCase()}">
                    <td style="font-family: var(--font-mono); font-size: 12px; color: var(--text-muted);">${tx.date}</td>
                    <td>
                      <div style="font-weight: 600; color: #FFFFFF;">${tx.payee}</div>
                      ${tx.notes ? `<div style="font-size: 11px; color: var(--text-muted);">${tx.notes}</div>` : ''}
                    </td>
                    <td><span class="pill pill-${catObj?.bucket || 'savings'}">${catName}</span></td>
                    <td style="color: var(--text-muted); font-size: 12px;">${tx.method}</td>
                    <td class="col-numeric" style="color: ${amtColor}; font-weight: 700;">${amtFormatted}</td>
                    <td style="text-align: center;"><span class="pill ${statusPill}">${tx.status}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function renderSnowball(state) {
  const cur = state.currency || 'USD';
  const curSymbol = CURRENCIES[cur]?.symbol || '$';
  const currentExtra = state.extraSnowballMonthly ?? 100;
  const sim = calculateDebtPayoff(state.debts, currentExtra);
  const totalDebt = state.debts.reduce((a, b) => a + b.balance, 0);
  const totalMin = state.debts.reduce((a, b) => a + b.minPayment, 0);
  const blendedApr = (state.debts.reduce((acc, d) => acc + (d.balance * d.apr), 0) / totalDebt).toFixed(2);

  const baselineSim = calculateDebtPayoff(state.debts, 0);
  const interestSaved = Math.max(0, baselineSim.snowball.totalInterest - sim.snowball.totalInterest);
  const monthsAccelerated = Math.max(0, baselineSim.snowball.months - sim.snowball.months);

  return `
    <div class="snowball-view">
      <!-- Header Banner & Summary -->
      <div class="grid grid-cols-4" style="margin-bottom: 20px;">
        <div class="kpi-card kpi-outflow">
          <span class="kpi-label">Total Outstanding Debt</span>
          <span class="kpi-value">${formatMoney(totalDebt, cur)}</span>
          <span class="kpi-meta">3 Verified Active Accounts</span>
        </div>
        <div class="kpi-card kpi-inflow">
          <span class="kpi-label">Blended Interest Rate</span>
          <span class="kpi-value">${blendedApr}%</span>
          <span class="kpi-meta">Weighted Household APR</span>
        </div>
        <div class="kpi-card kpi-savings">
          <span class="kpi-label">Contractual Minimums</span>
          <span class="kpi-value">${formatMoney(totalMin, cur)} / mo</span>
          <span class="kpi-meta">Baseline Debt Service</span>
        </div>
        <div class="kpi-card kpi-surplus">
          <span class="kpi-label">Total Interest Saved</span>
          <span class="kpi-value" style="color: #10B981;">+${formatMoney(interestSaved, cur)}</span>
          <span class="kpi-meta">${monthsAccelerated} Months Saved vs Minimums</span>
        </div>
      </div>

      <!-- Interactive Simulator Card -->
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Interactive Snowball Acceleration Control</h2>
            <p class="card-subtitle">Adjust surplus cashflow to test payoff velocity and interest elimination</p>
          </div>
          <div style="font-size: 16px; font-weight: 700; color: #10B981; font-family: var(--font-mono);">
            Extra Monthly: <span id="snowball-slider-val">${formatMoney(currentExtra, cur)}</span>
          </div>
        </div>

        <div style="padding: 10px 0 20px;">
          <input type="range" id="snowball-slider" class="range-slider" min="0" max="1000" step="25" value="${currentExtra}" />
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); font-family: var(--font-mono);">
            <span>$0/mo (Minimums only)</span>
            <span>$250/mo</span>
            <span>$500/mo</span>
            <span>$750/mo</span>
            <span>$1,000/mo (Rapid Liquidation)</span>
          </div>
        </div>

        <div class="grid grid-cols-2" style="margin-top: 10px;">
          <!-- Snowball Strategy -->
          <div style="padding: 16px; background: rgba(16, 185, 129, 0.08); border-radius: var(--radius-md); border: 1px solid rgba(16, 185, 129, 0.25);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <h3 style="font-size: 15px; font-weight: 700; color: #10B981;">Dave Ramsey Debt Snowball</h3>
              <span class="pill pill-savings">Quick Psychology</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">Pay off lowest balance first ($4,200 Chase Card) for instant psychological victories and cashflow liberation.</div>
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span>Debt-Free Timeline:</span>
              <strong style="color: #FFFFFF;">${sim.snowball.months} Months</strong>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-top: 4px;">
              <span>Total Interest Paid:</span>
              <strong style="color: #F43F5E;">${formatMoney(sim.snowball.totalInterest, cur)}</strong>
            </div>
          </div>

          <!-- Avalanche Strategy -->
          <div style="padding: 16px; background: rgba(6, 182, 212, 0.08); border-radius: var(--radius-md); border: 1px solid rgba(6, 182, 212, 0.25);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <h3 style="font-size: 15px; font-weight: 700; color: #06B6D4;">Mathematical Avalanche</h3>
              <span class="pill" style="background: rgba(6, 182, 212, 0.15); color: #06B6D4; border: 1px solid rgba(6, 182, 212, 0.3);">Max Interest Saved</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">Target highest interest rate first (22.99% Chase Card), minimizing lifetime interest payments to banking institutions.</div>
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span>Debt-Free Timeline:</span>
              <strong style="color: #FFFFFF;">${sim.avalanche.months} Months</strong>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-top: 4px;">
              <span>Total Interest Paid:</span>
              <strong style="color: #38BDF8;">${formatMoney(sim.avalanche.totalInterest, cur)}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Payoff Trajectory Chart -->
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Comparative Debt Elimination Curves</h2>
            <p class="card-subtitle">Trajectory projection comparing Snowball vs Avalanche balance over time</p>
          </div>
        </div>
        <div class="chart-container">
          ${renderDebtPayoffChart(sim.snowball.history, sim.avalanche.history, 760, 240, curSymbol)}
        </div>
      </div>

      <!-- Itemized Liabilities Table -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Active Household Liabilities</h2>
          <span class="status-pill status-balanced">All Accounts Current</span>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Liability Name</th>
                <th>Classification</th>
                <th class="col-numeric">Current Balance</th>
                <th class="col-numeric">Interest Rate (APR)</th>
                <th class="col-numeric">Monthly Minimum</th>
                <th style="text-align: center;">Target Priority</th>
              </tr>
            </thead>
            <tbody>
              ${state.debts.map((debt, index) => `
                <tr>
                  <td style="font-weight: 600; color: #FFFFFF;">${debt.name}</td>
                  <td><span class="pill pill-needs">${debt.type}</span></td>
                  <td class="col-numeric" style="font-weight: 700; color: #F43F5E;">${formatMoney(debt.balance, cur)}</td>
                  <td class="col-numeric" style="color: #FBBF24;">${debt.apr.toFixed(2)}%</td>
                  <td class="col-numeric">${formatMoney(debt.minPayment, cur)}</td>
                  <td style="text-align: center;">
                    <span class="pill ${index === 0 ? 'pill-savings' : 'pill-wants'}">
                      Priority #${index + 1}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function renderGoals(state) {
  const cur = state.currency || 'USD';

  return `
    <div class="goals-view">
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Household Wealth Goals &amp; Dedicated Sinking Funds</h2>
            <p class="card-subtitle">Sinking funds and sovereign reserves quarantined from day-to-day spending</p>
          </div>
          <span class="status-pill status-balanced">4 Active Targets</span>
        </div>
        <p style="font-size: 13px; color: var(--text-muted); line-height: 1.6;">
          Each goal receives a disciplined monthly allocation directly from sovereign cashflow. Funds are quarantined in dedicated high-yield accounts (4.50% - 4.75% APY) to protect against lifestyle creep.
        </p>
      </div>

      <div class="grid grid-cols-2" style="margin-bottom: 20px;">
        ${(state.sinkingFunds || []).map(fund => {
          const pct = Math.min(100, Math.round((fund.current / fund.target) * 100));
          const remaining = Math.max(0, fund.target - fund.current);
          const monthsLeft = fund.monthly > 0 ? Math.ceil(remaining / fund.monthly) : 0;

          return `
            <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                  <span class="pill pill-savings">${fund.apy}% APY High-Yield</span>
                  <span style="font-size: 11px; color: var(--text-muted); font-family: var(--font-mono);">Target: ${fund.targetDate}</span>
                </div>
                <h3 style="font-size: 15px; font-weight: 700; color: #FFFFFF; margin-bottom: 6px;">${fund.name}</h3>
                <div style="font-size: 22px; font-weight: 800; color: #10B981; font-family: var(--font-mono); margin-bottom: 10px;">
                  ${formatMoney(fund.current, cur)}
                  <span style="font-size: 13px; color: var(--text-muted); font-weight: normal;">/ ${formatMoney(fund.target, cur)}</span>
                </div>
                ${renderProgressBar(pct, '#10B981')}
                <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-top: 8px;">
                  <span>${pct}% funded</span>
                  <span>${formatMoney(remaining, cur)} remaining</span>
                </div>
              </div>

              <div style="margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
                <div style="font-size: 12px; color: var(--text-muted);">
                  Allocation: <strong style="color: #F8FAFC;">${formatMoney(fund.monthly, cur)}/mo</strong>
                  &bull; Est: <strong>${monthsLeft} mos</strong>
                </div>
                <button class="btn btn-secondary btn-sm btn-fund-goal" data-id="${fund.id}" title="Quick deposit $50">
                  + Deposit $50
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderStatement(state) {
  const cur = state.currency || 'USD';
  const inflow = state.monthlyIncome;
  const livingOutflows = state.realizedAllocation.needs + state.realizedAllocation.wants;

  return `
    <div class="statement-view">
      <div class="card" style="padding: 24px;">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid var(--border); padding-bottom: 16px; margin-bottom: 20px;">
          <div>
            <h1 style="font-size: 20px; font-weight: 800; color: #FFFFFF; letter-spacing: -0.02em;">HOUSEHOLD MONTHLY FINANCIAL STATEMENT</h1>
            <p style="font-size: 13px; color: var(--text-muted);">Reporting Entity: ${state.household.name} &bull; ${state.household.location}</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 14px; font-weight: 700; color: #A5B4FC;">PERIOD: ${state.household.month}</div>
            <div style="font-size: 11px; color: var(--emerald); font-weight: 600;">STATUS: AUDITED &bull; BALANCED</div>
          </div>
        </div>

        <!-- Section 1: Operating Cashflow -->
        <div style="margin-bottom: 24px;">
          <h2 style="font-size: 13px; font-weight: 700; color: #10B981; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
            1. Operating Cash Inflow
          </h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>Income Stream</th>
                <th>Frequency</th>
                <th class="col-numeric">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${state.inflows.map(i => `
                <tr>
                  <td>${i.source}</td>
                  <td>${i.frequency}</td>
                  <td class="col-numeric" style="color: #10B981; font-weight: 700;">${formatMoney(i.amount, cur)}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: 700; background: rgba(16, 185, 129, 0.05);">
                <td colspan="2">TOTAL HOUSEHOLD NET INFLOW</td>
                <td class="col-numeric" style="color: #10B981;">${formatMoney(inflow, cur)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 2: Operating Outflows -->
        <div style="margin-bottom: 24px;">
          <h2 style="font-size: 13px; font-weight: 700; color: #F43F5E; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
            2. Household Operating Outflow (Needs &amp; Wants)
          </h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>Envelope Category</th>
                <th>Classification</th>
                <th class="col-numeric">Budgeted</th>
                <th class="col-numeric">Realized Spent</th>
                <th class="col-numeric">Variance</th>
              </tr>
            </thead>
            <tbody>
              ${state.categories.filter(c => c.bucket !== 'savings').map(c => {
                const variance = c.budgeted - c.spent;
                const varColor = variance >= 0 ? '#10B981' : '#F43F5E';
                return `
                  <tr>
                    <td>${c.name}</td>
                    <td><span class="pill pill-${c.bucket}">${c.bucket}</span></td>
                    <td class="col-numeric">${formatMoney(c.budgeted, cur)}</td>
                    <td class="col-numeric">${formatMoney(c.spent, cur)}</td>
                    <td class="col-numeric" style="color: ${varColor}; font-weight: 700;">${variance >= 0 ? '+' : ''}${formatMoney(variance, cur)}</td>
                  </tr>
                `;
              }).join('')}
              <tr style="font-weight: 700; background: rgba(244, 63, 94, 0.05);">
                <td colspan="2">TOTAL OPERATING EXPENDITURES</td>
                <td class="col-numeric">${formatMoney(state.categories.filter(c => c.bucket !== 'savings').reduce((a,b)=>a+b.budgeted,0), cur)}</td>
                <td class="col-numeric">${formatMoney(livingOutflows, cur)}</td>
                <td class="col-numeric" style="color: #10B981;">+${formatMoney(state.categories.filter(c => c.bucket !== 'savings').reduce((a,b)=>a+b.budgeted - b.spent,0), cur)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 3: Net Cashflow & Capital Allocation -->
        <div style="margin-bottom: 24px;">
          <h2 style="font-size: 13px; font-weight: 700; color: #6366F1; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
            3. Sovereign Capital Retained &amp; Debt Amortization
          </h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>Strategic Fund</th>
                <th>Objective</th>
                <th class="col-numeric">Allocated Amount</th>
              </tr>
            </thead>
            <tbody>
              ${state.categories.filter(c => c.bucket === 'savings').map(c => `
                <tr>
                  <td>${c.name}</td>
                  <td>Direct Wealth Accumulation</td>
                  <td class="col-numeric" style="color: #6366F1; font-weight: 700;">${formatMoney(c.spent, cur)}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: 700; background: rgba(99, 102, 241, 0.08);">
                <td colspan="2">TOTAL CAPITAL ACCELERATION</td>
                <td class="col-numeric" style="color: #6366F1;">${formatMoney(state.realizedAllocation.savingsDebt, cur)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 4: Household Balance Sheet -->
        <div>
          <h2 style="font-size: 13px; font-weight: 700; color: #06B6D4; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
            4. Sovereign Household Balance Sheet
          </h2>
          <div class="grid grid-cols-3">
            <div style="padding: 14px; background: var(--surface-card); border-radius: var(--radius-sm); border: 1px solid var(--border);">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">TOTAL HOUSEHOLD ASSETS</div>
              <div style="font-size: 20px; font-weight: 800; color: #10B981; font-family: var(--font-mono);">${formatMoney(157300, cur)}</div>
              <div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">Liquid Reserves, Real Estate Equity &amp; Vehicles</div>
            </div>
            <div style="padding: 14px; background: var(--surface-card); border-radius: var(--radius-sm); border: 1px solid var(--border);">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">TOTAL LIABILITIES</div>
              <div style="font-size: 20px; font-weight: 800; color: #F43F5E; font-family: var(--font-mono);">${formatMoney(34500, cur)}</div>
              <div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">Chase Card, Subaru Auto Loan &amp; Student Loan</div>
            </div>
            <div style="padding: 14px; background: var(--surface-card); border-radius: var(--radius-sm); border: 1px solid var(--border);">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">SOVEREIGN NET WORTH</div>
              <div style="font-size: 20px; font-weight: 800; color: #6366F1; font-family: var(--font-mono);">${formatMoney(122800, cur)}</div>
              <div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">+18.4% Year-over-Year Wealth Velocity</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
