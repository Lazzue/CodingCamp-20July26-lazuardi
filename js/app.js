/* =========================================================
   Budget & Expense Visualizer — app.js
   ========================================================= */

'use strict';

// ----- Constants -----------------------------------------------

const STORAGE_KEY = 'budget_visualizer_transactions';

const CATEGORY_COLORS = {
  Food:      '#f97316',
  Transport: '#3b82f6',
  Fun:       '#a855f7',
};

// ----- State ---------------------------------------------------

/** @type {{ id: string, name: string, amount: number, category: string }[]} */
let transactions = loadFromStorage();

// ----- DOM refs ------------------------------------------------

const form          = document.getElementById('expenseForm');
const nameInput     = document.getElementById('itemName');
const amountInput   = document.getElementById('amount');
const categoryInput = document.getElementById('category');

const nameError     = document.getElementById('nameError');
const amountError   = document.getElementById('amountError');
const categoryError = document.getElementById('categoryError');

const totalBalanceEl  = document.getElementById('totalBalance');
const transactionList = document.getElementById('transactionList');
const emptyState      = document.getElementById('emptyState');
const clearAllBtn     = document.getElementById('clearAll');

const chartCanvas  = document.getElementById('pieChart');
const chartWrapper = document.getElementById('chartWrapper');
const chartEmpty   = document.getElementById('chartEmpty');
const chartLegend  = document.getElementById('chartLegend');

// ----- Chart instance -----------------------------------------

let pieChart = null;

// ----- Init ---------------------------------------------------

render();

// ----- Event listeners ----------------------------------------

form.addEventListener('submit', handleFormSubmit);
clearAllBtn.addEventListener('click', handleClearAll);

// Clear individual field errors on input
nameInput.addEventListener('input',    () => clearFieldError(nameInput,     nameError));
amountInput.addEventListener('input',  () => clearFieldError(amountInput,   amountError));
categoryInput.addEventListener('change', () => clearFieldError(categoryInput, categoryError));

// ----- Handlers -----------------------------------------------

function handleFormSubmit(e) {
  e.preventDefault();

  const isValid = validateForm();
  if (!isValid) return;

  const transaction = {
    id:       crypto.randomUUID(),
    name:     nameInput.value.trim(),
    amount:   parseFloat(amountInput.value),
    category: categoryInput.value,
  };

  transactions.push(transaction);
  saveToStorage();
  render();
  form.reset();
}

function handleDelete(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveToStorage();
  render();
}

function handleClearAll() {
  if (transactions.length === 0) return;
  const confirmed = window.confirm('Clear all transactions? This cannot be undone.');
  if (!confirmed) return;
  transactions = [];
  saveToStorage();
  render();
}

// ----- Validation ---------------------------------------------

function validateForm() {
  let valid = true;

  const nameVal     = nameInput.value.trim();
  const amountVal   = amountInput.value.trim();
  const categoryVal = categoryInput.value;

  // Name
  if (!nameVal) {
    showFieldError(nameInput, nameError);
    valid = false;
  } else {
    clearFieldError(nameInput, nameError);
  }

  // Amount
  if (!amountVal || isNaN(Number(amountVal)) || Number(amountVal) <= 0) {
    showFieldError(amountInput, amountError);
    valid = false;
  } else {
    clearFieldError(amountInput, amountError);
  }

  // Category
  if (!categoryVal) {
    showFieldError(categoryInput, categoryError);
    valid = false;
  } else {
    clearFieldError(categoryInput, categoryError);
  }

  return valid;
}

function showFieldError(input, errorEl) {
  input.classList.add('invalid');
  errorEl.classList.add('visible');
}

function clearFieldError(input, errorEl) {
  input.classList.remove('invalid');
  errorEl.classList.remove('visible');
}

// ----- Render -------------------------------------------------

function render() {
  renderBalance();
  renderTransactionList();
  renderChart();
}

function renderBalance() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  totalBalanceEl.textContent = formatCurrency(total);
}

function renderTransactionList() {
  transactionList.innerHTML = '';

  if (transactions.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  // Show newest first
  const sorted = [...transactions].reverse();

  sorted.forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.dataset.id = t.id;

    li.innerHTML = `
      <span class="category-dot ${t.category}" title="${t.category}"></span>
      <div class="item-info">
        <div class="item-name">${escapeHTML(t.name)}</div>
        <div class="item-category">${t.category}</div>
      </div>
      <span class="item-amount">${formatCurrency(t.amount)}</span>
      <button class="btn-delete" aria-label="Delete ${escapeHTML(t.name)}">✕</button>
    `;

    li.querySelector('.btn-delete').addEventListener('click', () => handleDelete(t.id));
    transactionList.appendChild(li);
  });
}

// ----- Chart --------------------------------------------------

function renderChart() {
  const totals = getCategoryTotals();
  const categories = Object.keys(totals);
  const hasData = categories.length > 0;

  // Toggle visibility
  chartWrapper.classList.toggle('hidden', !hasData);
  chartEmpty.classList.toggle('hidden', hasData);

  if (!hasData) {
    renderLegend({});
    if (pieChart) {
      pieChart.destroy();
      pieChart = null;
    }
    return;
  }

  const labels  = categories;
  const data    = categories.map(c => totals[c]);
  const colors  = categories.map(c => CATEGORY_COLORS[c] || '#9ca3af');

  if (pieChart) {
    // Update existing chart
    pieChart.data.labels           = labels;
    pieChart.data.datasets[0].data = data;
    pieChart.data.datasets[0].backgroundColor = colors;
    pieChart.update();
  } else {
    // Create new chart
    pieChart = new Chart(chartCanvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 3,
          borderColor: '#ffffff',
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        cutout: '62%',
        plugins: {
          legend: { display: false },   // using custom legend
          tooltip: {
            callbacks: {
              label(ctx) {
                const val = ctx.parsed;
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ((val / total) * 100).toFixed(1);
                return ` ${formatCurrency(val)}  (${pct}%)`;
              },
            },
          },
        },
        animation: {
          animateRotate: true,
          duration: 400,
        },
      },
    });
  }

  renderLegend(totals);
}

function renderLegend(totals) {
  chartLegend.innerHTML = '';

  const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);

  Object.entries(totals).forEach(([category, amount]) => {
    const pct = grandTotal > 0 ? ((amount / grandTotal) * 100).toFixed(1) : 0;

    const li = document.createElement('li');
    li.className = 'legend-item';
    li.innerHTML = `
      <span class="legend-dot" style="background:${CATEGORY_COLORS[category] || '#9ca3af'}"></span>
      <span class="legend-name">${category}</span>
      <span class="legend-pct">${pct}%</span>
      <span class="legend-amount">${formatCurrency(amount)}</span>
    `;
    chartLegend.appendChild(li);
  });
}

// ----- Helpers ------------------------------------------------

function getCategoryTotals() {
  return transactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
}

function formatCurrency(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ----- LocalStorage -------------------------------------------

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.warn('Could not save to localStorage:', e);
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Basic shape validation
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      t => t && typeof t.id === 'string'
            && typeof t.name === 'string'
            && typeof t.amount === 'number'
            && typeof t.category === 'string'
    );
  } catch (e) {
    console.warn('Could not load from localStorage:', e);
    return [];
  }
}
