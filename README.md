# Portfolio: Kushagra Agrawal

A static site with no build step and no dependencies.

    python3 -m http.server 4173    # then open http://localhost:4173

| File | What to edit there |
|---|---|
| `index.html` | All text for the hero, research, internships, record and contact |
| `projects.js` | The software list: one entry per project, with its dot scene |
| `main.js` | Figures and controls (measured numbers sit next to the figure that uses them) |
| `jobs.js` | The small working picture for each internship |
| `cpu.js` | RISC-V interpreter running the real `matmul2.hex` |
| `dots.js` | Canvas helpers and the dot font |
| `style.css` | Colours are at the top, in `.paper` and `.ink` |

Fonts are Hanken Grotesk and JetBrains Mono (OFL, licences in `fonts/`).
When the paper's status changes, update "Submitted" in `index.html` (hero, side list and article).
