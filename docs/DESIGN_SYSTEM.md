# DSA Nexus — Design System (Milestone 1.5)

## 1. Visual Identity

DSA Nexus draws from technical monographs, precision developer tools, and calm editorial workspaces. It rejects generic SaaS templates, neon gradients, excessive glassmorphism, and repetitive rounded card grids.

### Colour Tokens (`src/styles/tokens.css`)
| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#141B27` | Primary headings, high-contrast body text, dark 3D canvas |
| `--color-slate` | `#222D3B` | Secondary dark surfaces, code blocks, dark UI panels |
| `--color-paper` | `#F2EFE7` | Primary warm-paper reading background |
| `--color-surface` | `#FFFFFF` | Elevated content surfaces, tables, active drawers |
| `--color-steel` | `#54718B` | Primary interactive accent (links, active nav, buttons) |
| `--color-copper` | `#B8795B` | Secondary accent (Pattern Recognition mode, highlights) |
| `--color-sage` | `#A5B2A0` | Solved / completion indicators, positive progress |
| `--color-divider` | `#DEDCD4` | Hairline borders and structural rules |
| `--color-muted` | `#5E6875` | Captions, metadata, secondary labels |

### Typography
- **Display (`--font-display`):** `Newsreader` (serif) — editorial authority for page titles and section headers.
- **Body (`--font-body`):** `Inter` (sans-serif) — crisp legibility in tables, forms, and UI controls.
- **Code (`--font-code`):** `JetBrains Mono` (monospace) — C++ templates, problem IDs (`#167`, `279B`), and complexity badges.

### Radii, Borders & Shadows
- Crisp, restrained radii: `4px` (`--radius-sm`), `6px` (`--radius-md`), `10px` (`--radius-lg`).
- Structural separation relies on `1px solid var(--color-divider)` hairline rules rather than heavy drop shadows.

### Motion & Reduced Motion
- Transitions use `--ease-editorial: cubic-bezier(0.22, 1, 0.36, 1)`.
- `@media (prefers-reduced-motion: reduce)` disables spatial transforms, parallax, and 3D continuous rotation, preserving opacity feedback and interactive state.
