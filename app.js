/* ==========================================================================
   Aura Ledger - Premium Expense Tracker Engine
   ========================================================================== */

// 1. Initial Configurations & Static Assets
const CATEGORIES = {
    food: { label: 'Food & Dining', icon: '🍔', color: '#f59e0b', bgClass: 'bg-food' },
    shopping: { label: 'Shopping', icon: '🛍️', color: '#ec4899', bgClass: 'bg-shopping' },
    entertainment: { label: 'Entertainment', icon: '🎬', color: '#8b5cf6', bgClass: 'bg-entertainment' },
    bills: { label: 'Bills & Utilities', icon: '🔌', color: '#3b82f6', bgClass: 'bg-bills' },
    transport: { label: 'Transport', icon: '🚗', color: '#0ea5e9', bgClass: 'bg-transport' },
    other: { label: 'Other', icon: '🏷️', color: '#9ca3af', bgClass: 'bg-other' }
};

const DEFAULT_BUDGETS = {
    food: 400,
    shopping: 200,
    entertainment: 150,
    bills: 500,
    transport: 150,
    other: 100
};

const DEFAULT_TRANSACTIONS = [
    { id: 'tx-1', description: 'Tech Corp Monthly Salary', amount: 3200.00, type: 'income', category: 'other', date: getRecentDate(0) },
    { id: 'tx-2', description: 'Cozy Apartment Monthly Rent', amount: 950.00, type: 'expense', category: 'bills', date: getRecentDate(1) },
    { id: 'tx-3', description: 'Premium Whole Foods Grocery Run', amount: 124.50, type: 'expense', category: 'food', date: getRecentDate(2) },
    { id: 'tx-4', description: 'Cinema & Imax Tickets Night Out', amount: 48.00, type: 'expense', category: 'entertainment', date: getRecentDate(3) },
    { id: 'tx-5', description: 'Uber Rides and City Fuel', amount: 35.20, type: 'expense', category: 'transport', date: getRecentDate(4) },
    { id: 'tx-6', description: 'Designer Leather Jacket Sale', amount: 180.00, type: 'expense', category: 'shopping', date: getRecentDate(5) }
];

// Helper to generate dynamic recent dates relative to today
function getRecentDate(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
}

// 2. Application State Definition
let state = {
    transactions: [],
    budgets: {},
    theme: 'dark'
};

