// FinTrack Sovereign Data & Financial Calculation Engine
// Clean modular vanilla ES Module

export const CURRENCIES = {
  USD: { symbol: '$', rate: 1.0, locale: 'en-US', code: 'USD' },
  EUR: { symbol: '€', rate: 0.92, locale: 'de-DE', code: 'EUR' },
  GBP: { symbol: '£', rate: 0.79, locale: 'en-GB', code: 'GBP' },
  IDR: { symbol: 'Rp', rate: 15800, locale: 'id-ID', code: 'IDR' },
};

export const BUDGET_PRESETS = {
  standard: { name: 'Standard 50/30/20', needsPct: 50, wantsPct: 30, savingsPct: 20 },
  fire: { name: 'Aggressive FIRE (40/20/40)', needsPct: 40, wantsPct: 20, savingsPct: 40 },
  starter: { name: 'Debt Payoff Focus (45/25/30)', needsPct: 45, wantsPct: 25, savingsPct: 30 },
};

export const INITIAL_STATE = {
  currency: 'USD',
  budgetPreset: 'standard',
  household: {
    name: 'The Miller Family',
    location: 'Portland, OR',
    members: 3,
    month: 'November 2026',
    liquidSavings: 18400.00,
    annualGrossIncome: 118000.00,
  },
  monthlyIncome: 7450.00,
  inflows: [
    { id: 'in_1', source: 'Primary Salary (Staff Systems Engineer)', amount: 5250.00, frequency: 'Semi-Monthly Direct Deposit', depositDay: 1 },
    { id: 'in_2', source: 'Partner Retainer (UX & Brand Consultant)', amount: 2200.00, frequency: 'Monthly Client Retainer', depositDay: 15 },
  ],
  targets503020: {
    needs: 3725.00, // 50%
    wants: 2235.00, // 30%
    savingsDebt: 1490.00, // 20%
  },
  realizedAllocation: {
    needs: 3640.00, // 48.9%
    wants: 1980.00, // 26.6%
    savingsDebt: 1830.00, // 24.6%
    remaining: 0.00, // Zero-based balanced
  },
  categories: [
    // Essential Needs (50% target)
    { id: 'mortgage', name: 'Mortgage & Property Escrow', bucket: 'needs', budgeted: 2150.00, spent: 2150.00, icon: 'home', rollover: 0.00 },
    { id: 'utilities', name: 'Utilities & Gigabit Fiber', bucket: 'needs', budgeted: 380.00, spent: 365.00, icon: 'zap', rollover: 15.00 },
    { id: 'groceries', name: 'Groceries & Whole Foods', bucket: 'needs', budgeted: 720.00, spent: 695.00, icon: 'shopping-cart', rollover: 25.00 },
    { id: 'healthcare', name: 'Health Insurance & FSA', bucket: 'needs', budgeted: 390.00, spent: 350.00, icon: 'activity', rollover: 40.00 },
    { id: 'transportation', name: 'EV Charging & Auto Fuel', bucket: 'needs', budgeted: 280.00, spent: 260.00, icon: 'truck', rollover: 20.00 },
    { id: 'childcare', name: 'Preschool & Early Learning', bucket: 'needs', budgeted: 420.00, spent: 420.00, icon: 'smile', rollover: 0.00 },
    
    // Discretionary Wants (30% target)
    { id: 'dining', name: 'Dining, Bistro & Specialty Coffee', bucket: 'wants', budgeted: 450.00, spent: 420.00, icon: 'coffee', rollover: 30.00 },
    { id: 'entertainment', name: 'Media Subscriptions & Family Arts', bucket: 'wants', budgeted: 180.00, spent: 165.00, icon: 'film', rollover: 15.00 },
    { id: 'personal', name: 'Apparel & Tech Gear', bucket: 'wants', budgeted: 350.00, spent: 310.00, icon: 'user', rollover: 40.00 },
    { id: 'petcare', name: 'Pet Care, Nutrition & Vet', bucket: 'wants', budgeted: 140.00, spent: 135.00, icon: 'heart', rollover: 5.00 },
    
    // Sinking Funds & Capital Acceleration (20%+ target)
    { id: 'vacation_fund', name: 'Pacific Northwest Sinking Fund', bucket: 'savings', budgeted: 440.00, spent: 440.00, icon: 'sun', rollover: 0.00 },
    { id: 'emergency_fund', name: 'High-Yield Emergency Vault', bucket: 'savings', budgeted: 650.00, spent: 650.00, icon: 'shield', rollover: 0.00 },
    { id: 'debt_payoff', name: 'Debt Snowball Acceleration', bucket: 'savings', budgeted: 740.00, spent: 740.00, icon: 'trending-down', rollover: 0.00 },
  ],
  sinkingFunds: [
    { id: 'sf_emergency', name: 'High-Yield Emergency Reserve', target: 25000.00, current: 18400.00, monthly: 650.00, targetDate: '2027-09-30', apy: 4.75 },
    { id: 'sf_auto', name: 'Auto Maintenance & Tires', target: 2500.00, current: 1850.00, monthly: 200.00, targetDate: '2027-03-31', apy: 4.50 },
    { id: 'sf_home', name: 'Heat Pump & Solar Upgrade', target: 8000.00, current: 3200.00, monthly: 400.00, targetDate: '2027-11-30', apy: 4.50 },
    { id: 'sf_vacation', name: 'Summer Coastal Family Retreat', target: 4000.00, current: 2600.00, monthly: 440.00, targetDate: '2027-06-30', apy: 4.50 },
  ],
  debts: [
    {
      id: 'cc_chase',
      name: 'Chase Sapphire Preferred',
      type: 'Credit Card',
      balance: 4200.00,
      apr: 22.99,
      minPayment: 120.00,
      issuer: 'JPMorgan Chase',
      priorityRank: 1,
    },
    {
      id: 'auto_subaru',
      name: 'Subaru Outback Auto Loan',
      type: 'Auto Loan',
      balance: 11800.00,
      apr: 6.49,
      minPayment: 310.00,
      issuer: 'Chase Auto Finance',
      priorityRank: 2,
    },
    {
      id: 'student_mohela',
      name: 'MOHELA Federal Student Loan',
      type: 'Student Loan',
      balance: 18500.00,
      apr: 4.85,
      minPayment: 210.00,
      issuer: 'US Dept of Education',
      priorityRank: 3,
    },
  ],
  goals: [
    {
      id: 'goal_emergency',
      name: '6-Month Emergency Runway',
      targetAmount: 25000.00,
      currentAmount: 18400.00,
      targetDate: '2027-09-30',
      monthlyAllocation: 650.00,
      category: 'Safety Net',
      status: 'On Track',
    },
    {
      id: 'goal_vacation',
      name: 'Pacific Northwest Coastal Tour',
      targetAmount: 4000.00,
      currentAmount: 2600.00,
      targetDate: '2027-06-30',
      monthlyAllocation: 440.00,
      category: 'Family Life',
      status: 'On Track',
    },
    {
      id: 'goal_home',
      name: 'Heat Pump & Solar Energy Installation',
      targetAmount: 8000.00,
      currentAmount: 3200.00,
      targetDate: '2027-11-30',
      monthlyAllocation: 400.00,
      category: 'Capital Asset',
      status: 'Accelerating',
    },
  ],
  historicalCashflow: [
    { month: 'Jun 2026', income: 7200, expenses: 5600, savings: 1600, rate: 22.2 },
    { month: 'Jul 2026', income: 7200, expenses: 5520, savings: 1680, rate: 23.3 },
    { month: 'Aug 2026', income: 7450, expenses: 5780, savings: 1670, rate: 22.4 },
    { month: 'Sep 2026', income: 7450, expenses: 5690, savings: 1760, rate: 23.6 },
    { month: 'Oct 2026', income: 7450, expenses: 5540, savings: 1910, rate: 25.6 },
    { month: 'Nov 2026', income: 7450, expenses: 5620, savings: 1830, rate: 24.6 },
  ],
  transactions: [
    { id: 'tx_01', date: '2026-11-01', payee: 'Pacific Northwest Lending', category: 'mortgage', amount: 2150.00, type: 'expense', method: 'ACH Direct', status: 'cleared', notes: 'Monthly mortgage P&I + escrow' },
    { id: 'tx_02', date: '2026-11-01', payee: 'Apex Software Engineering Inc.', category: 'salary', amount: 5250.00, type: 'income', method: 'Direct Deposit', status: 'cleared', notes: 'Primary payroll net after 401(k)' },
    { id: 'tx_03', date: '2026-11-02', payee: 'Little Sprouts Early Learning', category: 'childcare', amount: 420.00, type: 'expense', method: 'ACH Direct', status: 'cleared', notes: 'Full-time preschool tuition' },
    { id: 'tx_04', date: '2026-11-03', payee: "Trader Joe's Northwest", category: 'groceries', amount: 184.20, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Weekly pantry restocking' },
    { id: 'tx_05', date: '2026-11-04', payee: 'Portland General Electric', category: 'utilities', amount: 142.50, type: 'expense', method: 'Autopay', status: 'cleared', notes: 'Clean renewable wind plan' },
    { id: 'tx_06', date: '2026-11-05', payee: 'Shell Mobility EV Supercharger', category: 'transportation', amount: 62.40, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Subaru fast charge session' },
    { id: 'tx_07', date: '2026-11-06', payee: 'Blue Star Artisanal Coffee', category: 'dining', amount: 28.50, type: 'expense', method: 'Credit Card', status: 'cleared', notes: 'Family weekend breakfast' },
    { id: 'tx_08', date: '2026-11-08', payee: 'Kaiser Permanente Medical Co-pay', category: 'healthcare', amount: 45.00, type: 'expense', method: 'FSA Debit', status: 'cleared', notes: 'Annual pediatric checkup' },
    { id: 'tx_09', date: '2026-11-09', payee: 'Healthy Paws Veterinary Hospital', category: 'petcare', amount: 85.00, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Golden Retriever immunizations' },
    { id: 'tx_10', date: '2026-11-10', payee: 'New Seasons Organic Market', category: 'groceries', amount: 176.30, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Fresh produce & dairy' },
    { id: 'tx_11', date: '2026-11-11', payee: 'Netflix & Spotify Family Bundle', category: 'entertainment', amount: 34.99, type: 'expense', method: 'Credit Card', status: 'cleared', notes: 'Digital household subscriptions' },
    { id: 'tx_12', date: '2026-11-12', payee: 'Portland Water Bureau & Sewer', category: 'utilities', amount: 112.50, type: 'expense', method: 'Autopay', status: 'cleared', notes: 'Municipal bi-monthly utility' },
    { id: 'tx_13', date: '2026-11-14', payee: 'Screen Door Pearl District', category: 'dining', amount: 142.00, type: 'expense', method: 'Credit Card', status: 'cleared', notes: 'Family anniversary celebration' },
    { id: 'tx_14', date: '2026-11-15', payee: 'Studio V Design Consultancy', category: 'salary', amount: 2200.00, type: 'income', method: 'Direct Deposit', status: 'cleared', notes: 'Design retainer deposit' },
    { id: 'tx_15', date: '2026-11-15', payee: 'CenturyLink Quantum Gigabit Fiber', category: 'utilities', amount: 110.00, type: 'expense', method: 'Autopay', status: 'cleared', notes: '940 Mbps symmetrical broadband' },
    { id: 'tx_16', date: '2026-11-16', payee: 'REI Co-op Outdoor Equipment', category: 'personal', amount: 148.00, type: 'expense', method: 'Credit Card', status: 'cleared', notes: 'Winter rainwear & thermal boots' },
    { id: 'tx_17', date: '2026-11-17', payee: 'WinCo Foods Bulk Supply', category: 'groceries', amount: 198.50, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Staples, oats & bulk grains' },
    { id: 'tx_18', date: '2026-11-18', payee: 'Chewy Pet Supply Co.', category: 'petcare', amount: 50.00, type: 'expense', method: 'Autopay', status: 'cleared', notes: 'High-protein organic canine food' },
    { id: 'tx_19', date: '2026-11-19', payee: 'TriMet Regional Transit Pass', category: 'transportation', amount: 98.00, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Light rail commuter pass' },
    { id: 'tx_20', date: '2026-11-20', payee: 'Walgreens Specialty Pharmacy', category: 'healthcare', amount: 305.00, type: 'expense', method: 'FSA Debit', status: 'cleared', notes: '90-day maintenance Rx prescription' },
    { id: 'tx_21', date: '2026-11-21', payee: 'Cinema 21 Independent Theater', category: 'entertainment', amount: 52.00, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Weekend animated matinee tickets' },
    { id: 'tx_22', date: '2026-11-22', payee: 'Tigard Local Farmers Market', category: 'groceries', amount: 136.00, type: 'expense', method: 'Cash / Venmo', status: 'cleared', notes: 'Locally grown organic honey & fruits' },
    { id: 'tx_23', date: '2026-11-23', payee: "Nong's Khao Man Gai Kitchen", category: 'dining', amount: 68.00, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Family takeout dinner' },
    { id: 'tx_24', date: '2026-11-24', payee: 'Nordstrom Rack Essential Wardrobe', category: 'personal', amount: 162.00, type: 'expense', method: 'Credit Card', status: 'cleared', notes: 'Children winter coats' },
    { id: 'tx_25', date: '2026-11-25', payee: 'Shell Mobility Chevron Station', category: 'transportation', amount: 99.60, type: 'expense', method: 'Visa Debit', status: 'cleared', notes: 'Subaru highway fuel' },
    { id: 'tx_26', date: '2026-11-26', payee: 'Audible & Kindle Audiobooks', category: 'entertainment', amount: 78.01, type: 'expense', method: 'Credit Card', status: 'cleared', notes: 'Educational children audiobooks' },
  ],
  extraSnowballMonthly: 100.00,
  selectedDebtStrategy: 'snowball', // 'snowball' or 'avalanche'
};

// Simulation engine for Debt Payoff (Snowball vs Avalanche)
export function calculateDebtPayoff(debts, extraMonthly = 100) {
  const runStrategy = (strategyDebts, sortFn) => {
    let items = strategyDebts.map(d => ({ ...d }));
    let month = 0;
    let totalInterestPaid = 0;
    let history = [];
    const MAX_MONTHS = 240;

    let initialTotal = items.reduce((acc, d) => acc + d.balance, 0);
    history.push({ month: 0, totalBalance: Math.round(initialTotal) });

    while (items.some(d => d.balance > 0.01) && month < MAX_MONTHS) {
      month++;

      // Monthly interest accrual
      items.forEach(d => {
        if (d.balance > 0) {
          let monthlyRate = (d.apr / 100) / 12;
          let interest = d.balance * monthlyRate;
          totalInterestPaid += interest;
          d.balance += interest;
        }
      });

      // Pay minimums
      let freedUpPayments = 0;
      items.forEach(d => {
        if (d.balance > 0) {
          let payment = Math.min(d.balance, d.minPayment);
          d.balance -= payment;
        }
      });

      // Active remaining debts
      let activeDebts = items.filter(d => d.balance > 0.01).sort(sortFn);

      // Extra payment + rolled over payments from cleared debts
      let availableExtra = extraMonthly;
      for (let target of activeDebts) {
        if (availableExtra <= 0) break;
        let payment = Math.min(target.balance, availableExtra);
        target.balance -= payment;
        availableExtra -= payment;
      }

      let currentTotal = items.reduce((acc, d) => acc + Math.max(0, d.balance), 0);
      history.push({ month, totalBalance: Math.round(currentTotal) });
    }

    return {
      months: month,
      totalInterest: Math.round(totalInterestPaid),
      history,
    };
  };

  // Snowball: lowest balance first (quick wins)
  const snowballResult = runStrategy(debts, (a, b) => a.balance - b.balance);

  // Avalanche: highest APR first (math optimal)
  const avalancheResult = runStrategy(debts, (a, b) => b.apr - a.apr);

  return {
    snowball: snowballResult,
    avalanche: avalancheResult,
    extraMonthly,
  };
}

// Emergency Runway Calculation
export function calculateRunway(liquidSavings, monthlyNeeds, monthlyTotal) {
  const leanMonths = monthlyNeeds > 0 ? (liquidSavings / monthlyNeeds) : 0;
  const fullMonths = monthlyTotal > 0 ? (liquidSavings / monthlyTotal) : 0;
  
  // Health grade
  let grade = 'A+';
  let status = 'Sovereign Fortress';
  if (fullMonths < 3) {
    grade = 'B';
    status = 'Building Baseline';
  } else if (fullMonths < 6) {
    grade = 'A';
    status = 'Comfortable Coverage';
  }

  return {
    leanMonths: Number(leanMonths.toFixed(1)),
    fullMonths: Number(fullMonths.toFixed(1)),
    grade,
    status,
    target3Months: monthlyNeeds * 3,
    target6Months: monthlyNeeds * 6,
  };
}

// Currency Conversion & Formatting Helper
export function formatMoney(amount, currencyCode = 'USD') {
  const config = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = amount * config.rate;
  
  if (currencyCode === 'IDR') {
    return 'Rp ' + Math.round(converted).toLocaleString('id-ID');
  }

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(converted);
}

export function formatCompactMoney(amount, currencyCode = 'USD') {
  const config = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = amount * config.rate;

  if (currencyCode === 'IDR') {
    return 'Rp ' + (converted / 1000000).toFixed(1) + 'M';
  }

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(converted);
}
