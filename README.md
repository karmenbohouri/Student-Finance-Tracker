# Student Finance Tracker

## Overview
This is a **vanilla HTML/CSS/JS application** to track student expenses.  
Features include CRUD transactions, dashboard, regex search, spending cap, import/export JSON, and dark mode.  

**Theme:** Student Finance Tracker

---

## Features
- Add / Edit / Delete transactions
- Regex-based search with highlighting
- Sorting by description, amount, date
- Dashboard: total records, total amount, top category
- Last 7-days spending trend chart
- Spending cap with ARIA live messages
- Dark mode toggle persisted in `localStorage`
- Import / Export JSON with validation
- Responsive table → cards design for mobile
- Accessible: skip link, labels, ARIA roles, keyboard navigation

---

## Regex Catalog
| Field | Pattern | Description |
|-------|---------|------------|
| Description | `/^\S(?:.*\S)?$/` | No leading/trailing spaces |
| Amount | `/^(0|[1-9]\d*)(\.\d{1,2})?$/` | Numeric, max 2 decimals |
| Date | `/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/` | YYYY-MM-DD format |
| Category | `/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/` | Letters, spaces, hyphens only |
| Advanced | `/\b(\w+)\s+\1\b/` | Detect duplicate words in description |

---

## Keyboard Map
- `Tab` / `Shift+Tab` → navigate inputs & buttons  
- `Enter` → submit form or activate buttons  
- `Arrow keys` → scroll trend chart (optional)  
- `Skip to content` link (first element) → quick access to main content

---

## Accessibility Notes
- Semantic HTML: `header`, `main`, `section`, `footer`  
- Visible focus on inputs and buttons  
- ARIA live regions for spending cap messages and import/export status  
- Responsive table → cards under 768px for mobile-friendly reading  
- Color contrast sufficient in both light and dark mode

---

## How to Run
1. Clone repo:  
```bash
git clone https://github.com/karmenbohouri/student-finance-tracker.git