// 3. Cache DOM Elements
const DOM = {
    body: document.body,
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    totalBalanceVal: document.getElementById('totalBalanceVal'),
    totalIncomeVal: document.getElementById('totalIncomeVal'),
    totalExpenseVal: document.getElementById('totalExpenseVal'),
    chartTotalExpenseVal: document.getElementById('chartTotalExpenseVal'),
    budgetBarsList: document.getElementById('budgetBarsList'),
    fastBudgetConfig: document.getElementById('fastBudgetConfig'),
    searchInput: document.getElementById('searchInput'),
    typeFilter: document.getElementById('typeFilter'),
    categoryFilter: document.getElementById('categoryFilter'),
    sortBySelect: document.getElementById('sortBySelect'),
    addTransactionBtn: document.getElementById('addTransactionBtn'),
    configureBudgetsBtn: document.getElementById('configureBudgetsBtn'),
    transactionCountLabel: document.getElementById('transactionCountLabel'),
    transactionList: document.getElementById('transactionList'),
    exportDataBtn: document.getElementById('exportDataBtn'),
    importDataBtn: document.getElementById('importDataBtn'),
    importFileInput: document.getElementById('importFileInput'),
    
    // Modals
    transactionModal: document.getElementById('transactionModal'),
    modalTitle: document.getElementById('modalTitle'),
    transactionForm: document.getElementById('transactionForm'),
    editTxId: document.getElementById('editTxId'),
    txAmount: document.getElementById('txAmount'),
    txDate: document.getElementById('txDate'),
    txCategory: document.getElementById('txCategory'),
    categoryGroup: document.getElementById('categoryGroup'),
    txDescription: document.getElementById('txDescription'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelModalBtn: document.getElementById('cancelModalBtn'),
    
    budgetModal: document.getElementById('budgetModal'),
    budgetForm: document.getElementById('budgetForm'),
    modalBudgetInputs: document.getElementById('modalBudgetInputs'),
    closeBudgetModalBtn: document.getElementById('closeBudgetModalBtn'),
    cancelBudgetModalBtn: document.getElementById('cancelBudgetModalBtn'),

    // SVG Chart Segments
    chartSegments: {
        food: document.getElementById('chartSegmentFood'),
        shopping: document.getElementById('chartSegmentShopping'),
        entertainment: document.getElementById('chartSegmentEnt'),
        bills: document.getElementById('chartSegmentBills'),
        transport: document.getElementById('chartSegmentTransport'),
        other: document.getElementById('chartSegmentOther')
    }
};

// 4. Persistence Engine (LocalStorage helpers)
function loadStateFromStorage() {
    try {
        const storedTransactions = localStorage.getItem('aura_transactions');
        const storedBudgets = localStorage.getItem('aura_budgets');
        const storedTheme = localStorage.getItem('aura_theme');

        state.transactions = storedTransactions ? JSON.parse(storedTransactions) : DEFAULT_TRANSACTIONS;
        state.budgets = storedBudgets ? JSON.parse(storedBudgets) : DEFAULT_BUDGETS;
        state.theme = storedTheme || 'dark';
        
        // Initial setup
        applyTheme();
    } catch (e) {
        console.error('Failed to load local storage state:', e);
        state.transactions = DEFAULT_TRANSACTIONS;
        state.budgets = DEFAULT_BUDGETS;
        state.theme = 'dark';
    }
}

function saveStateToStorage() {
    try {
        localStorage.setItem('aura_transactions', JSON.stringify(state.transactions));
        localStorage.setItem('aura_budgets', JSON.stringify(state.budgets));
        localStorage.setItem('aura_theme', state.theme);
    } catch (e) {
        console.error('Failed to save state to local storage:', e);
    }
}

// 5. Themes Controller
function applyTheme() {
    DOM.body.setAttribute('data-theme', state.theme);
}

function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveStateToStorage();
}

// 6. Formatting & Calculator Utilities
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function calculateFinancialTotals() {
    let income = 0;
    let expense = 0;
    const categoryExpenses = { food: 0, shopping: 0, entertainment: 0, bills: 0, transport: 0, other: 0 };

    state.transactions.forEach(tx => {
        const amt = parseFloat(tx.amount) || 0;
        if (tx.type === 'income') {
            income += amt;
        } else {
            expense += amt;
            if (categoryExpenses[tx.category] !== undefined) {
                categoryExpenses[tx.category] += amt;
            } else {
                categoryExpenses.other += amt;
            }
        }
    });

    return {
        balance: income - expense,
        income,
        expense,
        categoryExpenses
    };
}

// 7. Rendering UI Functions
function renderDashboard() {
    const totals = calculateFinancialTotals();

    // 1. Balance and Totals Animation & Text Update
    DOM.totalBalanceVal.innerText = formatCurrency(totals.balance);
    DOM.totalIncomeVal.innerText = formatCurrency(totals.income);
    DOM.totalExpenseVal.innerText = formatCurrency(totals.expense);
    DOM.chartTotalExpenseVal.innerText = formatCurrency(totals.expense).split('.')[0]; // Rounded integer for chart center

    // 2. Render SVG Analytics Donut Chart
    renderDonutChart(totals.expense, totals.categoryExpenses);

    // 3. Render Dashboard Budgets Health Card
    renderBudgetBars(totals.categoryExpenses);

    // 4. Render Sidebar / Quick Configuration Budget Lists
    renderFastBudgetConfigList();

    // 5. Render Core Ledger
    renderLedger();
}

