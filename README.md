# hammadkhann.github.io

Personal site for Muhammad Hammad Khan, Senior Agentic AI Engineer. Static HTML, CSS and vanilla JavaScript. Serve the repository root; there is no build step.

GitHub Pages: deploy from the `main` branch, root folder. The live URL is https://hammadkhann.github.io once the repository is public.

## Local preview

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Add a post

1. Create `posts/<slug>/index.html`.
2. Add an entry to `posts/posts.json` with `slug`, `title`, `status` (`published` or `coming-soon`) and `summary`.

The homepage writing section and `/posts/` read that list.

## Design

See [DESIGN.md](DESIGN.md).
