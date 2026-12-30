# Design

Personal site for Muhammad Hammad Khan. Static HTML, CSS and vanilla JavaScript, served from the repository root.

## Look

The first screen is a warm embedding field: the same work points as the map, sitting in the shader. Type is Anybody for the name and interface, Libre Baskerville for body text.

- Background `#24180f`
- Text `#f7efe2`
- Accent `#f0c36a`

## Page

1. First screen: name, Senior Agentic AI Engineer, London, one line on the work, and the career path, over the field.
2. Map: drag or swipe to turn. A topic chip brings matching work forward and filters the linked list.
3. Start here, Now, selected work, experience, writing, education, links.

Career history is ordinary HTML and stays readable with JavaScript off.

## Motion

The shader, the hero field, and the map pause when they leave the screen. Pointer, touch, and scroll move the field. Headings shift letter-spacing slightly when they enter view. Chart bars grow in once. `prefers-reduced-motion: reduce` stops the motion.

## Copy

Public finished work only. No phone, email, patent, or internal Expedia project names or metrics. EG-LLM is a lodging model. Alibaba Group, not a marketplace brand.