function renderDonutChart(totalExpense, categoryExpenses) {
    let cumulativePercent = 0;
    
    // For each segment, calculate the stroke dash array and offset
    Object.keys(DOM.chartSegments).forEach(cat => {
        const segment = DOM.chartSegments[cat];
        if (!segment) return;

        const expenseAmt = categoryExpenses[cat] || 0;
        const percent = totalExpense > 0 ? (expenseAmt / totalExpense) * 100 : 0;
        
        if (percent > 0) {
            // Circumference is exactly 100.
            // stroke-dasharray = "percent 100"
            // stroke-dashoffset = 100 - cumulativePercent + start-offset (which is 0)
            segment.setAttribute('stroke-dasharray', `${percent} 100`);
            segment.setAttribute('stroke-dashoffset', `${100 - cumulativePercent}`);
            segment.style.display = 'block';
            cumulativePercent += percent;
        } else {
            segment.style.display = 'none';
        }
    });
}

function renderBudgetBars(categoryExpenses) {
    DOM.budgetBarsList.innerHTML = '';
    
    Object.keys(state.budgets).forEach(cat => {
        const budgetCap = state.budgets[cat] || 0;
        const currentSpent = categoryExpenses[cat] || 0;
        
        if (budgetCap <= 0) return; // Skip non-budget categories

        const percent = Math.min((currentSpent / budgetCap) * 100, 100);
        const barColor = percent >= 90 ? 'var(--color-danger)' : (percent >= 75 ? 'var(--color-warning)' : 'var(--color-primary)');

        const itemHTML = `
            <div class="budget-item" data-category="${cat}">
                <div class="budget-info">
                    <span class="budget-name">${CATEGORIES[cat].icon} ${CATEGORIES[cat].label}</span>
                    <span class="budget-usage">${formatCurrency(currentSpent).split('.')[0]} / <b style="color: var(--text-primary);">${formatCurrency(budgetCap).split('.')[0]}</b> (${percent.toFixed(0)}%)</span>
                </div>
                <div class="budget-bar-container">
                    <div class="budget-bar" style="width: ${percent}%; background: ${barColor};"></div>
                </div>
            </div>
        `;
        DOM.budgetBarsList.insertAdjacentHTML('beforeend', itemHTML);
    });
}

function renderFastBudgetConfigList() {
    DOM.fastBudgetConfig.innerHTML = '';
    
    Object.keys(state.budgets).forEach(cat => {
        const cap = state.budgets[cat] || 0;
        const rowHTML = `
            <div class="config-budget-row">
                <span>${CATEGORIES[cat].icon} ${CATEGORIES[cat].label}</span>
                <input type="number" class="form-control config-budget-input" data-cat="${cat}" value="${cap}" min="0" step="10">
            </div>
        `;
        DOM.fastBudgetConfig.insertAdjacentHTML('beforeend', rowHTML);
    });

    // Add inputs listeners
    document.querySelectorAll('.config-budget-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const cat = e.target.getAttribute('data-cat');
            const newCap = parseFloat(e.target.value) || 0;
            state.budgets[cat] = newCap;
            saveStateToStorage();
            
            // Re-render components relying on budgets
            const totals = calculateFinancialTotals();
            renderBudgetBars(totals.categoryExpenses);
        });
    });
}

