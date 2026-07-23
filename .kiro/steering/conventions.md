# Coding Conventions & Style Guide

## JavaScript

### State
- All mutable state lives at module top level (after DOM refs)
- `transactions` — master array, never mutated in place (use filter/push + reassign)
- `categories` — includes builtins + custom; only custom persisted to storage
- `sortMode` — `'newest'` | category name string
- `pieChart` — nullable Chart.js instance; destroy before recreating

### Naming
- Functions: `handleXxx` for event handlers, `renderXxx` for DOM renderers, `loadXxxFromStorage` / `saveXxxToStorage` for persistence
- Constants: `SCREAMING_SNAKE_CASE`
- Variables/functions: `camelCase`

### DOM Updates
- Never read from the DOM to get app state — always read from JS state variables
- `render()` calls `renderBalance()`, `renderTransactionList()`, `renderChart()` — always call together unless only list needs update (e.g. sort change)
- Re-render the sort bar (`renderSortBar()`) and category select (`renderCategorySelect()`) whenever `categories` array changes

### Security
- Always run user-supplied strings through `escapeHTML()` before setting `innerHTML`
- Validate localStorage data shape on load; return safe defaults on failure

## CSS

### Variables (`:root`)
All theme-able values must use CSS custom properties:
- `--bg`, `--surface`, `--surface-alt` — background layers
- `--primary`, `--primary-hover` — brand color
- `--danger`, `--danger-hover` — destructive actions
- `--text-main`, `--text-muted` — typography
- `--border` — borders and dividers
- `--radius`, `--shadow`, `--font` — layout constants

### Dark Theme
Override only the variables that change in `[data-theme="dark"]`. Do not duplicate full rule sets.

### Animations
- List item entry: `slideIn` keyframe (translateY + opacity)
- Theme switch: `transition: background 0.25s, color 0.25s, border-color 0.25s` on major surfaces
- Chart: Chart.js built-in `animateRotate`, duration 400ms

### Responsive
Single breakpoint at `768px`. Below: grid collapses to 1 column.

## HTML
- One `<header>` with balance + theme toggle
- `<main class="main-grid">` with `left-col` (forms + lists) and `right-col` (chart)
- All dynamic content areas have stable IDs for JS to target
- Form inputs use `novalidate` — validation is done in JS, not browser-native
- Accessibility: `aria-label` on icon-only buttons, `aria-pressed` on sort toggle buttons, `role="group"` on sort bar
