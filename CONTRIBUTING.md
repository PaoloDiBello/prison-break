# Contributing to Prison Break

Thanks for helping. This is a public-interest dossier. The goal is simple: make every claim traceable, and make the numbers hard to get wrong.

## Ways to help

- **Fix a fact or a source.** Open an issue with the claim, the correct value, and a link to a primary source.
- **Add local data.** The model uses national totals. If you have a state, county, or facility figure that is public and de-identified, share it.
- **Improve the tools.** The site has no build step and no dependencies. Plain HTML, CSS, and JavaScript.
- **Challenge an assumption.** If a lever's effect or reach looks wrong, say so and show the math in `docs/02-impact-model.md`.

## Rules

1. **No names, no case files, no identifying details.** Never put data about an incarcerated person, a family member, or an insider in this repository.
2. **Primary sources only.** Link to the report, law, or dataset. No unsourced statistics. Add the source to `sources` in `assets/data.js` and cite its `id`.
3. **Keep the red lines.** Do not add features that predict, score, watch, or rank people. See the portfolio section of the dossier.
4. **Label assumptions.** Model outputs are scenario arithmetic, not forecasts. Keep that language.
5. **No trackers, no backend, no network calls.** Everything runs in the browser. Do not add analytics or external fonts.

## How to make a change

1. Edit `assets/data.js` for numbers, sources, portfolio cards, and brief text. Most of the page updates automatically.
2. For layout or new tools, edit `index.html`, `assets/styles.css`, and the matching script in `assets/`.
3. Serve the folder with a local static server, e.g. `python -m http.server 8000`, then open `http://localhost:8000/` (the scripts are ES modules and need HTTP).
4. Check that the cover, the impact model, and the brief builder still work.
5. If a computed number changes, update the matching tables in `docs/01-executive-brief.md` and `docs/02-impact-model.md`.

## Pull requests

- Keep each pull request to one topic.
- Say what you changed and where the evidence comes from.
- Screenshots help for visual changes.
- By contributing, you agree to license your code under MIT (`LICENSE`) and your text and data under CC BY 4.0 (`LICENSE-CONTENT`).
