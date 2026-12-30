# Design

Personal site for Muhammad Hammad Khan. Static HTML, CSS and vanilla JavaScript, served from the repository root.

## Look

The first screen is a warm embedding field: the same work points as the map, sitting in the shader. Type is Anybody for the name and interface, Libre Baskerville for body text.

- Background `#24180f`
- Text `#f7efe2`
- Accent `#f0c36a`

## Page

1. First screen: role, name, and the employer path Expedia Group, Flo Health, Cookpad, Huawei, Alibaba Group, over the field.
2. Map: drag or swipe to turn. A topic chip brings matching work forward.
3. Selected work, experience newest first, writing, education, links.

Each job, project, and post is written once. Career history is ordinary HTML and stays readable with JavaScript off.

## Motion

The shader, the hero field, and the map pause when they leave the screen. Pointer, touch, and scroll move the field. Chart bars grow in once. Map drag tracks the pointer, then coasts on release. `prefers-reduced-motion: reduce` keeps the field and map still and shows the bars at full length.

## Copy

Public finished work only. No phone, email, patent, or internal Expedia project names or metrics. EG-LLM is a lodging model. Expedia Group work on this site is EG-LLM post-training and agent evaluation. Alibaba Group, not a marketplace brand.
