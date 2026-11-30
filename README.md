# Prateek — Video Research & Scriptwriting Portfolio

Personal portfolio website highlighting research dossiers, evidence ledgers, opposing-view maps, and act-by-act script blueprints for YouTube creators across health, fitness science, cultural criticism, and pop culture.

## Features

- **Editorial Layout & Typography:** Uses *Newsreader* for display/editorial headings paired with *Instrument Sans* for UI and body copy.
- **System + Manual Theme Toggle:** Automatically respects `prefers-color-scheme` and lets visitors switch or persist `light` / `dark` mode via `localStorage`.
- **Responsive Navigation & Scroll Spy:** Includes a mobile drawer menu (with `Esc`, outside-click, and resize handling), a scroll shadow on the header, and active section highlighting via `IntersectionObserver`.
- **Accessible & Zero-Build:** Semantic landmarks, skip-to-content link, keyboard focus rings, `prefers-reduced-motion` support, and plain HTML, CSS, and vanilla JavaScript with no build step required.

## Project Structure

```text
.
├── index.html   # Page structure, selected case studies, workflow, and contact links
├── style.css    # Theme variables, layout grid, responsive rules, and component styles
├── script.js    # Theme switcher, mobile navigation, scroll header state, and nav highlight
└── README.md    # Project documentation
