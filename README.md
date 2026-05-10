# Isabella's Kitchen — Recipe Shell

`recipe-shell.html` is a reusable application chrome. It loads a recipe content file (`recipes/<id>.html`) via the URL hash, e.g. `recipe-shell.html#alex-challah`, and renders it.

**Serve over HTTP.** `fetch()` is blocked by `file://` in most browsers. From this directory: `python3 -m http.server`, then open `http://localhost:8000/recipe-shell.html`.

## Adding a new recipe

1. Create `recipes/<my-recipe>.html`. Copy `recipes/alex-challah.html` as a starting point.
2. Edit the two `<script>` blocks in `<head>`:
   - `#recipe-meta` — JSON metadata (see schema below).
   - `#recipe-data` — the recipe's data, recipe-specific SVGs, and `STEPS`. Sets `window.__RECIPE__`.
3. Append a line to `recipes/_manifest.json`: `{ "id": "my-recipe", "title": "My Recipe", "category": "savory" }`.
4. Reload the shell. The recipe appears in the dropdown.

## `recipe-meta` schema

```json
{
  "id": "alex-challah",
  "title": "Alex's Award Winning Challah",
  "category": "savory",        // "savory" | "sweet" | "drink"
  "subtitle": "...", "kicker": "...", "totalTime": "~5 hours total",
  "yield": "2 large loaves", "difficulty": "Gentle & doable",
  "awards": [{ "medal": "gold|silver|blue|rose", "title": "...", "detail": "..." }],
  "modules": ["scaler", "rise", "braid", "toppings"]
}
```

## Modules

`scaler`, `rise`, `braid`, `toppings` are opt-in via `meta.modules`. `checklist`, `ingredients`, `steps`, `tips` are always shown when a recipe is loaded. Omitted modules' DOM stays hidden and their data can be empty arrays.

## Recipe data shape

`window.__RECIPE__` must export: `INGREDIENTS`, `TOOLS`, `STEP_USES`, `TOPPINGS`, `BRAIDS`, `TIPS`, `SCROLL_TIPS`, `STEPS`, `SVG_LOCAL`, `INITIAL_STATE`. `STEPS` is a pure function `(state, helpers) => stepsArray`; helpers includes `riseFactor`, `formatHours`, `selectedBraidLabel`, `selectedToppingsLabel`, `getCurrentRiseSeconds`. Generic icons (`SVG.ing.*`, `SVG.tool.*`, `SVG.top.*`, `SVG.swap.*`, `SVG.tip.*`) come from the shell — reference them directly. Recipe-specific illustrations (hero, braid patterns, step illustrations) go on `SVG_LOCAL`.

## Categorization rule

`category` lives only in the recipe's meta JSON. The shell never hard-codes recipe IDs. If a dish is served savory (e.g. challah on a Shabbat table with sesame as default topping), it's `savory` even if the dough is enriched with honey.
