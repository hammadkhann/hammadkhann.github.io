# Design system

Personal site for Muhammad Hammad Khan. Static HTML, CSS and vanilla JS, served from the repo root.

Direction: **The exploded answer.** An agent answers well only when it first retrieves the right material and then chooses among it. The homepage takes one invented request apart into Retrieve, Recommend and Act.

## Principles

- Say the role in the first screen: Senior Agentic AI Engineer, London, eight years of search and recommendation.
- Put the craft into one interaction. The rest of the page stays quiet and readable without it.
- Career history is normal HTML. The illustration is labelled as invented sample data, not a live model and not an employer system.
- One colour field, two typefaces, one accent.
- Do not copy another person's signature detail. The three-plate mark belongs to this site.

## Don't

- No chatbot window, typing effect, fake live log, glowing network, or 3D.
- No autoplay. Nothing in the hero moves until the visitor acts.
- No phone, email, patent, or internal Expedia project names or metrics.
- No "hotel" for EG-LLM. No TypeAhead. Alibaba Group, not a marketplace brand.
- No blue-purple gradients, neon, glass, or drop shadows.
- No icon grids, pill badges, or filler subtitles.
- Plate marks only where the mapping is true.
- No demo posts. Writing lists only the three published external pieces.

## Type

Self-hosted.

| Role | Face | Size | Notes |
| --- | --- | --- | --- |
| Name | Archivo, width 125, weight 750 | up to about 104px, line-height 0.9 | Hero |
| Section title | Archivo, width 112, weight 700 | 2rem | |
| UI and short text | Archivo, normal width | 1rem to 1.125rem | Tabular figures for numbers |
| Case studies and long text | Literata | 1.125rem, line-height 1.6 | Measure about 65ch |
| Meta | Archivo | 0.8125rem | Secondary colour |

## Colour

Hero field `#143D36`, hero text `#F1F2E8`, secondary hero text `#C3D2C9`.

Light page `#F0F1EA`, ink `#19302B`, secondary `#4B5D55`.

Dark page `#10241F`, ink `#F1F2E8`, secondary `#C3D2C9`. The hero field stays pine.

Only accent `#F2C94C`, for the chosen path and active states. Dark text `#143D36` sits on the accent. Selected items on the light page use `#143D36`.

## Space and shape

- 8px grid. Max width 1200px.
- Page padding 20px mobile, 32px from 720px.
- 96–128px between desktop sections. 64px on small screens.
- Radius 3px.
- Hit targets at least 44×44px.
- Hero diagram keeps a short reserved height so the finished answer does not jump before script runs. Taking it apart grows the page downward. Controls stay under the diagram.

## Layout

Top bar: Hammad Khan; Work, Experience, Writing, Links.

1. Hero: pine field. Name and title first on mobile. Diagram beside the name from 900px.
2. Three case studies: Problem, Decision, What I checked.
3. Experience: compact list. Newest role open. Older roles in native `details`.
4. How retrieval works: the ColBERT token demo, drawn as plates.
5. Writing: three external posts, newest first, each with a small diagram and marked External.
6. Education and links, including Substack and Medium.

## Hero interaction

The first view is the finished answer to “Dinner tonight, nothing fussy.” With no extra constraint, the plan is roast chicken. Vegetarian or no-oven moves it to mushroom risotto. Under an hour moves it to sheet-pan salmon.

**Take it apart** separates three SVG plates:

- Retrieve: candidate notes, matched words marked.
- Recommend: the same notes reordered after a constraint.
- Act: the plan, and a check that drops an option that breaks a constraint.

Constraint chips sit under the diagram: vegetarian, no oven, under an hour. They move items between layers. The sample request is a kitchen listing, not a travel product.

On small screens the three stages are a vertical list.

The caption says the illustration is hand-built, uses invented sample listings, and is not a live model or an Expedia system.

## Motion

- Plate separation uses the Web Animations API on `transform` and `opacity`, only after Take it apart.
- `prefers-reduced-motion: reduce` switches states with no movement.
- No `requestAnimationFrame`. No canvas. No library.

## Accessibility

Skip link, visible focus, keyboard chips and buttons, live region for the plan. Meaning is not carried by colour alone: plates are named, rejected items say why.

## Case-study marks

- Learning to Boost: Recommend.
- Search recall at Alibaba Group: Retrieve.
- Conversational memory: Retrieve and Act.
- ColBERT dissertation: Retrieve.
- EG-LLM has no plate mark. Post-training is not one of the three plates.
