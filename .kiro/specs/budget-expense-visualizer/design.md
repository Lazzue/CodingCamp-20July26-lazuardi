# Design — Budget & Expense Visualizer

## Architecture

Single-page, zero-dependency (except Chart.js CDN), no module system.

```
index.html          ← page structure + Chart.js CDN script tag
css/style.css       ← all styles, one file
js/app.js           ← all logic, one file
```

---

## Data Model

### Transaction
```js
{
  id:       string,   // crypto.randomUUID()
  name:     string,   // user-entered item name
  amount:   number,   // positive float, Rp
  category: string,   // must match a name in categories[]
}
```

### Category
```js
{
  name:    string,   // display name + key
  color:   string,   // hex color, e.g. "#f97316"
  builtin: boolean,  // true → undeletable, not persisted
}
```

---

## State

| Variable | Type | Description |
|----------|------|-------------|
| `transactions` | `Transaction[]` | Master list. Persisted to localStorage. |
| `categories` | `Category[]` | Builtins prepended, custom appended. Only custom persisted. |
| `sortMode` | `string` | `'newest'` or a category name. Not persisted. |
| `pieChart` | `Chart \| null` | Chart.js instance. Null until first transaction added. |

---

## localStorage Schema

```
budget_visualizer_transactions  →  Transaction[]
budget_visualizer_categories    →  { name, color }[]   (custom only, no builtin flag)
budget_visualizer_theme         →  "light" | "dark"
```

All keys wrapped in try/catch. Invalid/missing data returns safe defaults (`[]`, `'light'`).

---

## Component Layout

```
<header>
  app-title | [theme-toggle] [balance-card]

<main class="main-grid">   (2-col desktop, 1-col mobile)
  ┌── left-col ─────────────────────────────┐
  │  [Add Expense card]                     │
  │    item name / amount / category select │
  │    + Add Expense button                 │
  │                                         │
  │  [Manage Categories card]               │
  │    name input + color picker + + button │
  │    category tag pills                   │
  │                                         │
  │  [Transactions card]                    │
  │    [sort bar: All | Food | Transport …] │
  │    scrollable transaction list          │
  └─────────────────────────────────────────┘

  ┌── right-col ────────────────────────────┐
  │  [Chart card]  (sticky top: 24px)       │
  │    doughnut canvas                      │
  │    custom legend (name / % / amount)    │
  └─────────────────────────────────────────┘
```

---

## Function Map

### Render pipeline
```
render()
  ├── renderBalance()          — updates #totalBalance text
  ├── renderTransactionList()  — rebuilds #transactionList; reads sortMode
  └── renderChart()
        └── renderLegend()
```

### Category pipeline (called when categories[] changes)
```
renderCategorySelect()   — rebuilds <select> options
renderCategoryTags()     — rebuilds #categoryTagList pills
renderSortBar()          — rebuilds #sortBar buttons
```

### Theme
```
getPreferredTheme()      — localStorage → prefers-color-scheme → 'light'
applyTheme(theme)        — sets data-theme, swaps icon, updates chart border
handleThemeToggle()      — flips theme, saves to localStorage, calls applyTheme
```

### Persistence
```
loadFromStorage()              — returns Transaction[] or []
saveToStorage()                — writes transactions[]
loadCategoriesFromStorage()    — returns BUILTIN_CATEGORIES + custom[]
saveCategoriesToStorage()      — writes custom categories only
```

---

## Sort / Filter Logic

```
sortMode === 'newest'
  → show all transactions, reverse() (newest first)

sortMode === <categoryName>
  → filter(t => t.category === sortMode)
  → sort A-Z by t.name (localeCompare)
```

Toggling an already-active category pill resets `sortMode` to `'newest'`.

---

## Chart Update Strategy

- **First transaction added**: `pieChart` is null → create new `Chart` instance
- **Subsequent changes**: `pieChart` exists → mutate `.data` and call `.update()` (no flicker)
- **All transactions deleted**: call `pieChart.destroy()`, set `pieChart = null`
- **Theme toggle**: update `datasets[0].borderColor` and call `.update()`
- Labels order follows `categories[]` array order (builtins first, then custom)

---

## Validation Rules

| Field | Rule |
|-------|------|
| Item Name | Non-empty string after trim |
| Amount | Non-empty, `Number()` parses to > 0 |
| Category | Non-empty string (option selected) |
| New Category Name | Non-empty after trim, no case-insensitive duplicate in `categories[]` |

Error: add `.invalid` class to input + `.visible` class to sibling `.error-msg` span.
Clear: remove both classes on next input/change event.

---

## Color System

### Light theme (`:root`)
| Token | Value |
|-------|-------|
| `--bg` | `#f0f2f7` |
| `--surface` | `#ffffff` |
| `--surface-alt` | `#fafafa` |
| `--primary` | `#4f46e5` |
| `--primary-hover` | `#4338ca` |
| `--danger` | `#ef4444` |
| `--text-main` | `#1e1e2e` |
| `--text-muted` | `#6b7280` |
| `--border` | `#e5e7eb` |

### Dark theme (`[data-theme="dark"]`)
| Token | Value |
|-------|-------|
| `--bg` | `#0f1117` |
| `--surface` | `#1a1d27` |
| `--surface-alt` | `#1f2330` |
| `--primary` | `#6366f1` |
| `--text-main` | `#e2e8f0` |
| `--text-muted` | `#94a3b8` |
| `--border` | `#2d3148` |

---

## Responsive Breakpoint

```css
@media (max-width: 768px) {
  .main-grid { grid-template-columns: 1fr; }
}
```

Chart card loses `position: sticky` on mobile (stacks below transaction list).
