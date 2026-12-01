# AXIOM — Design System & Product Architecture
> Dusk-lit operational workspace for verifiable execution: turning weekly commitments and project workflows into traceable, structured tasks.

**Theme:** Dark Mode (98% Achromatic Editorial + 2% Functional Accents)

**Brand Mark & Wordmark:**
* **Wordmark:** `AXIOM` set in `Geist` Medium (`500`), uppercase, letter-spacing `+0.08em`, color `#ededed`.
* **Isotype (SVG 20x20px):** Minimalist monochrome geometric glyph inside a `4px` radius container (`#ffffff` fill with `#0a0a0a` stroke, or `#161616` fill with `1px` `#e5e5e5` hairline border) representing a verified vector / intersection point.
* **Tagline:** *"Compromisos trazables. Ejecución verificable."*

---

## 1. Visual Philosophy & Tokens — Colors

AXIOM operates as a quiet, high-focus operational workspace: deep matte-black canvases (`#0a0a0a`) carry graphite panels (`#161616`), frosted-glass overlays, pill-shaped controls (`9999px`), and whisper-weight headlines (`500` weight rather than heavy `700` bold). Depth is achieved through surface contrast and `1px` hairline borders—never heavy drop shadows.

### Base & Surfaces (98% Achromatic)
| Name | Value | Token | Role |
|------|-------|-------|------|
| Void Canvas | `#0a0a0a` | `--color-void-canvas` | Primary page background (App Shell base plane). |
| Graphite | `#161616` | `--color-graphite` | Elevated surfaces: project cards, task lists, side drawers, modals, and floating nav. |
| Elevated Surface | `#1f1f1f` | `--color-elevated` | Hover states on task rows, interactive cards, and dropdown menu items. |
| Frosted Glass | `rgba(212, 212, 212, 0.08)` | `--color-frosted-glass` | Translucent overlay panels with `backdrop-filter: blur(8px)` for floating bars and popovers. |
| Snow White | `#ffffff` | `--color-snow-white` | Primary CTA button fill (`+ Crear Tarea`, `+ Nuevo Proyecto`) and high-contrast active states. |
| Bone | `#ededed` | `--color-bone` | Primary readable text (task titles, project names, active commitments). |
| Ash | `#c2c2c2` | `--color-ash` | Secondary body text, project descriptions, meeting notes, and numeric indices (`01`, `02`). |
| Slate | `#686868` | `--color-slate` | Tertiary metadata: timestamps, due dates, task codes (`AX-01`), and subtle counters. |
| Smoke | `#b2b2b2` | `--color-smoke` | Idle/ghost button labels, input placeholders, and inactive navigation tabs. |
| Hairline | `rgba(229, 229, 229, 0.14)` | `--color-hairline` | Standard `1px` structural borders separating rows, panels, and cards. |
| Hairline Strong | `rgba(229, 229, 229, 0.30)` | `--color-hairline-strong` | Focus rings, active input borders, and selected card outlines. |

### Accents & Functional Semantics (2% Chromatic)
| Name | Value | Token | Role |
|------|-------|-------|------|
| Dusk Violet | `#6b62f2` | `--color-dusk-violet` | Brand & active focus accent (active nav indicator, progress bars, `Nueva Función` tag tint). |
| Dusk Violet Wash | `linear-gradient(90deg, transparent 0%, rgba(107, 98, 242, 0.25) 50%, transparent 100%)` | `--gradient-dusk-violet` | Subtle horizontal highlight strip on active tabs or section transitions. |
| Status Pending | `#a3a3a3` | `--status-pending` | Task awaiting start (`Pendiente`). |
| Status In Progress | `#6b62f2` | `--status-progress` | Task actively being worked on (`En progreso`). |
| Status Blocked | `#f59e0b` (12% bg / `#fcd34d` text) | `--status-blocked` | Blocked task (`Bloqueada`) or `High` priority indicator. |
| Status Completed | `#4ade80` (12% bg / `#86efac` text) | `--status-completed` | Completed task (`Completada`) or `En curso` healthy project badge. |
| Tag Bug / Error | `#f87171` (12% bg / `#fca5a5` text) | `--tag-bug` | Subtle warm tint reserved exclusively for `Bug / Error` category pills. |

---

## 2. Tokens — Typography

AXIOM avoids oversized marketing display fonts (`72px`) in favor of a crisp, compact operational hierarchy.

* **DM Sans (`--font-dm-sans`):** Primary UI and reading face (`12px`–`15px`, weights `400` and `500`) for task titles, descriptions, navigation links, tags, and form controls.
* **Geist (`--font-geist`):** Technical and structural face (`12px`–`24px`, weights `500` and `600`) for view headers, project titles, task codes (`AX-01`), dates, and editorial numbered lists (`01`, `02`, `03`).

### App Type Scale
| Role | Family | Weight | Size | Line Height | Letter Spacing | Usage |
|------|--------|--------|------|-------------|----------------|-------|
| Micro / Pill | DM Sans | 500 | `12px` | 1.3 | `+0.02em` | Category tags, origin badges, status pills. |
| Code / Index | Geist | 500 | `12px`–`13px` | 1.4 | `+0.02em` | Task codes (`AX-01`), numbered meeting rows (`01`), dates. |
| Caption / Meta | DM Sans | 400 | `13px` | 1.4 | `+0.01em` | Assignees, timestamps, secondary counters. |
| UI Body / Task | DM Sans | 400 / 500 | `14px` | 1.5 | `0px` | Task titles in list, dropdown items, inputs, buttons. |
| Reading Body | DM Sans | 400 | `15px` | 1.6 | `0px` | Weekly sync notes, detailed task descriptions, commitment quotes. |
| Section Title | Geist | 500 | `18px` | 1.4 | `-0.01em` | Drawer section headers, modal titles. |
| View Header | Geist | 500 | `22px`–`24px` | 1.2 | `-0.02em` | Active project title in context banner and portfolio KPI numbers. |

