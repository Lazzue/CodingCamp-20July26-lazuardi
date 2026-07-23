# Requirements — Budget & Expense Visualizer

## Functional Requirements

### FR-1: Add Expense
- User fills in **Item Name** (text), **Amount** (positive number, Rp), **Category** (select)
- On submit, validate all three fields are filled and amount > 0
- Show inline error message per field on validation failure
- On success, append transaction to list and reset form
- Transaction ID generated with `crypto.randomUUID()`

### FR-2: Transaction List
- Display all transactions in a scrollable list (max-height, overflow-y: auto)
- Default order: newest first (reverse insertion order)
- Each item shows: colored category dot, item name, category label, formatted amount, delete button
- Delete button removes the transaction immediately (no undo)
- List updates balance and chart on every change

### FR-3: Total Balance
- Displayed in the header at all times
- Shows sum of all transaction amounts, formatted as `Rp X.XXX` (Indonesian locale)
- Updates instantly when transactions are added or deleted

### FR-4: Pie / Doughnut Chart
- Doughnut chart (62% cutout) showing spending distribution by category
- Uses Chart.js 4.4.0 from CDN
- Updates in-place (no destroy/recreate) when data changes
- Hidden when no transactions exist; empty-state placeholder shown instead
- Custom legend below chart: category name, percentage, formatted amount
- Tooltip shows formatted amount and percentage

### FR-5: Dark / Light Mode Toggle
- Button in header (🌙 / ☀️ icon)
- Toggles `data-theme="dark"` on `<html>`
- Preference saved to `localStorage` key `budget_visualizer_theme`
- On first load: reads saved preference, falls back to `prefers-color-scheme` media query
- Chart doughnut border color updates to match current surface color on toggle

### FR-6: Custom Categories
- "Manage Categories" card with inline form: name (text, max 32 chars) + color picker + add button
- Validation: name required, no case-insensitive duplicates
- Custom categories appended to the `<select>` in Add Expense form
- Each custom category shown as a pill tag with colored swatch + delete button
- Built-in categories (Food, Transport, Fun) show "built-in" badge and cannot be deleted
- Deleting a custom category blocked if any transaction uses it (alert shown)
- Custom categories persist via `localStorage` key `budget_visualizer_categories`

### FR-7: Sort / Filter Transactions by Category
- Sort bar above transaction list: "All" pill + one pill per category
- "All" (default): shows all transactions, newest first
- Category pill: filters list to that category only, sorted A-Z by item name
- Clicking an active category pill toggles back to "All"
- If active filter category is deleted, sort mode resets to "All" automatically
- Empty state message is contextual: generic for All, category-specific when filtering
- Sort bar re-renders when categories are added or removed

## Non-Functional Requirements

### NFR-1: Simplicity
- Clean, minimal interface with clear visual hierarchy
- No setup, no login, no configuration required
- Works by opening `index.html` directly in any modern browser

### NFR-2: Performance
- Fast initial load (single HTML file + 1 CSS + 1 JS + Chart.js CDN)
- No perceptible lag on add/delete/sort with typical usage (< 500 transactions)
- Chart updates in-place, not destroyed and recreated, to avoid flicker

### NFR-3: Visual Design
- Responsive: 2-column grid on desktop, single column on mobile (≤ 768px)
- Purple gradient header
- Card-based layout with consistent border-radius and shadow
- Smooth transitions on theme switch (0.25s)
- Slide-in animation on new transaction items

### NFR-4: Accessibility
- `aria-label` on all icon-only buttons (theme toggle, delete, category delete)
- `aria-pressed` on sort bar toggle buttons
- `role="group"` with `aria-label` on sort bar
- `novalidate` on forms with JS-driven inline error messages
- Sufficient color contrast in both light and dark themes

### NFR-5: Data Safety
- localStorage read wrapped in try/catch with safe fallbacks
- Loaded data validated for expected shape (type checks per field)
- All user-input strings sanitized with `escapeHTML()` before DOM injection

## Out of Scope
- Backend / server-side storage
- User authentication
- Export / import of data
- Budget limits or alerts
- Multiple currencies
- Edit existing transactions