function renderLedger() {
    DOM.transactionList.innerHTML = '';

    // Apply Search and Filters
    const searchText = DOM.searchInput.value.toLowerCase().trim();
    const typeFilter = DOM.typeFilter.value;
    const categoryFilter = DOM.categoryFilter.value;
    const sortBy = DOM.sortBySelect.value;

    let filtered = state.transactions.filter(tx => {
        const matchesSearch = tx.description.toLowerCase().includes(searchText) || 
                              CATEGORIES[tx.category]?.label.toLowerCase().includes(searchText);
        const matchesType = typeFilter === 'all' || tx.type === typeFilter;
        const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;

        return matchesSearch && matchesType && matchesCategory;
    });

    // Sorting
    filtered.sort((a, b) => {
        if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'amount-desc') return b.amount - a.amount;
        if (sortBy === 'amount-asc') return a.amount - b.amount;
        return 0;
    });

    DOM.transactionCountLabel.innerText = `Showing ${filtered.length} of ${state.transactions.length} items`;

    if (filtered.length === 0) {
        DOM.transactionList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <p>No ledger transactions found.<br>Change filters or register a new one to begin.</p>
            </div>
        `;
        return;
    }

    filtered.forEach(tx => {
        const catMeta = CATEGORIES[tx.category] || CATEGORIES.other;
        const dateObj = new Date(tx.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        
        const isIncome = tx.type === 'income';
        const prefix = isIncome ? '+' : '-';
        const amtClass = isIncome ? 'income' : 'expense';
        const iconBg = isIncome ? 'bg-income' : catMeta.bgClass;
        const displayIcon = isIncome ? '💰' : catMeta.icon;

        const ledgerHTML = `
            <div class="transaction-item" data-id="${tx.id}">
                <div class="tx-left">
                    <div class="tx-icon ${iconBg}">${displayIcon}</div>
                    <div class="tx-info">
                        <span class="tx-desc">${tx.description}</span>
                        <div class="tx-meta">
                            <span>${formattedDate}</span>
                            <span class="tx-category-tag">${isIncome ? 'Income' : catMeta.label}</span>
                        </div>
                    </div>
                </div>
                <div class="tx-right">
                    <span class="tx-amount ${amtClass}">${prefix}${formatCurrency(tx.amount)}</span>
                    <div class="tx-actions">
                        <button class="tx-btn edit-tx-btn" data-id="${tx.id}" aria-label="Edit item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.82 2.82 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path></svg>
                        </button>
                        <button class="tx-btn delete-btn" data-id="${tx.id}" aria-label="Delete item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
        DOM.transactionList.insertAdjacentHTML('beforeend', ledgerHTML);
    });

    // Attach row button triggers
    document.querySelectorAll('.edit-tx-btn').forEach(btn => {
        btn.addEventListener('click', () => openTransactionModal(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteTransaction(btn.getAttribute('data-id')));
    });
}

// 8. Transaction CRUD Modals & Logic
function openTransactionModal(txId = null) {
    DOM.transactionForm.reset();
    
    // Set default date to today
    DOM.txDate.value = new Date().toISOString().split('T')[0];

    if (txId) {
        // Edit mode
        const tx = state.transactions.find(t => t.id === txId);
        if (!tx) return;

        DOM.modalTitle.innerText = 'Edit Ledger Transaction';
        DOM.editTxId.value = tx.id;
        DOM.txAmount.value = tx.amount;
        DOM.txDate.value = tx.date;
        DOM.txCategory.value = tx.category;
        DOM.txDescription.value = tx.description;
        
        // Handle type radio check
        document.querySelector(`input[name="txType"][value="${tx.type}"]`).checked = true;
        
        // Show/hide category dropdown depending on type
        toggleCategoryGroup(tx.type);
    } else {
        // Add mode
        DOM.modalTitle.innerText = 'Add Ledger Transaction';
        DOM.editTxId.value = '';
        toggleCategoryGroup('expense');
    }
    
    DOM.transactionModal.classList.add('active');
}

function closeTransactionModal() {
    DOM.transactionModal.classList.remove('active');
}

function toggleCategoryGroup(type) {
    if (type === 'income') {
        DOM.categoryGroup.style.display = 'none';
    } else {
        DOM.categoryGroup.style.display = 'flex';
    }
}

// Handle Modal Transaction Type Toggle
document.querySelectorAll('input[name="txType"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        toggleCategoryGroup(e.target.value);
    });
});

// Save transaction form logic
DOM.transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const txId = DOM.editTxId.value;
    const type = document.querySelector('input[name="txType"]:checked').value;
    const amount = parseFloat(DOM.txAmount.value);
    const date = DOM.txDate.value;
    const description = DOM.txDescription.value.trim();
    // Incomes always mapped to 'other' category silently, expenses mapped to selector
    const category = type === 'income' ? 'other' : DOM.txCategory.value;

    if (txId) {
        // Update Transaction
        const index = state.transactions.findIndex(t => t.id === txId);
        if (index !== -1) {
            state.transactions[index] = {
                id: txId,
                description,
                amount,
                type,
                category,
                date
            };
        }
    } else {
        // Insert new Transaction
        const newTx = {
            id: 'tx-' + Date.now(),
            description,
            amount,
            type,
            category,
            date
        };
        state.transactions.push(newTx);
    }

    saveStateToStorage();
    renderDashboard();
    closeTransactionModal();
});

