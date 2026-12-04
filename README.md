# RSI-Tutorial

An interactive research landscape and curated bilingual literature guide for **Recursive Self-Improvement (RSI)**. Built as a zero-backend static web application that opens directly via `index.html` or deploys straight to GitHub Pages.

Live site: https://rogerrogerusc.github.io/RSI-Tutorial/

Maintained and updated by **Zhe Li**.

## Sections

1. **00 · Overview & 3 Axes**: Distinguishes Self-Refinement, Self-Improvement, and Recursive Self-Improvement, and frames the field along `Improvement Target × Improvement Mechanism × Recursiveness`.
2. **01 · What to Improve?**: Interactive 7-target system anatomy diagram (`Model`, `Prompt`, `Memory & Skill`, `Tool`, `Architecture / Harness`, `Evaluator`, `Meta-level`, and `Co-Evolution`) with single-module inspection and an expand-all mode.
3. **02 · How to Improve?**: Seven underlying solution mechanisms, clickable landmark system recipes highlighting mechanism combinations, and a unified discrete-space optimization perspective.
4. **03 · How Recursive?**: Horizontal interactive L0 to L4 recursiveness stepper with paired agent-level and model-level anchors, plus the distinction between Autonomy and Recursiveness.
5. **04 · Open Problems & Literature**: Ten long-horizon open scientific problems alongside a verified index of 96 core RSI papers (1965 to 2026) highlighting milestones and high-impact works, with English/Chinese switching, light/dark themes, and GitHub Issue feedback.

## Repository Structure

```text
RSI-Tutorial/
├── index.html                           # Main site entry point (GitHub Pages root)
├── assets/
│   └── logos/                           # Official university crests and research lab logos
├── css/
│   └── styles.css                       # Editorial stylesheet, light/dark themes, responsive layout
├── js/
│   ├── i18n.js                          # English and Chinese UI copy dictionary
│   ├── data.js                          # Structured data for 7 targets, 7 mechanisms, L0-L4 levels, 10 problems, and 96 papers
│   └── app.js                           # Interactive rendering, paper discussion drawer, and navigation logic
├── .github/
│   └── ISSUE_TEMPLATE/
│       └── feedback.yml                 # Structured GitHub Issue template for reader feedback
├── .gitignore
└── README.md
```

## Local Preview

Open `index.html` directly in a browser, or run:

```bash
open index.html
```
