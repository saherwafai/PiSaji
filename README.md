# PiSaji — ⲡⲓ ⲥⲁϫⲓ

**PiSaji** (Coptic for *The Word*) is an open-source church presentation app built for Coptic Orthodox and other liturgical communities. It displays hymns, prayers, and readings on screen during services — supporting multiple languages side by side (Arabic, French, English, Coptic, and more).

🌐 **Live at [pisaji.ca](https://pisaji.ca)**

---

## What it does

- Browse a library of hymns, prayers, and readings
- Present any item fullscreen with clean, readable layouts
- Display multiple languages in parallel columns or rows
- Keyboard-navigable slide-by-slide during a service

## How it works

Content lives as plain JSON files in `src/content/hymns/`. Each file describes a hymn's slides, languages, and structure. The app reads all JSON files automatically — **no code changes needed to add new content**.

```json
{
  "id": "my-hymn",
  "type": "hymn",
  "title": { "ar": "...", "fr": "..." },
  "tags": ["resurrection"],
  "slides": [
    {
      "id": "chorus",
      "type": "chorus",
      "content": {
        "ar": ["line 1", "line 2"],
        "fr": ["ligne 1", "ligne 2"]
      }
    }
  ],
  "createdAt": "2026-01-01",
  "updatedAt": "2026-01-01"
}
```

Every push to `main` triggers a GitHub Actions workflow that builds and deploys the app to GitHub Pages automatically.

## Contributing

We welcome contributions of hymns, prayers, and readings in any language. The easiest way:

1. **Fork** this repository
2. Add a new JSON file to `src/content/hymns/` (or `prayers/`, `readings/`)
3. Open a **Pull Request**

You can also edit files directly on GitHub's web interface — no local setup needed. Once your PR is merged, the content goes live within minutes.

### Content guidelines

- Use the hymn's most common title as the filename (e.g. `agios-o-theos.json`)
- Include content in as many languages as you have — partial translations are welcome
- Pair verses thematically across languages when they aren't direct translations
- Add relevant `tags` to help people find the hymn (e.g. `resurrection`, `advent`, `saints`)

## Running locally

```bash
npm install
npm run dev
```

Requires Node.js 18+.

## Tech stack

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- Deployed via [GitHub Pages](https://pages.github.com)

---

*"In the beginning was the Word." — John 1:1*