---

## 3. Tokens — Spacing, Shapes & Elevation

* **Density:** Operational-comfortable (`8px`–`16px` element gaps, `20px`–`24px` panel padding).
* **Max Width:** `1440px` centered container with `24px`–`32px` horizontal viewport padding.
* **Elevation Rule:** Zero heavy drop shadows. Use `1px solid var(--color-hairline)` borders and surface step-ups (`#0a0a0a` → `#161616` → `#1f1f1f`).

### Border Radius
| Element | Value | Token | Usage |
|---------|-------|-------|-------|
| Micro / Avatars / Icons | `4px` (icons) / `9999px` (avatars) | `--radius-icons` | Monochrome SVG icon containers (`4px`) and circular member avatars (`9999px`). |
| UI Controls & Inputs | `10px` | `--radius-ui` | Text inputs, description boxes, commitment quote callouts, secondary buttons. |
| Cards & Panels | `16px`–`20px` | `--radius-panels` | Project cards, context header banner, task list container, side detail drawer. |
| Pills & CTAs | `9999px` | `--radius-pill` | Primary white CTA buttons, floating top navbar, filter chips, category tags, status badges. |

---

## 4. Two-Level Navigation Architecture (Single → Multi-Project)

AXIOM is designed to manage **1 active project today** cleanly while scaling effortlessly to **N projects tomorrow**:

### Level 0: Portfolio / Projects Dashboard (`/`)
* **Floating Top Pill Bar:** Displays `AXIOM` wordmark on the left, global quick search in the center, and `+ Nuevo Proyecto` white pill CTA on the right.
* **KPI Summary Strip:** 4-column horizontal card (`#161616`, `16px` radius, `1px` hairline) displaying: *Proyectos Activos*, *Tareas Abiertas*, *Compromisos Semanales*, and *% de Cumplimiento*.
* **Projects Grid (2-Column Editorial):**
  * **Active Project Card:** `#161616`, `20px` radius, `1px` hairline, `24px` padding. Displays project prefix badge (`AX`), title, 2-line scope description, Project Lead avatar + name, thin `4px` progress bar (`#6b62f2`), task counters, and `Abrir espacio de trabajo →` ghost pill.
  * **Future Project Slot:** Dashed `1px` hairline card (`#0a0a0a` background, `20px` radius) with centered `+` icon for adding future projects.

### Level 1: Project Workspace (`/projects/[projectId]`)
1. **Floating Top Navigation Pill (`9999px` radius, detached `16px` from top):**
   * *Left:* Back-to-portfolio grid button + **Project Switcher Pill** (`Nombre del Proyecto ▾`) that opens a dark popover to switch projects or create a new one.
   * *Center:* Ghost navigation tabs (`Tareas` | `Seguimiento Semanal` — prepared to add `Bóveda de Archivos` in Phase 2) with a subtle `#6b62f2` active indicator.
   * *Right:* Solid white pill CTA (`#ffffff` bg, `#0a0a0a` text): `+ Crear Tarea`.
2. **Project Context Header Banner:**
   * Full-width horizontal card (`#161616`, `16px` radius, `1px` hairline, `16px 24px` padding) placed directly below the floating nav.
   * *Left (70%):* Project title (`Geist` `22px` weight `500`), status badge (`En curso`), and full project scope description (`DM Sans` `14px` `#c2c2c2`).
   * *Right (30%):* Project Lead (`Responsable`) avatar + name, team member initials stack, and task completion progress bar.

---

## 5. Core Domain Components (Phase 1)

### A. Task Row (`Tareas` Master List)
Compact row in `#161616` (`12px 16px` padding, `1px` bottom hairline, `#1f1f1f` on hover):
1. **Completion Checkbox:** `18px` circle (`1.5px` `#b2b2b2` border; fills `#ffffff` with `#0a0a0a` check when `completed`).
2. **Task Code:** Monospace-style `Geist` `12px` `#686868` (e.g., `AX-01`).
3. **Task Title:** `DM Sans` `14px` weight `500` `#ededed`.
4. **Category Tag Pill (`9999px` radius, `12px`):**
   * Neutral `1px` hairline pills (`#c2c2c2` text): `UI / Visual`, `Lógica / Backend`, `Integración / API`, `Config / Infra`, `Investigación`.
   * Tinted subtle pills: `Nueva Función` (`#6b62f2` 15% bg) and `Bug / Error` (`#f87171` 12% bg).
5. **Origin Pill (`9999px` radius, `12px`):** Indicates `🗓️ Minuta #1` (when generated from a weekly sync) or `Manual`.
6. **Assignee & Due Date:** `20px` circular avatar with member initials (`AG`) + `Geist` `12px` date (`#686868`).

### B. Task Detail Drawer (Right Split Panel — `440px`–`500px` width)
Anchored on the right of the task list (`#161616` background, `1px` left hairline border):
* **Header:** Task code (`AX-01`) + quick status selector pill (`Pendiente` · `En progreso` · `Bloqueada` · `Completada`).
* **Editable Title & Description:** Clean `#0a0a0a` input container (`10px` radius, `1px` hairline).
* **Weekly Sync Commitment Callout (Conditional):** When `originType === 'weekly_sync'`, displays a `#0a0a0a` box (`10px` radius) with a `2px` left `#6b62f2` accent border quoting the exact commitment from the weekly