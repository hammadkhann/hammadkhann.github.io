# Design system

Personal site for Muhammad Hammad Khan. Static HTML, CSS and vanilla JS, served from the repo root.

## Positioning

Senior Agentic AI Engineer, with about eight years in search and recommendation. The page should read as a senior engineer's site: one clear claim, then evidence.

## Status

Content, positioning, information architecture, and the audit of the first build are in place. Visual direction and the hero concept are provisional until the incoming design brief. The current paper, type and ranker are a working draft, not the locked look.

## Audit of the first build

Audited the merged `main` build locally. GitHub Pages was not serving https://hammadkhann.github.io at audit time, so the live URL could not be used. Viewports: 390px and 1440px, light and dark.

| Location | Issue | Cause | Fix |
| --- | --- | --- | --- |
| Hero kicker, meta, OG card | Says Applied Scientist | First brief used that title | Hero, meta, OG and intro now say Senior Agentic AI Engineer |
| Homepage | No experience, skills, or public writing | First brief asked for a short intro and repo list | Add reverse-chronological experience, a compact skills block, and verified writing links |
| `index.html` hero | Name and ranker compete at 1440px | Two large objects share the first screen | Name and role stay the focal point; ranker is quieter and secondary |
| `index.html` bio | Repeats the hero and ends on an interests list | Filler after a short first brief | One short intro paragraph, then experience |
| `#work` | Repo list is the main proof | Career history was out of scope | Experience is the proof. Keep the ColBERT repo on the dissertation line |
| Mobile header | Nav is a second row of four links | Fine at four items; a fifth would crowd | Keep four links: Experience, Writing, Education, Links |
| Ranker controls | Bordered chips are louder than the ranking | Every control has a full border | Selected state uses the accent underline; unselected controls stay quiet |
| Posts page | "Experiments" is as large as the homepage name | Page title reused the hero `h1` size | Inner pages keep the smaller page-title size |
| Writing section | Only a coming-soon card | Public posts were not in the first brief | List the three verified posts, then the coming-soon interactive note |

No blue-purple gradients, neon, glass, or drop shadows were present. Contrast, tap targets, and reduced motion already met the bar. Those stay.

## Principles

- One focal point: the name, then the role.
- Evidence over decoration. Numbers only from the CV.
- Whitespace separates sections. No cards, badges, or icon rows.
- Hero concept is not locked. The current draft keeps a retrieval demo because it shows the search craft under the agentic work.
- Reader-driven motion only.

## Don't

- No hype words, testimonials, or invented metrics.
- No phone, email, patent, or internal Expedia project names.
- No "hotel" for EG-LLM. No TypeAhead. Alibaba Group, not a marketplace brand name.
- No blue-purple gradients, neon, glassmorphism, or drop shadows.
- No decorative icons, pill badges, or filler subtitles.
- No pure `#000000` on `#FFFFFF`.
- No autoplay motion.
- One accent colour.

## Type

Self-hosted latin subsets. Root size 18px.

| Role | Face | Size | Weight | Notes |
| --- | --- | --- | --- | --- |
| Hero name | Fraunces | `clamp(2.75rem, 11vw, 5.25rem)` | 650 | Line-height 0.95, tracking -0.03em |
| Role line | Figtree | 1.25rem | 500 | Under the name |
| Section title | Fraunces | 1.75rem | 650 | |
| Body | Figtree | 1.125rem | 400 | Line-height 1.6, measure ~65ch |
| UI | Figtree | 1rem | 500 | At least 16px |
| Meta, dates, rank | IBM Plex Mono | 0.8125rem | 500 | Tabular numbers |

## Colour

60-30-10. Warm paper, ink, one brick accent.

Light: background `#F2EEE6`, ink `#1C1915`, secondary `#5C564C`, hairline `#D4CDBF`, accent `#9C2F1B`.

Dark: background `#171512`, ink `#EDE6D8`, secondary `#B7AFA2`, hairline `#3A342C`, accent `#E08A72`.

Body contrast at least 4.5:1. Large headings at least 3:1. Rank and match are also shown with numbers and underlines.

## Space and shape

- 8px grid.
- Page padding 20px mobile, 32px from 720px. Max width 68rem.
- Between sections 64px mobile, 96px desktop. Within a role, 8px.
- Radius 2px. Hit targets at least 44×44px.
- Experience rows: date column, then role. Stack on small screens.

## Layout

Left aligned. Mobile first.

1. Header: wordmark, Experience, Writing, Education, Links, theme.
2. Hero: name, role, one sentence, then the ranker.
3. Short intro.
4. Experience, reverse chronological.
5. Skills, three plain groups.
6. Writing: public posts, then the on-site list.
7. Education and the ICMLSC 2019 paper.
8. Links.

From 900px the hero is two columns: identity left, ranker right. Ranker controls stay under the visual.

## Components

- Experience item: dates, employer, role, place, one or two highlights.
- Skills: group label, then a plain sentence of tools. No chips.
- Writing item: title link, source and date in meta.
- Ranker: query tokens, ranked documents, controls below.

## Motion

- Ranker reorder: Web Animations API, `transform` only, 280ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Hover and focus change colour only.
- `prefers-reduced-motion: reduce` skips movement.
- No `requestAnimationFrame`. No canvas.

## Accessibility

- Skip link, visible focus, labelled controls, live region for rank order.
- Meaning is not carried by colour alone.
- Theme follows `prefers-color-scheme`, then the stored choice.

## Ranker

Provisional. The working draft is a toy late-interaction ranker: query tokens, overlap scoring, and a slider that collapses documents toward one `[CLS]` vector. Labelled as token overlap, not a trained model. This may change when the design brief arrives.

## Posts

On-site interactive pieces live at `/posts/<slug>/index.html`. The list is `/posts/posts.json`. Public essays are linked from the homepage and `/posts/`.
