# CLAUDE.md

## Overview
"What I Did This Summer" (Summer 2024) is a static personal site that shows off hobbies. It is plain HTML with inline CSS and inline vanilla JS. There is no framework, no build step, and no dependencies. To run it, open `homePage.html` in a browser or serve the folder with any static server.

## Structure
- `homePage.html`: the landing page. Hobby cards (`.wrapper`) link to the category pages. It also has:
  - a dark-mode toggle (`#theme-toggle` adds or removes `body.dark`)
  - a search filter (`#search-bar` matches against the `.rbtn` link text)
  - a "+" button (`#add-hobby`) that adds a hobby card from an uploaded image (FileReader → data URL)
- Category pages: `books.html`, `TV_Movies.html`, `videos.html`, `Songs.html`, `webProjects.html` (currently **empty**).
- Images (`.jpg`, `.JPG`, `.PNG`, `.WEBP`, `.jpeg`) sit flat in the project root and are referenced by relative filename. Match the filename case exactly (e.g. `MidnightLibrary.JPG`, `sm.WEBP`), because hosting is case-sensitive.

## Conventions
- Every page is self-contained: `<style>` goes in `<head>` and `<script>` goes at the end of `<body>`. There are no shared CSS or JS files, so a cross-page style change has to be repeated on each page.
- Category page layout: a `header` (Material Icons), then `.content` (flex), which holds an `aside` sidebar nav and a `main` area of item cards.
  - Sidebar links use `.nav-link`. The current page's link gets `.active`, and its `<span>` gets `id="active-span"`.
  - The sidebar is copied into every category page. If you add or rename a page, update every sidebar and the card on `homePage.html`.
- Palette: orange accent `#FF6E43`, navy hover `#073054` / `#0B3A92`, light blue `#9BD0FF`, home background `#F8EF96`.
- Fonts: Indie Flower (home page), Material Icons (category pages).
- Anything a user adds through `prompt()` and the file input lives only in the DOM. Nothing persists across reloads.
- `books.html` has a "Recommend Books" button. It uses bag-of-words cosine similarity between `readingHistory` and a hardcoded `bookDatabase`.

## Known issues
- `homePage.html` footer links use `herf` instead of `href`, so they don't work.
- `homePage.html`: `hobbyName` is declared inside the `#add-hobby` click handler but used in the `#file-input` change handler. Adding a hobby throws a ReferenceError.
- `webProjects.html` is empty, but the home page and the sidebars link to it.
- The sidebar "About" link points to `#`.

## Testing
There are no automated tests. To check a change, open the pages in a browser and try:
- navigation between pages
- the dark-mode toggle and search on the home page
- the add (+) buttons and book recommendations
