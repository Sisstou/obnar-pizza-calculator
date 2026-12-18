# OBNAR PIZZA Calculator

Mobile-first Arabic/French pizza dough calculator with editable recipe ratios, dough-ball and 60×40 tray yield estimates, and local recipe saving.

## Run in GitHub Codespaces

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Open forwarded port 5173. Build with `npm run build`.

## Base recipe (per 4 kg flour)

- Water: 2,000 ml
- Oil in dough: 800 ml
- Tray oil: 200 ml (excluded from dough weight)
- Salt: 80 g
- Sugar: 70 g (editable)
- Instant dry yeast: 44 g (editable)

Dough weight is an estimate: water is treated as 1 g/ml and oil as 0.92 g/ml. Recipes are saved locally in this browser using localStorage; no account or backend is required.
