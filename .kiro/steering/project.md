# Project Steering — Budget & Expense Visualizer

## Overview
A client-side Budget and Expense Visualizer web app. No backend. No framework. Pure HTML + CSS + Vanilla JS.

## Tech Stack
- **HTML5** — semantic structure
- **CSS3** — custom properties, grid, flexbox, animations
- **Vanilla JavaScript (ES2020+)** — modules disabled (single file), `'use strict'`
- **Chart.js 4.4.0** — doughnut chart via CDN
- **localStorage API** — all persistence

## File Structure Rules
- Exactly **1 CSS file**: `css/style.css`
- Exactly **1 JS file**: `js/app.js`
- Entry point: `index.html` at root
- No build step, no bundler, no test framework

## Coding Conventions
- JS: `'use strict'`, `const`/`let` only, `crypto.randomUUID()` for IDs
- Always `escapeHTML()` before injecting user strings into `innerHTML`
- CSS: all colors/spacing via CSS custom properties (`--var`) defined in `:root`
- Dark theme via `[data-theme="dark"]` on `<html>`, toggled by JS
- No inline styles except dynamic values (category colors from JS state)

## Persistence Keys (localStorage)
| Key | Contents |
|-----|----------|
| `budget_visualizer_transactions` | Array of transaction objects |
| `budget_visualizer_theme` | `"light"` or `"dark"` |
| `budget_visualizer_categories` | Array of custom (non-builtin) category objects |

## Built-in Categories (hardcoded, undeletable)
| Name | Color |
|------|-------|
| Food | `#f97316` |
| Transport | `#3b82f6` |
| Fun | `#a855f7` |

## Browser Compatibility
Chrome, Firefox, Edge, Safari (all modern versions). No IE support required.
