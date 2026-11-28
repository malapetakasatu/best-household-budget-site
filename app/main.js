// Main Application Entrypoint & Interactive Router for FinTrack Sovereign
import { INITIAL_STATE, BUDGET_PRESETS, formatMoney } from './data.js';
import { renderDashboard, renderLedger, renderSnowball, renderGoals, renderStatement } from './views.js';

// Application state with localStorage persistence
let appState = (() => {
  try {
    const saved = localStorage.getItem('fintrack_sovereign_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure merged defaults
      return { ...INITIAL_STATE, ...parsed };
    }
  } catch (e) {
    console.warn('Storage read fallback', e);
  }
  return JSON.parse(JSON.stringify(INITIAL_STATE));
})();

function saveState() {
  try {
    localStorage.setItem('fintrack_sovereign_state', JSON.stringify(appState));
  } catch (e) {
    console.warn('Storage write fallback', e);
  }
}

// Router map
const routes = {
  '': renderDashboard,
  '#/': renderDashboard,
  '#/ledger': renderLedger,
  '#/snowball': renderSnowball,
  '#/goals': renderGoals,
  '#/statement': renderStatement,
};

function updateNavActive(currentHash) {
  const normHash = currentHash === '' ? '#/' : currentHash;
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === normHash) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

function renderRoute() {
  const hash = window.location.hash || '#/';
  const renderFn = routes[hash] || renderDashboard;
  const root = document.getElementById('app-root');
  if (root) {
    root.innerHTML = renderFn(appState);
    attachViewEventListeners(hash);
  }
  updateNavActive(hash);
}

function attachViewEventListeners(hash) {
  const cur = appState.currency || 'USD';

  // Dashboard specific controls
  if (hash === '' || hash === '#/') {
    const presetSelect = document.getElementById('budget-preset-select');
    presetSelect?.addEventListener('change', (e) => {
      const presetKey = e.target.value;
      const preset = BUDGET_PRESETS[presetKey];
      if (preset) {
        appState.budgetPreset = presetKey;
        const income = appState.monthlyIncome;
        appState.realizedAllocation.needs = (income * preset.needsPct) / 100;
        appState.realizedAllocation.wants = (income * preset.wantsPct) / 100;
        appState.realizedAllocation.savingsDebt = (income * preset.savingsPct) / 100;
        appState.realizedAllocation.remaining = 0;
        saveState();
        renderRoute();
      }
    });
  } else if (hash === '#/ledger') {
    // Ledger search & envelope filter
    const searchInput = document.getElementById('ledger-search');
    const categorySelect = document.getElementById('ledger-category-filter');
    const rows = document.querySelectorAll('#transactions-tbody tr');

    const filterRows = () => {
      const q = (searchInput?.value || '').toLowerCase().trim();
      const cat = categorySelect?.value || 'all';

      rows.forEach(r => {
        const rowCat = r.getAttribute('data-category');
        const rowSearch = r.getAttribute('data-search') || '';
        const matchesCat = cat === 'all' || rowCat === cat;
        const matchesQ = !q || rowSearch.includes(q);
        r.style.display = matchesCat && matchesQ ? '' : 'none';
      });
    };

    searchInput?.addEventListener('input', filterRows);
    categorySelect?.addEventListener('change', filterRows);

    // Modal Add Transaction
    const btnOpenAdd = document.getElementById('btn-open-add-tx');
    btnOpenAdd?.addEventListener('click', () => openAddTxModal());
  } else if (hash === '#/snowball') {
    // Snowball slider dynamic interaction
    const slider = document.getElementById('snowball-slider');
    const valDisplay = document.getElementById('snowball-slider-val');

    slider?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (valDisplay) valDisplay.textContent = formatMoney(val, cur);
      appState.extraSnowballMonthly = val;
      saveState();
      
      const root = document.getElementById('app-root');
      if (root) {
        root.innerHTML = renderSnowball(appState);
        attachViewEventListeners('#/snowball');
      }
    });
  } else if (hash === '#/goals') {
    // Sinking funds quick deposit buttons
    document.querySelectorAll('.btn-fund-goal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const fundId = e.currentTarget.getAttribute('data-id');
        const fund = (appState.sinkingFunds || []).find(f => f.id === fundId);
        if (fund) {
          fund.current = Math.min(fund.target, fund.current + 50.00);
          saveState();
          renderRoute();
        }
      });
    });
  }
}

