/* =========================================================
   Budget & Expense Visualizer — app.js
   ========================================================= */

'use strict';

// ----- Constants -----------------------------------------------

const STORAGE_KEY          = 'budget_visualizer_transactions';
const THEME_STORAGE_KEY    = 'budget_visualizer_theme';
const CATEGORIES_STORAGE_KEY = 'budget_visualizer_categories';

// Built-in categories (always present, cannot be deleted)
const BUILTIN_CATEGORIES = [
  { name: 'Food',      color: '#f97316', builtin: true },
  { name: 'Transport', color: '#3b82f6', builtin: true },
  { name: 'Fun',       color: '#a855f7', builtin: true },
];

// ----- State ---------------------------------------------------

/** @type {{ id: string, name: string, amount: number, category: string }[]} */
let transactions = loadFromStorage();

/** @type {{ name: string, color: string, builtin: boolean }[]} */
let categories = loadCategoriesFromStorage();

/** @type {string} 'newest' | category name */
let sortMode = 'newest';

// Derived lookup: category name → color
function getCategoryColor(name) {
  const cat = categories.find(c => c.name === name);
  return cat ? cat.color : '#9ca3af';
}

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
const themeToggle  = document.getElementById('themeToggle');
const themeIcon    = document.getElementById('themeIcon');

const categoryForm     = document.getElementById('categoryForm');
const newCategoryName  = document.getElementById('newCategoryName');
const newCategoryColor = document.getElementById('newCategoryColor');
const colorPreview     = document.getElementById('colorPreview');
const catNameError     = document.getElementById('catNameError');
const categoryTagList  = document.getElementById('categoryTagList');
const sortBar          = document.getElementById('sortBar');

// ----- Chart instance -----------------------------------------

let pieChart = null;

// ----- Theme --------------------------------------------------

function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  // Update chart border color to match new surface color
  if (pieChart) {
    const borderColor = theme === 'dark' ? '#1a1d27' : '#ffffff';
    pieChart.data.datasets[0].borderColor = borderColor;
    pieChart.update();
  }
}

function handleThemeToggle() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, next);
  applyTheme(next);
}

// ----- Init ---------------------------------------------------

applyTheme(getPreferredTheme());
syncColorPreview();
renderCategorySelect();
renderCategoryTags();
renderSortBar();
render();

// ----- Event listeners ----------------------------------------

form.addEventListener('submit', handleFormSubmit);
clearAllBtn.addEventListener('click', handleClearAll);
themeToggle.addEventListener('click', handleThemeToggle);
categoryForm.addEventListener('submit', handleAddCategory);
newCategoryColor.addEventListener('input', syncColorPreview);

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

// ----- Category Management ------------------------------------

function handleAddCategory(e) {
  e.preventDefault();

  const nameVal = newCategoryName.value.trim();

  if (!nameVal) {
    catNameError.classList.add('visible');
    newCategoryName.classList.add('invalid');
    return;
  }

  // Duplicate check (case-insensitive)
  const duplicate = categories.some(c => c.name.toLowerCase() === nameVal.toLowerCase());
  if (duplicate) {
    catNameError.textContent = 'Category already exists.';
    catNameError.classList.add('visible');
    newCategoryName.classList.add('invalid');
    return;
  }

  // Reset error
  catNameError.textContent = 'Please enter a category name.';
  catNameError.classList.remove('visible');
  newCategoryName.classList.remove('invalid');

  categories.push({ name: nameVal, color: newCategoryColor.value, builtin: false });
  saveCategoriesToStorage();
  renderCategorySelect();
  renderCategoryTags();
  renderSortBar();
  categoryForm.reset();
  // Reset color preview after reset
  newCategoryColor.value = '#10b981';
  syncColorPreview();
}

function handleDeleteCategory(name) {
  // Check if any transaction uses this category
  const inUse = transactions.some(t => t.category === name);
  if (inUse) {
    alert(`Cannot delete "${name}" — it is used by existing transactions.`);
    return;
  }
  categories = categories.filter(c => c.name !== name);
  // If deleted category was active sort mode, reset to newest
  if (sortMode === name) sortMode = 'newest';
  saveCategoriesToStorage();
  renderCategorySelect();
  renderCategoryTags();
  renderSortBar();
  renderTransactionList();
}

function syncColorPreview() {
  colorPreview.style.background = newCategoryColor.value;
}

function renderCategorySelect() {
  const current = categoryInput.value;
  categoryInput.innerHTML = '<option value="">— Select category —</option>';
  categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.name;
    opt.textContent = cat.name;
    categoryInput.appendChild(opt);
  });
  // Restore selection if still valid
  if (categories.some(c => c.name === current)) {
    categoryInput.value = current;
  }
}

