// FinTrack Sovereign Data & Financial Calculation Engine

export const INITIAL_STATE = {
  household: {
    name: "The Miller Family",
    location: "Portland, OR",
    members: 3,
    month: "November 2026",
  },
  monthlyIncome: 7450.00,
  inflows: [
    { source: "Primary Salary (Tech Lead)", amount: 5250.00, frequency: "Monthly", depositDay: 1 },
    { source: "Partner Salary (Design Consultant)", amount: 2200.00, frequency: "Monthly", depositDay: 15 },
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
    { id: "mortgage", name: "Mortgage & Escrow", bucket: "needs", budgeted: 2150.00, spent: 2150.00, icon: "home" },
    { id: "utilities", name: "Utilities (Power/Water/Web)", bucket: "needs", budgeted: 380.00, spent: 365.00, icon: "zap" },
    { id: "groceries", name: "Groceries & Household", bucket: "needs", budgeted: 720.00, spent: 695.00, icon: "shopping-cart" },
    { id: "healthcare", name: "Healthcare & Pharmacy", bucket: "needs", budgeted: 390.00, spent: 350.00, icon: "activity" },
    { id: "transportation", name: "Transportation & Fuel", bucket: "needs", budgeted: 280.00, spent: 260.00, icon: "truck" },
    { id: "childcare", name: "Childcare & Preschool", bucket: "needs", budgeted: 420.00, spent: 420.00, icon: "smile" },
    { id: "dining", name: "Dining & Coffee", bucket: "wants", budgeted: 450.00, spent: 420.00, icon: "coffee" },
    { id: "entertainment", name: "Entertainment & Streaming", bucket: "wants", budgeted: 180.00, spent: 165.00, icon: "film" },
    { id: "personal", name: "Personal & Apparel", bucket: "wants", budgeted: 350.00, spent: 310.00, icon: "user" },
    { id: "petcare", name: "Pet Care & Veterinary", bucket: "wants", budgeted: 140.00, spent: 135.00, icon: "heart" },
    { id: "vacation_fund", name: "Vacation Fund", bucket: "savings", budgeted: 440.00, spent: 440.00, icon: "sun" },
    { id: "emergency_fund", name: "Emergency Reserve", bucket: "savings", budgeted: 650.00, spent: 650.00, icon: "shield" },
    { id: "debt_payoff", name: "Debt Payoff Accelerator", bucket: "savings", budgeted: 740.00, spent: 740.00, icon: "trending-down" },
  ],
  debts: [
    {
      id: "cc_chase",
      name: "Chase Sapphire Preferred",
      type: "Credit Card",
      balance: 4200.00,
      apr: 22.99,
      minPayment: 120.00,
      recommendedStrategy: "snowball-priority",
    },
    {
      id: "auto_subaru",
      name: "Subaru Outback Auto Loan",
      type: "Auto Loan",
      balance: 11800.00,
      apr: 6.49,
      minPayment: 310.00,
      recommendedStrategy: "standard",
    },
    {
      id: "student_mohela",
      name: "MOHELA Federal Student Loan",
      type: "Student Loan",
      balance: 18500.00,
      apr: 4.85,
      minPayment: 210.00,
      recommendedStrategy: "avalanche-last",
    },
  ],
  goals: [
    {
      id: "goal_emergency",
      name: "6-Month Emergency Reserve",
      targetAmount: 30000.00,
      currentAmount: 18400.00,
      targetDate: "2028-06-30",
      monthlyAllocation: 650.00,
      category: "Safety Net",
    },
    {
      id: "goal_vacation",
      name: "Pacific Northwest Coastal Tour",
      targetAmount: 4000.00,
      currentAmount: 2600.00,
      targetDate: "2027-05-31",
      monthlyAllocation: 440.00,
      category: "Family Life",
    },
    {
      id: "goal_home",
      name: "Solar Energy & Heat Pump Upgrade",
      targetAmount: 8000.00,
      currentAmount: 3200.00,
      targetDate: "2027-11-30",
      monthlyAllocation: 400.00,
      category: "Home Capital",
    },
  ],
  historicalCashflow: [
    { month: "Jun 2026", income: 7200, expenses: 5600, savings: 1600 },
    { month: "Jul 2026", income: 7200, expenses: 5520, savings: 1680 },
    { month: "Aug 2026", income: 7450, expenses: 5780, savings: 1670 },
    { month: "Sep 2026", income: 7450, expenses: 5690, savings: 1760 },
    { month: "Oct 2026", income: 7450, expenses: 5540, savings: 1910 },
    { month: "Nov 2026", income: 7450, expenses: 5620, savings: 1830 },
  ],
  transactions: [
    { id: "tx_01", date: "2026-11-01", payee: "Pacific Northwest Lending", category: "mortgage", amount: 2150.00, type: "expense", method: "ACH Direct", status: "cleared" },
    { id: "tx_02", date: "2026-11-01", payee: "Apex Software Engineering Inc.", category: "salary", amount: 5250.00, type: "income", method: "Direct Deposit", status: "cleared" },
    { id: "tx_03", date: "2026-11-02", payee: "Little Sprouts Early Learning", category: "childcare", amount: 420.00, type: "expense", method: "ACH", status: "cleared" },
    { id: "tx_04", date: "2026-11-03", payee: "Trader Joe's Northwest", category: "groceries", amount: 184.20, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_05", date: "2026-11-04", payee: "Portland General Electric", category: "utilities", amount: 142.50, type: "expense", method: "Autopay", status: "cleared" },
    { id: "tx_06", date: "2026-11-05", payee: "Shell Mobility Portland", category: "transportation", amount: 62.40, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_07", date: "2026-11-06", payee: "Blue Star Donuts & Coffee", category: "dining", amount: 28.50, type: "expense", method: "Credit Card", status: "cleared" },
    { id: "tx_08", date: "2026-11-08", payee: "Kaiser Permanente Co-pay", category: "healthcare", amount: 45.00, type: "expense", method: "FSA Debit", status: "cleared" },
    { id: "tx_09", date: "2026-11-09", payee: "Healthy Paws Clinic", category: "petcare", amount: 85.00, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_10", date: "2026-11-10", payee: "New Seasons Market", category: "groceries", amount: 176.30, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_11", date: "2026-11-11", payee: "Netflix & Spotify Subscriptions", category: "entertainment", amount: 34.99, type: "expense", method: "Credit Card", status: "cleared" },
    { id: "tx_12", date: "2026-11-12", payee: "City of Portland Water Bureau", category: "utilities", amount: 112.50, type: "expense", method: "Autopay", status: "cleared" },
    { id: "tx_13", date: "2026-11-14", payee: "Screen Door Pearl District", category: "dining", amount: 142.00, type: "expense", method: "Credit Card", status: "cleared" },
    { id: "tx_14", date: "2026-11-15", payee: "Studio V Design Retainer", category: "salary", amount: 2200.00, type: "income", method: "Direct Deposit", status: "cleared" },
    { id: "tx_15", date: "2026-11-15", payee: "CenturyLink Gigabit Fiber", category: "utilities", amount: 110.00, type: "expense", method: "Autopay", status: "cleared" },
    { id: "tx_16", date: "2026-11-16", payee: "REI Co-op Outdoor Gear", category: "personal", amount: 148.00, type: "expense", method: "Credit Card", status: "cleared" },
    { id: "tx_17", date: "2026-11-17", payee: "WinCo Foods Bulk Pantry", category: "groceries", amount: 198.50, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_18", date: "2026-11-18", payee: "Chewy Pet Supply Co.", category: "petcare", amount: 50.00, type: "expense", method: "Autopay", status: "cleared" },
    { id: "tx_19", date: "2026-11-19", payee: "TriMet Transit Passes", category: "transportation", amount: 98.00, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_20", date: "2026-11-20", payee: "Walgreens Prescription Rx", category: "healthcare", amount: 305.00, type: "expense", method: "FSA Debit", status: "cleared" },
    { id: "tx_21", date: "2026-11-21", payee: "Cinema 21 Family Matinee", category: "entertainment", amount: 52.00, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_22", date: "2026-11-22", payee: "Tigard Farmers Market", category: "groceries", amount: 136.00, type: "expense", method: "Cash / Venmo", status: "cleared" },
    { id: "tx_23", date: "2026-11-23", payee: "Nong's Khao Man Gai Dinner", category: "dining", amount: 68.00, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_24", date: "2026-11-24", payee: "Nordstrom Rack Apparel", category: "personal", amount: 162.00, type: "expense", method: "Credit Card", status: "cleared" },
    { id: "tx_25", date: "2026-11-25", payee: "Shell Mobility Chevron Gas", category: "transportation", amount: 99.60, type: "expense", method: "Visa Debit", status: "cleared" },
    { id: "tx_26", date: "2026-11-26", payee: "Audible Audiobooks Audio", category: "entertainment", amount: 78.01, type: "expense", method: "Credit Card", status: "pending" },
  ],
};

// Simulation engine for Snowball vs Avalanche
export function calculateDebtPayoff(debts, extraMonthly = 100) {
  // Deep clone debts
  const runStrategy = (strategyDebts, sortFn) => {
    let items = strategyDebts.map(d => ({ ...d }));
    let month = 0;
    let totalInterestPaid = 0;
    let history = []; // { month, totalBalance }
    const MAX_MONTHS = 180;

    while (items.some(d => d.balance > 0.01) && month < MAX_MONTHS) {
      month++;
      let currentTotal = items.reduce((acc, d) => acc + d.balance, 0);
      history.push({ month, totalBalance: Math.round(currentTotal) });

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
      let availableExtra = extraMonthly;
      items.forEach(d => {
        if (d.balance > 0) {
          let payment = Math.min(d.balance, d.minPayment);
          d.balance -= payment;
        }
      });

      // Sort remaining active debts based on strategy
      let activeDebts = items.filter(d => d.balance > 0).sort(sortFn);

      // Apply extra snowball / avalanche payment to target debt
      for (let target of activeDebts) {
        if (availableExtra <= 0) break;
        let payment = Math.min(target.balance, availableExtra);
        target.balance -= payment;
        availableExtra -= payment;
      }
    }

    let finalTotal = items.reduce((acc, d) => acc + d.balance, 0);
    history.push({ month, totalBalance: Math.round(finalTotal) });

    return {
      months: month,
      totalInterest: Math.round(totalInterestPaid),
      history,
    };
  };

  // Snowball: lowest balance first
  const snowballResult = runStrategy(debts, (a, b) => a.balance - b.balance);

  // Avalanche: highest APR first
  const avalancheResult = runStrategy(debts, (a, b) => b.apr - a.apr);

  return {
    snowball: snowballResult,
    avalanche: avalancheResult,
    extraMonthly,
  };
}

// Helpers for formatted currency
export function formatMoney(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatCompactMoney(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num);
}