function deleteTransaction(txId) {
    if (confirm('Are you sure you want to delete this transaction ledger entry?')) {
        state.transactions = state.transactions.filter(t => t.id !== txId);
        saveStateToStorage();
        renderDashboard();
    }
}

// 9. Budget Modal Configurator
function openBudgetModal() {
    DOM.modalBudgetInputs.innerHTML = '';
    
    Object.keys(state.budgets).forEach(cat => {
        const val = state.budgets[cat];
        const inputHTML = `
            <div class="form-group">
                <label for="budget_${cat}">${CATEGORIES[cat].icon} ${CATEGORIES[cat].label} Limit ($)</label>
                <input type="number" id="budget_${cat}" class="form-control modal-budget-input" data-cat="${cat}" value="${val}" min="0" step="10">
            </div>
        `;
        DOM.modalBudgetInputs.insertAdjacentHTML('beforeend', inputHTML);
    });
    
    DOM.budgetModal.classList.add('active');
}

function closeBudgetModal() {
    DOM.budgetModal.classList.remove('active');
}

DOM.budgetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    document.querySelectorAll('.modal-budget-input').forEach(input => {
        const cat = input.getAttribute('data-cat');
        const val = parseFloat(input.value) || 0;
        state.budgets[cat] = val;
    });
    
    saveStateToStorage();
    renderDashboard();
    closeBudgetModal();
});

// 10. Portability Functions (JSON Import/Export)
function exportStateAsJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aura_ledger_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

function triggerJSONImport() {
    DOM.importFileInput.click();
}

DOM.importFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const imported = JSON.parse(evt.target.result);
            if (imported.transactions && imported.budgets) {
                state.transactions = imported.transactions;
                state.budgets = imported.budgets;
                if (imported.theme) state.theme = imported.theme;
                
                saveStateToStorage();
                applyTheme();
                renderDashboard();
                alert('Data imported successfully!');
            } else {
                alert('Invalid backup file structure.');
            }
        } catch (err) {
            alert('Error reading files: ' + err.message);
        }
    };
    reader.readAsText(file);
});

// 11. Wire Global Event Listeners
function initApp() {
    // Load state
    loadStateFromStorage();

    // Theme toggle
    DOM.themeToggleBtn.addEventListener('click', toggleTheme);

    // Modals trigger buttons
    DOM.addTransactionBtn.addEventListener('click', () => openTransactionModal());
    DOM.configureBudgetsBtn.addEventListener('click', openBudgetModal);
    
    // Close modals
    DOM.closeModalBtn.addEventListener('click', closeTransactionModal);
    DOM.cancelModalBtn.addEventListener('click', closeTransactionModal);
    DOM.closeBudgetModalBtn.addEventListener('click', closeBudgetModal);
    DOM.cancelBudgetModalBtn.addEventListener('click', closeBudgetModal);

    // Close on overlay click
    window.addEventListener('click', (e) => {
        if (e.target === DOM.transactionModal) closeTransactionModal();
        if (e.target === DOM.budgetModal) closeBudgetModal();
    });

    // Search and Filters
    DOM.searchInput.addEventListener('input', renderLedger);
    DOM.typeFilter.addEventListener('change', renderLedger);
    DOM.categoryFilter.addEventListener('change', renderLedger);
    DOM.sortBySelect.addEventListener('change', renderLedger);

    // Export/Import
    DOM.exportDataBtn.addEventListener('click', exportStateAsJSON);
    DOM.importDataBtn.addEventListener('click', triggerJSONImport);

    // Initial Render
    renderDashboard();
}

// Fire!
document.addEventListener('DOMContentLoaded', initApp);
