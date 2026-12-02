# MBA Executive Portfolio Website

A refined, customizable static portfolio website tailored for MBA candidates, corporate strategists, M&A/Corp Dev fellows, and product leaders.

## Structure
- `index.html` — Semantic page structure, navigation, and modal containers
- `css/styles.css` — Editorial design system (Warm Alabaster, Oxford Navy, Burnished Brass) + print-ready 1-page CV styles
- `js/data.js` — Single configuration file containing all profile details, KPIs, case studies, career timeline, strategic memos, and education
- `js/main.js` — Interactive filtering, SVG case-study charts, modal reader, printable CV generator, and form validation
- `assets/` — Editorial portrait and architectural accent imagery

## How to Customize
Open `js/data.js` and edit `window.PORTFOLIO_DATA` with your own name, MBA program, quantified impact KPIs, case studies, experience bullets, and contact links.

## Local Preview
Run any static server in this folder, for example:
```bash
npx serve .
```
