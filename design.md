# Design System

## Restaurant Table Reservation and Menu Management System

---

### 1. Design Philosophy

Clean, professional, restaurant-operations interface built for staff efficiency. High contrast, clear status indicators, intuitive navigation, and responsive layout for desktop and tablet use in a restaurant environment.

---

### 2. Color Palette

| Role | Usage | Hex | Example |
|---|---|---|---|
| Primary | Main branding, primary buttons, active states | `#1A5F7A` | Deep navy blue |
| Secondary | Secondary buttons, accents | `#2E8B8B` | Teal |
| Success | Success messages, confirmed status, active tables | `#28A745` | Green |
| Warning | Pending status, warnings, caution | `#FFC107` | Amber |
| Danger | Cancelled status, errors, delete actions | `#DC3545` | Red |
| Info | Informational messages, available tables | `#17A2B8` | Cyan |
| Light | Backgrounds, light cards | `#F8F9FA` | Light gray |
| Dark | Body text, headings | `#212529` | Near black |
| Border | Dividers, input borders | `#DEE2E6` | Light border |

#### Semantic Status Colors

| Reservation Status | Color | Hex |
|---|---|---|
| Booked | Primary | `#1A5F7A` |
| Checked-in | Success | `#28A745` |
| Completed | Dark | `#212529` |
| Cancelled | Danger | `#DC3545` |
| Pending | Warning | `#FFC107` |

| Table Status | Color | Hex |
|---|---|---|
| Available | Success | `#28A745` |
| Occupied | Danger | `#DC3545` |
| Reserved | Primary | `#1A5F7A` |
| Maintenance | Warning | `#FFC107` |

| Menu Item Availability | Color | Hex |
|---|---|---|
| Available | Success | `#28A745` |
| Unavailable | Danger | `#DC3545` |

---

### 3. Typography

| Element | Font Family | Weight | Size |
|---|---|---|---|
| Headings (h1–h3) | Inter / Roboto / system-ui | 600 | 1.5rem – 2.5rem |
| Body text | Inter / Roboto / system-ui | 400 | 1rem |
| Form labels | Inter / Roboto / system-ui | 500 | 0.875rem |
| Helper text / captions | Inter / Roboto / system-ui | 400 | 0.75rem |
| Monospace (codes, IDs) | SF Mono / Consolas / monospace | 400 | 0.875rem |

**Font stack:** `font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;`

---

### 4. Spacing & Layout

| Token | Value | Usage |
|---|---|---|
| `--space-xs` | 0.25rem (4px) | Tight element spacing |
| `--space-sm` | 0.5rem (8px) | Form field gaps |
| `--space-md` | 1rem (16px) | Component padding, section gaps |
| `--space-lg` | 1.5rem (24px) | Card padding |
| `--space-xl` | 2rem (32px) | Page section spacing |
| `--space-xxl` | 3rem (48px) | Major section separation |

**Layout:** Max-width container `1200px`, centered. 16px side gutter on mobile. No horizontal scroll.

---

### 5. Component Design

| Component | Style Notes |
|---|---|
| Navigation Bar | Fixed top, primary color background, white text, hamburger menu on mobile |
| Buttons | Primary (filled), Secondary (outline), Danger (red outline/fill), rounded corners 4px |
| Cards | White background, subtle shadow, 8px border-radius, 16px padding |
| Data Tables | Striped rows, hover state, sticky header, status badge column |
| Status Badges | Pill-shaped, colored background, white text, small font |
| Form Inputs | 16px padding, 1px border, 4px border-radius, focus ring with primary color |
| Validation Messages | Red text (`#DC3545`), 0.75rem, below field |
| Confirmation Dialog | Modal overlay, danger-colored delete action, primary-colored confirm |
| Dashboard Stat Tiles | Colored header, large number, trend indicator |

---

### 6. Theme

- **Light mode (default):** White backgrounds, dark text, primary color accents
- **Dark mode:** Optional toggle; dark backgrounds (`#121212`), light text, muted borders
- **Responsive:** Bootstrap grid system or Angular Material layout; single-column on mobile, multi-column on tablet/desktop

---

### 7. Iconography

Use Bootstrap Icons or Angular Material Icons:
- `bi-house` / `bi-calendar` — Dashboard
- `bi-table` — Dining tables
- `bi-list` — Menu items
- `bi-person` — Customers
- `bi-clock` — Reservations
- `bi-check-circle` — Success / confirmed
- `bi-x-circle` — Cancelled / error
- `bi-trash` — Delete / deactivate

---

### 8. Frontend Styling Approach

- **CSS** with CSS custom properties (variables) for colors and spacing
- **Bootstrap 5** or **Angular Material** for component base
- **Angular Router** for page navigation
- **Responsive layout** — mobile-first breakpoints: `576px`, `768px`, `992px`, `1200px`

---

### 9. Implementation Notes for Developers

1. Define all colors as CSS variables in `:root` (and override under `[data-theme="dark"]`)
2. Use status badge components consistently across all pages
3. All forms must show field-level validation messages inline
4. Confirmation dialogs required for delete/deactivate actions
5. Loading states shown during API calls (spinner or skeleton)
6. Empty states shown when no records exist
