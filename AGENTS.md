# Code style

- Write self-documenting code: use intention-revealing names, named constants, and small well-named functions.
- Do not write comments. If code needs a comment to be understood, rename or restructure it instead.

# Styling

- Use scoped `<style>` blocks in Svelte components and `*.module.css` for styles shared across components.
- Take every color, spacing and shadow from the CSS variables in `src/styles/tokens.css`. Do not hardcode colors; a dark theme depends on the tokens.
- Color a track by setting `data-track` on a container and reading `--track-accent`, `--track-tint` and `--track-wash`.
- Lay out with CSS media queries instead of rendering mobile and desktop variants of a component.
