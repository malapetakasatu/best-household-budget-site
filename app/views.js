// View Renderers for FinTrack Sovereign Single-Page Application
import { renderDonutChart, renderCashflowChart, renderDebtPayoffChart, renderProgressBar } from './charts.js';
import { formatMoney, calculateDebtPayoff } from './data.js';

export function renderDashboard(state) {
  const inflow = state.monthlyIncome;
  const totalSpent = state.categories.reduce((acc, c) => acc + c.spent, 0);
  const totalBudgeted = state.categories.reduce((acc, c) => acc + c.budgeted, 0);
  const savingsRate = ((state.realizedAllocation.savingsDebt / inflow) * 100).toFixed(1);

  // Category envelopes grouped by bucket
  const renderEnvelopes = (bucket, title, badgeClass) => {
    const list = state.categories.filter(c => c.bucket === bucket);
    const bucketBudgeted = list.reduce((a, b) => a + b.budgeted, 0);
    const bucketSpent = list.reduce((a, b) => a + b.spent, 0);
    const pct = Math.round((bucketSpent / bucketBudgeted) * 100);

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">
              <span>${title}</span>
              <span class="pill ${badgeClass}">${pct}% of Cap</span>
            </div>
            <div class="card-subtitle">${formatMoney(bucketSpent)} spent of ${formatMoney(bucketBudgeted)} budgeted</div>
          </div>
        </div>
        <div class="envelope-list">
          ${list.map(c => {
            const itemPct = Math.min(100, Math.round((c.spent / c.budgeted) * 100));
            const isFull = itemPct >= 100;
            const barColor = isFull ? '#EF4444' : itemPct > 85 ? '#F59E0B' : '#10B981';
            return `
              <div class="envelope-row">
                <div class="envelope-header">
                  <span class="envelope-name">${c.name}</span>
                  <span class="envelope-stats">${formatMoney(c.spent)} / ${formatMoney(c.budgeted)}</span>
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
      <div class="grid grid-cols-4" style="margin-bottom: 22px;">
        <div class="kpi-card kpi-inflow">
          <span class="kpi-label">Monthly Inflow</span>
          <span class="kpi-value">${formatMoney(inflow)}</span>
          <span class="kpi-meta"><span style="color: #10B981;">&bull;</span> 2 Verified Direct Deposits</span>
        </div>
        <div class="kpi-card kpi-outflow">
          <span class="kpi-label">Living Outflows</span>
          <span class="kpi-value">${formatMoney(state.realizedAllocation.needs + state.realizedAllocation.wants)}</span>
          <span class="kpi-meta">Needs + Wants (75.4%)</span>
        </div>
        <div class="kpi-card kpi-savings">
          <span class="kpi-label">Savings &amp; Debt</span>
          <span class="kpi-value">${formatMoney(state.realizedAllocation.savingsDebt)}</span>
          <span class="kpi-meta"><span style="color: #6366F1;">&bull;</span> ${savingsRate}% Savings Velocity</span>
        </div>
        <div class="kpi-card kpi-surplus">
          <span class="kpi-label">Unallocated Buffer</span>
          <span class="kpi-value">${formatMoney(state.realizedAllocation.remaining)}</span>
          <span class="kpi-meta"><span style="color: #06B6D4;">&bull;</span> Zero-Based Sovereign Balance</span>
        </div>
      </div>

      <!-- Main Visualizations Grid -->
      <div class="grid grid-cols-2" style="margin-bottom: 22px;">
        <!-- 50/30/20 Rule Analysis -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">50 / 30 / 20 Rule Allocation</h2>
              <p class="card-subtitle">Benchmark comparison against realized monthly distribution</p>
            </div>
            <span class="status-pill status-balanced">Ideal Distribution</span>
          </div>
          <div class="chart-container">
            ${renderDonutChart(state.realizedAllocation, inflow, 480, 240)}
          </div>
          <div class="grid grid-cols-3" style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);">
            <div style="text-align: center;">
              <div style="font-size: 11px; color: var(--text-muted);">NEEDS TARGET</div>
              <div style="font-size: 14px; font-weight: 700; color: #818CF8;">48.9% <span style="font-size: 11px; font-weight: normal; color: var(--text-dim);">(Cap 50%)</span></div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; color: var(--text-muted);">WANTS TARGET</div>
              <div style="font-size: 14px; font-weight: 700; color: #FBBF24;">26.6% <span style="font-size: 11px; font-weight: normal; color: var(--text-dim);">(Cap 30%)</span></div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; color: var(--text-muted);">SAVINGS &amp; DEBT</div>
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
            ${renderCashflowChart(state.historicalCashflow, 520, 240)}
          </div>
          <div style="margin-top: 14px; padding: 10px 14px; background: rgba(99, 102, 241, 0.08); border-radius: var(--radius-sm); border: 1px solid rgba(99, 102, 241, 0.2); font-size: 12px; color: #C7D2FE;">
            <strong>Household Trend:</strong> Operating expenses averaged <strong>$5,625/mo</strong> with total retained household savings exceeding <strong>$10,450</strong> over the past two quarters.
          </div>
        </div>
      </div>

      <!-- Envelope Categories Breakdown -->
      <div class="grid grid-cols-3" style="margin-bottom: 22px;">
        ${renderEnvelopes('needs', 'Essential Needs (50% Cap)', 'pill-needs')}
        ${renderEnvelopes('wants', 'Discretionary Wants (30% Cap)', 'pill-wants')}
        ${renderEnvelopes('savings', 'Savings & Debt Payoff (20%+)', 'pill-savings')}
      </div>

      <!-- Quick Executive Insights -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Sovereign Financial Health Insights</h2>
          <span class="status-pill status-balanced">A+ Prime Rating</span>
        </div>
        <div class="grid grid-cols-3">
          <div style="padding: 12px; background: var(--surface-card); border-radius: var(--radius-sm);">
            <div style="font-weight: 600; color: #10B981; margin-bottom: 4px;">Housing Ratio: 28.8%</div>
            <div style="font-size: 12px; color: var(--text-muted);">Mortgage ($2,150) sits safely under the standard 30% gross shelter ceiling, preserving discretionary flexibility.</div>
          </div>
          <div style="padding: 12px; background: var(--surface-card); border-radius: var(--radius-sm);">
            <div style="font-weight: 600; color: #6366F1; margin-bottom: 4px;">Emergency Coverage: 3.3 Mos</div>
            <div style="font-size: 12px; color: var(--text-muted);">$18,400 liquid reserve covers over 3 months of essential overhead ($5,620/mo), with full 6-month goal on track for 2028.</div>
          </div>
          <div style="padding: 12px; background: var(--surface-card); border-radius: var(--radius-sm);">
            <div style="font-weight: 600; color: #06B6D4; margin-bottom: 4px;">Snowball Multiplier: Active</div>
            <div style="font-size: 12px; color: var(--text-muted);">$100/mo extra allocation to Chase Sapphire (22.99% APR) will save $1,420 in interest and eliminate debt in 19 months.</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderLedger(state) {
  const txs = state.transactions;
  const totalInflow = txs.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const totalOutflow = txs.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);

  return `
    <div class="ledger-view">
      <!-- Ledger Controls Bar -->
      <div class="card" style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap;">
          <div style="display: flex; gap: 10px; flex: 1; max-width: 600px;">
            <input type="text" id="ledger-search" class="form-input" placeholder="Search payee, notes or category..." />
            <select id="ledger-category-filter" class="form-select" style="max-width: 200px;">
              <option value="all">All Envelopes</option>
              ${state.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              <option value="salary">Income / Salary</option>
            </select>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="font-size: 12px; color: var(--text-muted);">
              Inflow: <span style="color: #10B981; font-weight: 600;">${formatMoney(totalInflow)}</span> | Outflow: <span style="color: #EF4444; font-weight: 600;">${formatMoney(totalOutflow)}</span>
            </div>
            <button id="btn-open-add-tx" class="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>Add Transaction</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Transactions Table -->
      <div class="card" style="padding: 0; overflow: hidden;">
        <div class="table-container">
          <table class="data-table" id="transactions-table">
            <thead>
              <tr>
                <th style="width: 110px;">Date</th>
                <th>Payee / Description</th>
                <th style="width: 170px;">Envelope</th>
                <th style="width: 130px;">Method</th>
                <th class="col-numeric" style="width: 120px;">Amount</th>
                <th style="width: 100px; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody id="transactions-tbody">
              ${txs.map(tx => {
                const isIncome = tx.type === 'income';
                const amtFormatted = isIncome ? `+${formatMoney(tx.amount)}` : `-${formatMoney(tx.amount)}`;
                const amtColor = isIncome ? '#10B981' : '#F9FAFB';
                const statusPill = tx.status === 'cleared' ? 'pill-cleared' : 'pill-pending';
                const catObj = state.categories.find(c => c.id === tx.category);
                const catName = catObj ? catObj.name : tx.category === 'salary' ? 'Direct Income' : tx.category;

                return `
                  <tr data-category="${tx.category}" data-search="${(tx.payee + ' ' + catName).toLowerCase()}">
                    <td style="font-family: var(--font-mono); font-size: 12px; color: var(--text-muted);">${tx.date}</td>
                    <td style="font-weight: 600;">${tx.payee}</td>
                    <td><span class="pill pill-${catObj?.bucket || 'savings'}">${catName}</span></td>
                    <td style="color: var(--text-muted); font-size: 12px;">${tx.method}</td>
                    <td class="col-numeric" style="color: ${amtColor}; font-weight: 600;">${amtFormatted}</td>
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
  const currentExtra = state.extraSnowballMonthly ?? 100;
  const sim = calculateDebtPayoff(state.debts, currentExtra);
  const totalDebt = state.debts.reduce((a, b) => a + b.balance, 0);
  const totalMin = state.debts.reduce((a, b) => a + b.minPayment, 0);
  const blendedApr = (state.debts.reduce((acc, d) => acc + (d.balance * d.apr), 0) / totalDebt).toFixed(2);

  // Baseline scenario with zero extra payment for comparison
  const baselineSim = calculateDebtPayoff(state.debts, 0);
  const interestSaved = Math.max(0, baselineSim.snowball.totalInterest - sim.snowball.totalInterest);
  const monthsAccelerated = Math.max(0, baselineSim.snowball.months - sim.snowball.months);

  return `
    <div class="snowball-view">
      <!-- Header Banner & Summary -->
      <div class="grid grid-cols-4" style="margin-bottom: 22px;">
        <div class="kpi-card kpi-outflow">
          <span class="kpi-label">Total Outstanding Debt</span>
          <span class="kpi-value">${formatMoney(totalDebt)}</span>
          <span class="kpi-meta">3 Active Household Accounts</span>
        </div>
        <div class="kpi-card kpi-inflow">
          <span class="kpi-label">Blended Interest Rate</span>
          <span class="kpi-value">${blendedApr}%</span>
          <span class="kpi-meta">Weighted Annual APR</span>
        </div>
        <div class="kpi-card kpi-savings">
          <span class="kpi-label">Contractual Minimums</span>
          <span class="kpi-value">${formatMoney(totalMin)} / mo</span>
          <span class="kpi-meta">Baseline Debt Service</span>
        </div>
        <div class="kpi-card kpi-surplus">
          <span class="kpi-label">Total Interest Saved</span>
          <span class="kpi-value" style="color: #10B981;">+${formatMoney(interestSaved)}</span>
          <span class="kpi-meta">${monthsAccelerated} Months Saved vs Minimums</span>
        </div>
      </div>

      <!-- Interactive Simulator Card -->
      <div class="card" style="margin-bottom: 22px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Interactive Snowball Acceleration Control</h2>
            <p class="card-subtitle">Adjust surplus cashflow to test payoff speed and interest elimination</p>
          </div>
          <div style="font-size: 16px; font-weight: 700; color: #10B981; font-family: var(--font-mono);">
            Extra Monthly: <span id="snowball-slider-val">${formatMoney(currentExtra)}</span>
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
              <strong style="color: #F87171;">${formatMoney(sim.snowball.totalInterest)}</strong>
            </div>
          </div>

          <!-- Avalanche Strategy -->
          <div style="padding: 16px; background: rgba(6, 182, 212, 0.08); border-radius: var(--radius-md); border: 1px solid rgba(6, 182, 212, 0.25);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <h3 style="font-size: 15px; font-weight: 700; color: #06B6D4;">Mathematical Avalanche</h3>
              <span class="pill" style="background: rgba(6, 182, 212, 0.15); color: #06B6D4; border: 1px solid rgba(6, 182, 212, 0.3);">Max Optimization</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">Target highest interest rate first (22.99% Chase Card), minimizing lifetime interest payments to banks.</div>
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span>Debt-Free Timeline:</span>
              <strong style="color: #FFFFFF;">${sim.avalanche.months} Months</strong>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-top: 4px;">
              <span>Total Interest Paid:</span>
              <strong style="color: #38BDF8;">${formatMoney(sim.avalanche.totalInterest)}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Payoff Trajectory Chart -->
      <div class="card" style="margin-bottom: 22px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Comparative Debt Elimination Curves</h2>
            <p class="card-subtitle">Trajectory projection comparing Snowball vs Avalanche balance over time</p>
          </div>
        </div>
        <div class="chart-container">
          ${renderDebtPayoffChart(sim.snowball.history, sim.avalanche.history, 800, 240)}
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
                  <td style="font-weight: 600;">${debt.name}</td>
                  <td><span class="pill pill-needs">${debt.type}</span></td>
                  <td class="col-numeric" style="font-weight: 700; color: #F87171;">${formatMoney(debt.balance)}</td>
                  <td class="col-numeric" style="color: #FBBF24;">${debt.apr.toFixed(2)}%</td>
                  <td class="col-numeric">${formatMoney(debt.minPayment)}</td>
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
  return `
    <div class="goals-view">
      <div class="card" style="margin-bottom: 22px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Household Wealth Goals &amp; Capital Accumulation</h2>
            <p class="card-subtitle">Dedicated sinking funds and long-term sovereignty reserves</p>
          </div>
          <span class="status-pill status-balanced">3 Active Targets</span>
        </div>
        <p style="font-size: 13px; color: var(--text-muted); line-height: 1.6;">
          Each goal receives a disciplined monthly allocation directly from sovereign cashflow. Funds are quarantined from living expenses to prevent lifestyle creep and ensure capital availability.
        </p>
      </div>

      <div class="grid grid-cols-3">
        ${state.goals.map(goal => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const remaining = goal.targetAmount - goal.currentAmount;
          const monthsLeft = Math.ceil(remaining / goal.monthlyAllocation);

          return `
            <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                  <span class="pill pill-savings">${goal.category}</span>
                  <span style="font-size: 11px; color: var(--text-muted); font-family: var(--font-mono);">Target: ${goal.targetDate}</span>
                </div>
                <h3 style="font-size: 16px; font-weight: 700; color: #FFFFFF; margin-bottom: 6px;">${goal.name}</h3>
                <div style="font-size: 24px; font-weight: 700; color: #10B981; font-family: var(--font-mono); margin-bottom: 12px;">
                  ${formatMoney(goal.currentAmount)}
                  <span style="font-size: 13px; color: var(--text-muted); font-weight: normal;">/ ${formatMoney(goal.targetAmount)}</span>
                </div>
                ${renderProgressBar(pct, '#10B981')}
                <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-top: 8px;">
                  <span>${pct}% funded</span>
                  <span>${formatMoney(remaining)} to go</span>
                </div>
              </div>

              <div style="margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
                <div style="font-size: 12px; color: var(--text-muted);">
                  Allocation: <strong style="color: #F9FAFB;">${formatMoney(goal.monthlyAllocation)}/mo</strong>
                  <br>Est: <strong>${monthsLeft} months</strong>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="alert('Allocated ${formatMoney(goal.monthlyAllocation)} from monthly cashflow!')">
                  Fund Goal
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
  const inflow = state.monthlyIncome;
  const livingOutflows = state.realizedAllocation.needs + state.realizedAllocation.wants;
  const netOperatingSurplus = inflow - livingOutflows;

  return `
    <div class="statement-view">
      <div class="card" style="padding: 28px;">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid var(--border); padding-bottom: 16px; margin-bottom: 20px;">
          <div>
            <h1 style="font-size: 22px; font-weight: 800; color: #FFFFFF; letter-spacing: -0.02em;">HOUSEHOLD MONTHLY FINANCIAL STATEMENT</h1>
            <p style="font-size: 13px; color: var(--text-muted);">Reporting Entity: ${state.household.name} &bull; ${state.household.location}</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 14px; font-weight: 700; color: #A5B4FC;">PERIOD: ${state.household.month}</div>
            <div style="font-size: 11px; color: var(--emerald); font-weight: 600;">STATUS: AUDITED &bull; BALANCED</div>
          </div>
        </div>

        <!-- Section 1: Operating Cashflow -->
        <div style="margin-bottom: 24px;">
          <h2 style="font-size: 14px; font-weight: 700; color: #10B981; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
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
                  <td class="col-numeric" style="color: #10B981; font-weight: 600;">${formatMoney(i.amount)}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: 700; background: rgba(16, 185, 129, 0.05);">
                <td colspan="2">TOTAL HOUSEHOLD NET INFLOW</td>
                <td class="col-numeric" style="color: #10B981;">${formatMoney(inflow)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 2: Operating Outflows -->
        <div style="margin-bottom: 24px;">
          <h2 style="font-size: 14px; font-weight: 700; color: #EF4444; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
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
                const varColor = variance >= 0 ? '#10B981' : '#EF4444';
                return `
                  <tr>
                    <td>${c.name}</td>
                    <td><span class="pill pill-${c.bucket}">${c.bucket}</span></td>
                    <td class="col-numeric">${formatMoney(c.budgeted)}</td>
                    <td class="col-numeric">${formatMoney(c.spent)}</td>
                    <td class="col-numeric" style="color: ${varColor}; font-weight: 600;">${variance >= 0 ? '+' : ''}${formatMoney(variance)}</td>
                  </tr>
                `;
              }).join('')}
              <tr style="font-weight: 700; background: rgba(239, 68, 68, 0.05);">
                <td colspan="2">TOTAL OPERATING EXPENDITURES</td>
                <td class="col-numeric">${formatMoney(state.categories.filter(c => c.bucket !== 'savings').reduce((a,b)=>a+b.budgeted,0))}</td>
                <td class="col-numeric">${formatMoney(livingOutflows)}</td>
                <td class="col-numeric" style="color: #10B981;">+${formatMoney(state.categories.filter(c => c.bucket !== 'savings').reduce((a,b)=>a+b.budgeted - b.spent,0))}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 3: Net Cashflow & Capital Allocation -->
        <div style="margin-bottom: 24px;">
          <h2 style="font-size: 14px; font-weight: 700; color: #6366F1; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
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
                  <td class="col-numeric" style="color: #6366F1; font-weight: 600;">${formatMoney(c.spent)}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: 700; background: rgba(99, 102, 241, 0.08);">
                <td colspan="2">TOTAL CAPITAL ACCELERATION</td>
                <td class="col-numeric" style="color: #6366F1;">${formatMoney(state.realizedAllocation.savingsDebt)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 4: Household Balance Sheet -->
        <div>
          <h2 style="font-size: 14px; font-weight: 700; color: #06B6D4; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
            4. Sovereign Household Balance Sheet
          </h2>
          <div class="grid grid-cols-3">
            <div style="padding: 14px; background: var(--surface-card); border-radius: var(--radius-sm);">
              <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">TOTAL ASSETS</div>
              <div style="font-size: 20px; font-weight: 700; color: #10B981; font-family: var(--font-mono);">$157,300.00</div>
              <div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">Cash Reserves, Equity &amp; Vehicles</div>
            </div>
            <div style="padding: 14px; background: var(--surface-card); border-radius: var(--radius-sm);">
              <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">TOTAL LIABILITIES</div>
              <div style="font-size: 20px; font-weight: 700; color: #EF4444; font-family: var(--font-mono);">$34,500.00</div>
              <div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">Credit, Auto &amp; Student Loans</div>
            </div>
            <div style="padding: 14px; background: var(--surface-card); border-radius: var(--radius-sm);">
              <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">SOVEREIGN NET WORTH</div>
              <div style="font-size: 20px; font-weight: 700; color: #6366F1; font-family: var(--font-mono);">$122,800.00</div>
              <div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">+18.4% Year-over-Year Velocity</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
