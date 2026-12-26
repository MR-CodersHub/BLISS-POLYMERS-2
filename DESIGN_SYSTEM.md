# Bliss Polymers — Master Design System

Official design and engineering contract for the two-member **Bliss Polymers** wholesale plastic manufacturing website.

Preview the live interactive style guide by opening [`design-system.html`](design-system.html) in a browser.

## Tech Stack
- HTML5 (semantic markup)
- CSS3 (custom properties, Flexbox, Grid)
- Vanilla JavaScript (zero frameworks, zero external runtime dependencies beyond Google Fonts `Inter`)

## Folder Structure

```text
BLISS POLYMERS/
├── css/
│   ├── style.css              # Shared Master Stylesheet (locked)
│   ├── design-system.css      # ds- prefix (design-system.html only)
│   └── <page>.css             # Page-specific stylesheet per team page
├── js/
│   ├── common.js              # Shared utilities (locked)
│   ├── design-system.js       # design-system.html only
│   └── <page>.js              # Optional page-specific script
├── assets/
│   └── images/
│       ├── bliss-polymers-mark.svg       # Primary interlocking polymer mark (light surfaces)
│       ├── bliss-polymers-mark-dark.svg  # Reversed polymer mark (#303030 / #171717 surfaces)
│       └── bliss-polymers-logo.svg       # Full horizontal lockup with sage capsule
├── design-system.html         # Live visual showcase of all tokens & components
├── page-template.html         # Copy-paste starter page with shared header/footer
└── DESIGN_SYSTEM.md           # This contract
```

## Logo & Brandname Lockup
- **Mark**: Interlocking dual-cluster polymer molecule in flat theme colours (`#171717` + `#777777` on light surfaces; `#FFFFFF` + `#D0D3C3` on dark surfaces).
- **Wordmark**: `BLISS` inside a softly tapered matte sage capsule (`#D0D3C3`, text `#171717`), followed by `P` (`#777777`) + `OLYMERS` (`#303030`).
- **Dark-surface lockup**: Add `.bp-brand-dark` to `.bp-brand` and pair with `assets/images/bliss-polymers-mark-dark.svg`.

## Colour Palette (Exact Tokens)

| Role | Hex | CSS Variable | Notes |
| --- | --- | --- | --- |
| Primary background | `#F5F5F2` | `--bp-bg` | Warm off-white default canvas |
| White | `#FFFFFF` | `--bp-white` | Cards, secondary buttons, footer |
| Primary text | `#171717` | `--bp-text` | Headings, primary buttons, brand mark |
| Secondary text | `#777777` | `--bp-text-secondary` | Body copy, muted editorial headings, nav |
| Sage green | `#D0D3C3` | `--bp-sage` | Matte accent cards, KPI capsules, tags |
| Light grey | `#CFCFCF` | `--bp-light-grey` | Dividers, borders, muted text on dark |
| Dark grey | `#303030` | `--bp-dark-grey` | Dark cards, hover state for primary button |
| Studio grey (Ref 2) | `#CCCCCC` | `--bp-ref-grey` | Additional grey accent sampled from Reference Image 2 |

> Avoid extra colours, flashy gradients, or heavy drop shadows.

## Typography
- Font family: `Inter` (`400`, `500`, `600`, `700`) via Google Fonts
- Two-tone editorial headings (Reference Image 1 pattern):
  ```html
  <h1 class="bp-display">
    Main bold statement
    <span class="bp-muted">light grey secondary line</span>
  </h1>
  ```
- Reusable scale classes: `.bp-display`, `.bp-h2`, `.bp-h3`, `.bp-h4`, `.bp-lead`, `.bp-body`, `.bp-micro`, `.bp-eyebrow`, `.bp-index`
- On dark surfaces (`#303030` / `#171717`), use `.bp-muted-on-dark` (`#CFCFCF`).

## Layout System
- Max container width: `1440px` (`--bp-container-max`)
- Main content width: `92%` (`--bp-container-width`)
- Grids: `.bp-grid-2`, `.bp-grid-3`, `.bp-grid-4`, `.bp-grid-asymmetric`
- Breakpoints: `1080px`, `960px` (switches header to mobile hamburger drawer), `680px`
- Horizontal overflow guarded via `overflow-x: clip` and `.bp-table-wrap`

## Canonical Page URLs & CSS Prefixes

| Page | File / URL | Page Stylesheet | Unique CSS Prefix |
| --- | --- | --- | --- |
| Home | `index.html` | `css/home.css` | `home-` |
| About | `about.html` | `css/about.css` | `about-` |
| Products | `products.html` | `css/products.css` | `products-` |
| Factory & Quality | `factory-quality.html` | `css/factory-quality.css` | `factory-` |
| Contact / Quote | `contact.html` (`#quote`) | `css/contact.css` | `contact-` |
| Design System | `design-system.html` | `css/design-system.css` | `ds-` |

## Shared JavaScript Hooks (`js/common.js`)
- `[data-bp-header]` — adds `.is-scrolled` on scroll for translucent surface + hairline border
- Active nav highlighting — automatically matches the current relative HTML filename to `.bp-nav-link` and `.bp-mobile-nav-link`
- `[data-bp-menu-toggle]`, `[data-bp-mobile-drawer]`, `[data-bp-mobile-backdrop]`, `[data-bp-menu-close]` — accessible mobile drawer with Escape close and focus trap
- `[data-bp-accordion]` — single-open accordion (use `data-bp-accordion="multi"` for multi-open)
- `[data-bp-reveal]` — subtle IntersectionObserver scroll reveal honoring `prefers-reduced-motion`
- `[data-bp-year]` — auto-populates current copyright year
- `[data-bp-top]` — smooth scroll back to top

## Two-Member Merge Rules
1. Start every new page by copying `page-template.html`.
2. Link `css/style.css` first and `js/common.js` before `</body>`.
3. Do **not** modify `css/style.css` or `js/common.js` on individual page branches without syncing with your teammate.
4. Do **not** alter the shared header or footer markup, link labels, or URLs.
5. Keep all page-specific rules inside `css/<page>.css` prefixed with your page's unique prefix (`home-`, `about-`, `products-`, `factory-`, `contact-`).
6. No inline CSS (`style="..."`) and no framework imports.
7. Always use relative paths (`css/style.css`, `products.html`, `assets/images/...`).
8. Use semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
9. Ensure every button and link navigates to a valid page, `#anchor`, `tel:`, or `mailto:` destination.
10. Keep placeholder contact details clearly marked until official company details are provided.
