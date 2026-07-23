# Tasks — Budget & Expense Visualizer

## Status legend
- [x] Done
- [ ] Not started

---

## Phase 1 — Project Scaffold

- [x] T-01: Create `css/` and `js/` folders
- [x] T-02: Create `index.html` with full semantic structure
- [x] T-03: Create `css/style.css` with CSS variables, grid layout, card system
- [x] T-04: Create `js/app.js` with state, localStorage helpers, and render pipeline

---

## Phase 2 — Core MVP Features

- [x] T-05: Add Expense form — item name, amount, category select
- [x] T-06: JS validation — inline error messages per field
- [x] T-07: Transaction list — newest-first, colored dot, delete button
- [x] T-08: Total Balance — auto-updates on add/delete, Rp locale format
- [x] T-09: Doughnut chart — Chart.js, updates in-place, custom legend with % and amount
- [x] T-10: localStorage persistence — transactions save/load with shape validation

---

## Phase 3 — Dark / Light Mode

- [x] T-11: Theme toggle button in header (🌙 / ☀️)
- [x] T-12: Dark CSS variables in `[data-theme="dark"]` block
- [x] T-13: Smooth transition on theme-sensitive elements (0.25s)
- [x] T-14: Preference persisted to localStorage; falls back to `prefers-color-scheme`
- [x] T-15: Chart doughnut border color updates on theme toggle

---

## Phase 4 — Custom Categories

- [x] T-16: "Manage Categories" card with name + color picker + add button
- [x] T-17: Validation — required name, no case-insensitive duplicates
- [x] T-18: Category pill tags — built-in badge vs. custom delete button
- [x] T-19: Block deletion when category in use by a transaction
- [x] T-20: Custom categories persisted to localStorage (builtins excluded)
- [x] T-21: `<select>` in Add Expense rebuilds when categories change
- [x] T-22: `getCategoryColor(name)` replaces static color map — works for any category

---

## Phase 5 — Sort / Filter by Category

- [x] T-23: Sort bar UI — "All" pill + one pill per category with color dot
- [x] T-24: `sortMode` state — `'newest'` or category name
- [x] T-25: Filter transactions by active category
- [x] T-26: Category sort order — A-Z by item name
- [x] T-27: Toggle off: clicking active category pill resets to "All"
- [x] T-28: Reset sortMode when active-filter category is deleted
- [x] T-29: Contextual empty-state message when filter returns no results
- [x] T-30: Sort bar re-renders when categories are added/removed

---

## Phase 6 — .kiro Spec & Steering

- [x] T-31: `.kiro/steering/project.md` — tech stack, file rules, localStorage keys
- [x] T-32: `.kiro/steering/conventions.md` — JS naming, CSS variables, DOM update rules
- [x] T-33: `.kiro/specs/budget-expense-visualizer/requirements.md` — FR + NFR + out-of-scope
- [x] T-34: `.kiro/specs/budget-expense-visualizer/design.md` — data model, state, function map, color system
- [x] T-35: `.kiro/specs/budget-expense-visualizer/tasks.md` — this file

---

## Potential Future Tasks (not started)

- [ ] T-36: Edit existing transaction (inline edit or modal)
- [ ] T-37: Budget limit per category with over-budget warning
- [ ] T-38: Export transactions as CSV
- [ ] T-39: Import transactions from JSON/CSV
- [ ] T-40: Date field on transactions + filter by date range
- [ ] T-41: Bar chart view (toggle between doughnut and bar)
- [ ] T-42: Summary stats — highest spend category, average transaction amount