function renderCategoryTags() {
  categoryTagList.innerHTML = '';
  categories.forEach(cat => {
    const li = document.createElement('li');
    li.className = 'category-tag';

    li.innerHTML = `
      <span class="cat-swatch" style="background:${cat.color}"></span>
      <span class="cat-name">${escapeHTML(cat.name)}</span>
      ${cat.builtin
        ? '<span class="cat-builtin-badge">built-in</span>'
        : `<button class="btn-cat-delete" aria-label="Delete category ${escapeHTML(cat.name)}">✕</button>`
      }
    `;

    if (!cat.builtin) {
      li.querySelector('.btn-cat-delete').addEventListener('click', () => handleDeleteCategory(cat.name));
    }

    categoryTagList.appendChild(li);
  });
}

function renderSortBar() {
  sortBar.innerHTML = '';

  // "All" button (newest-first default)
  const allBtn = document.createElement('button');
  allBtn.className = 'sort-btn' + (sortMode === 'newest' ? ' active' : '');
  allBtn.textContent = 'All';
  allBtn.setAttribute('aria-pressed', sortMode === 'newest');
  allBtn.addEventListener('click', () => {
    sortMode = 'newest';
    renderSortBar();
    renderTransactionList();
  });
  sortBar.appendChild(allBtn);

  // One button per category
  categories.forEach(cat => {
    const btn = document.createElement('button');
    const isActive = sortMode === cat.name;
    btn.className = 'sort-btn' + (isActive ? ' active' : '');
    btn.setAttribute('aria-pressed', isActive);
    btn.style.setProperty('--sort-color', cat.color);

    btn.innerHTML = `<span class="sort-dot" style="background:${cat.color}"></span>${escapeHTML(cat.name)}`;

    btn.addEventListener('click', () => {
      sortMode = isActive ? 'newest' : cat.name; // toggle off if already active
      renderSortBar();
      renderTransactionList();
    });
    sortBar.appendChild(btn);
  });
}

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

  // Filter by category if a sort mode is active
  const filtered = sortMode === 'newest'
    ? [...transactions]
    : transactions.filter(t => t.category === sortMode);

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    // Show contextual message when filtering
    emptyState.querySelector('p').innerHTML = sortMode === 'newest'
      ? 'No expenses yet.<br/>Add one above!'
      : `No transactions in <strong>${escapeHTML(sortMode)}</strong>.`;
    return;
  }

  emptyState.classList.add('hidden');

  // Sort: category mode → sort A-Z within category (stable), newest → reverse insertion order
  const sorted = sortMode === 'newest'
    ? filtered.reverse()
    : filtered.slice().sort((a, b) => a.name.localeCompare(b.name));

  sorted.forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.dataset.id = t.id;

    li.innerHTML = `
      <span class="category-dot" style="background:${getCategoryColor(t.category)}" title="${t.category}"></span>
      <div class="item-info">
        <div class="item-name">${escapeHTML(t.name)}</div>
        <div class="item-category">${escapeHTML(t.category)}</div>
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
  const chartCategories = Object.keys(totals);
  const hasData = chartCategories.length > 0;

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

  const labels  = categories.map(c => c.name).filter(n => totals[n] !== undefined);
  const data    = labels.map(n => totals[n]);
  const colors  = labels.map(n => getCategoryColor(n));

  if (pieChart) {
    // Update existing chart
    pieChart.data.labels           = labels;
    pieChart.data.datasets[0].data = data;
    pieChart.data.datasets[0].backgroundColor = colors;
    pieChart.update();
  } else {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const borderColor = isDark ? '#1a1d27' : '#ffffff';
    // Create new chart
    pieChart = new Chart(chartCanvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 3,
          borderColor: borderColor,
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
      <span class="legend-dot" style="background:${getCategoryColor(category)}"></span>
      <span class="legend-name">${escapeHTML(category)}</span>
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

function saveCategoriesToStorage() {
  try {
    // Only persist custom (non-builtin) categories
    const custom = categories.filter(c => !c.builtin);
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(custom));
  } catch (e) {
    console.warn('Could not save categories to localStorage:', e);
  }
}

function loadCategoriesFromStorage() {
  const base = [...BUILTIN_CATEGORIES];
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return base;
    const custom = parsed.filter(
      c => c && typeof c.name === 'string' && typeof c.color === 'string'
    ).map(c => ({ name: c.name, color: c.color, builtin: false }));
    return [...base, ...custom];
  } catch (e) {
    console.warn('Could not load categories from localStorage:', e);
    return base;
  }
}
