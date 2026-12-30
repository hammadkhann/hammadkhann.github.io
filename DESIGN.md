# Design system

Personal site for Muhammad Hammad Khan. Static HTML, CSS and vanilla JS, served from the repo root.

## Direction

The page is a ranking slip. Search and retrieval are the through-line of the work, so the homepage opens on a toy late-interaction ranker: query tokens, document tokens, MaxSim matches, and a storage control that collapses each document toward a single `[CLS]` vector. The rest of the page is a short ranked list of facts, not a portfolio template.

One focal point in the first screen: the name, then the ranker.

## Negative constraints

- No blue-purple gradients, neon glow, glassmorphism, or drop shadows.
- No particle fields, decorative icons, pill badges, or filler subtitles.
- No Inter, Space Grotesk, Poppins, or other default “startup” faces.
- No pure `#000000` on `#FFFFFF`.
- No autoplay motion. The ranker moves only after a tap, click, or slider change.
- No invented metrics, testimonials, or project claims.
- No email address or phone number.
- One accent colour. Rank, match and the current control share it.
- Sections separate by whitespace, not rules stacked on cards.

## Type

Self-hosted, latin subsets:

| Role | Face | Size | Weight | Notes |
| --- | --- | --- | --- | --- |
| Hero name | Fraunces | `clamp(2.75rem, 12vw, 5.5rem)` | 650 | Line-height 0.95, tracking -0.03em |
| Section title | Fraunces | 1.75rem | 650 | |
| Lede | Figtree | 1.25rem | 400 | Line-height 1.5 |
| Body | Figtree | 1.125rem | 400 | Line-height 1.6, measure ~65ch |
| UI / controls | Figtree | 1rem | 500 | Minimum 16px to avoid iOS zoom |
| Caption / rank | IBM Plex Mono | 0.8125rem | 500 | Tabular numbers |

Scale is a major third (1.25) from 18px body, with the hero pushed well above that.

## Colour

60-30-10. Warm paper, ink, one brick accent.

Light:

- Background `#F2EEE6`
- Ink `#1C1915`
- Secondary `#5C564C`
- Hairline `#D4CDBF`
- Accent `#9C2F1B`
- Accent text on accent fill `#F2EEE6`

Dark:

- Background `#171512`
- Ink `#EDE6D8`
- Secondary `#B7AFA2`
- Hairline `#3A342C`
- Accent `#E08A72`
- Accent text on accent fill `#171512`

Body contrast is at least 4.5:1. Large headings at least 3:1. Match state is shown with rank, labels and underline, not colour alone.

`theme-color` follows the background. `color-scheme` is set on `html`.

## Space and shape

- 8px grid.
- Page padding: 20px mobile, 32px from 720px, max content width 68rem.
- Between sections: 64px mobile, 96px desktop. Within a group: 8–16px.
- Corner radius: 2px everywhere.
- Hit targets: at least 44×44px.
- Ranker stage has a reserved min-height so reordering does not shift the page.

## Layout

Left aligned. Mobile first.

1. Header: wordmark, section links, theme control.
2. Intro: name, title, place, then the ranker.
3. Short bio under the ranker.
4. Selected work as a numbered list.
5. Writing, with a coming-soon card.
6. Education.
7. Links.

From 900px the intro and ranker sit in two columns: name left, ranker right. Controls stay under the ranker visual.

## Motion

- Reorder uses the Web Animations API on `transform` only, 280ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Token match uses a 160ms opacity/underline change.
- `prefers-reduced-motion: reduce` skips animation and reorders instantly.
- No `requestAnimationFrame`. No canvas.

## Ranker rules

- Labelled as a toy. Token overlap, not a trained model.
- Reader-driven: nothing ranks until a query is chosen. The first query is selected on load so the list is not empty, but it does not animate on load.
- Controls sit below the visual.
- Query tokens are buttons. Documents are an ordered list.
- Storage slider: tokens kept per document, from 1 (`[CLS]`) to all tokens.
- Live region announces the new order.
- `touch-action: manipulation` on buttons. The widget does not capture vertical scroll.

## Posts

New interactive pieces live at `/posts/<slug>/index.html`. The list is `/posts/posts.json`, rendered on `/posts/` and in the homepage writing section. A coming-soon entry has no URL.

## Theme

`prefers-color-scheme` on first visit. The header control stores `light` or `dark` in `localStorage`. An inline script in `<head>` applies the theme before first paint.