function openAddTxModal() {
  const modalContainer = document.getElementById('modal-container');
  if (!modalContainer) return;

  modalContainer.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-header">
        <h3 style="font-size: 15px; font-weight: 700; color: #FFFFFF;">Record Household Transaction</h3>
        <button id="modal-close" class="btn btn-outline btn-sm">&times;</button>
      </div>
      <form id="add-tx-form" class="modal-body">
        <div>
          <label style="font-size: 11px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px; text-transform: uppercase;">Transaction Date</label>
          <input type="date" id="tx-date" class="form-input" value="2026-11-26" required />
        </div>
        <div>
          <label style="font-size: 11px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px; text-transform: uppercase;">Payee / Merchant</label>
          <input type="text" id="tx-payee" class="form-input" placeholder="e.g., Whole Foods Market" required />
        </div>
        <div>
          <label style="font-size: 11px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px; text-transform: uppercase;">Category Envelope</label>
          <select id="tx-category" class="form-select">
            ${appState.categories.map(c => `<option value="${c.id}">${c.name} (${c.bucket})</option>`).join('')}
          </select>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px; text-transform: uppercase;">Amount ($)</label>
            <input type="number" id="tx-amount" class="form-input" step="0.01" min="0.01" placeholder="48.50" required />
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px; text-transform: uppercase;">Payment Instrument</label>
            <select id="tx-method" class="form-select">
              <option value="Visa Debit">Visa Debit</option>
              <option value="Credit Card">Credit Card</option>
              <option value="ACH Direct">ACH Direct</option>
              <option value="Cash / Venmo">Cash / Venmo</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" id="btn-cancel-tx" class="btn btn-secondary">Cancel</button>
          <button type="submit" class="btn btn-emerald">Save to Sovereign Ledger</button>
        </div>
      </form>
    </div>
  `;
  modalContainer.classList.remove('hidden');

  const closeModal = () => {
    modalContainer.classList.add('hidden');
    modalContainer.innerHTML = '';
  };

  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('btn-cancel-tx')?.addEventListener('click', closeModal);

  document.getElementById('add-tx-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = document.getElementById('tx-date').value;
    const payee = document.getElementById('tx-payee').value;
    const category = document.getElementById('tx-category').value;
    const amount = parseFloat(document.getElementById('tx-amount').value);
    const method = document.getElementById('tx-method').value;

    const newTx = {
      id: `tx_${Date.now()}`,
      date,
      payee,
      category,
      amount,
      type: 'expense',
      method,
      status: 'cleared',
    };

    appState.transactions.unshift(newTx);
    
    // Update category spent
    const cat = appState.categories.find(c => c.id === category);
    if (cat) cat.spent += amount;

    saveState();
    closeModal();
    renderRoute();
  });
}

// Global actions for Export, Currency & Print
function setupGlobalActions() {
  // Currency switcher
  const currencySelect = document.getElementById('currency-select');
  if (currencySelect) {
    currencySelect.value = appState.currency || 'USD';
    currencySelect.addEventListener('change', (e) => {
      appState.currency = e.target.value;
      saveState();
      renderRoute();
    });
  }

  // Print button
  document.getElementById('btn-print')?.addEventListener('click', () => {
    window.print();
  });

  // Export JSON snapshot
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', dataStr);
    dl.setAttribute('download', `fintrack_sovereign_${appState.household.month.toLowerCase().replace(' ', '_')}.json`);
    dl.click();
  });

  // Export CSV ledger
  document.getElementById('btn-export-csv')?.addEventListener('click', () => {
    const headers = ['id', 'date', 'payee', 'category', 'amount', 'type', 'method', 'status', 'notes'];
    const rows = appState.transactions.map(t => [
      t.id,
      t.date,
      `"${(t.payee || '').replace(/"/g, '""')}"`,
      t.category,
      t.amount.toFixed(2),
      t.type,
      t.method,
      t.status,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
    ].join(','));
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent([headers.join(','), ...rows].join('\n'));
    const dl = document.createElement('a');
    dl.setAttribute('href', csvContent);
    dl.setAttribute('download', `fintrack_transactions_${appState.household.month.toLowerCase().replace(' ', '_')}.csv`);
    dl.click();
  });
}

// Initialize on page load
window.addEventListener('hashchange', renderRoute);
window.addEventListener('DOMContentLoaded', () => {
  renderRoute();
  setupGlobalActions();
});
