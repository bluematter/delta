# Delta

Type a topic or paste notes, get an editable slide deck. Present it in the browser, export to PDF or PPTX. An open-source alternative to tools like Gamma.

[![Demo](docs/demo.gif)

![Powered by Wireflow](https://img.shields.io/badge/images-powered%20by%20Wireflow-7c8cff)](https://www.wireflow.ai/?utm_source=github&utm_medium=oss&utm_campaign=delta)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Delta editor](docs/editor.png)

![Create a deck](docs/create.png)

## Powered by Wireflow

Slide images come from the [Wireflow](https://www.wireflow.ai/?utm_source=github&utm_medium=oss&utm_campaign=delta) API. Set `WIREFLOW_API_KEY` and every image slot can be filled from its prompt, one slide at a time or all at once. Without a key, image slots use gradient placeholders that are labeled as placeholders in the editor. The media layer is a small provider interface, so video and voice from the same API can slot in later.

Delta has no analytics and no telemetry. The only tracking is the UTM tag on Wireflow links.

## What it does

- Writes a structured outline from a topic or pasted notes: titles, bullets, speaker notes, a layout per slide and an image prompt
- 4 themes (Paper, Signal, Roast, Cobalt), 9 layouts (cover, section, list, cards, image left, image right, full bleed, quote, big number), all 16:9
- Prompt, then an editable outline, then the deck streams in slide by slide
- Instant theme swap from a live gallery (`T`, or `1` to `4`) and a shortcut list on `?`
- Inline editing: click any text. Enter adds a bullet, Backspace on an empty one removes it
- Reorder by dragging thumbnails, plus add, duplicate and delete
- Present mode: fullscreen, arrow keys, `N` for notes, `Esc` to exit
- Export to PDF (print to PDF, one slide per page) and PPTX with speaker notes
- No accounts, no database. Decks live in `localStorage`, with JSON export and import
- A built-in sample deck shows every feature with no keys at all

## Quick start

```bash
pnpm install
cp .env.example .env.local   # add keys, or skip and use the sample deck
pnpm dev                     # http://localhost:3100
```

## Environment variables

| Variable | Required | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | For outlines | Key for the model that writes outlines. Without it, use the sample deck or import JSON. |
| `ANTHROPIC_MODEL` | No | Model id. Defaults to `claude-sonnet-5-5`. |
| `WIREFLOW_API_KEY` | For images | Turns on AI slide images. [Get a key](https://www.wireflow.ai/?utm_source=github&utm_medium=oss&utm_campaign=delta). |
| `WIREFLOW_IMAGE_MODEL` | No | Any text to image model slug Wireflow lists. Defaults to `flux-schnell`. |
| `OUTLINE_PROVIDER` / `MEDIA_PROVIDER` | No | Pin a provider by id when more than one is registered. |
| `DELTA_DEMO` | No | Set to `1` for demo mode: a fixed 8 slide pitch deck and local placeholder images from `public/demo`. No keys, no network. Used for screenshots and recordings. |

Keys stay on the server. The browser only learns whether a feature is on (`GET /api/config`).

## How it fits together

```
src/
  app/page.tsx              create form, deck list, sample, import
  app/deck/[id]/page.tsx    editor: rail, stage, notes, export, present
  app/api/outline           POST topic -> outline JSON (structured output)
  app/api/media             POST prompt -> hosted image URL
  lib/llm/                  OutlineProvider interface + one implementation
  lib/media/                MediaProvider interface (image, video, voice) + Wireflow
  lib/themes.ts             theme tokens, placeholder gradients
  lib/export-pptx.ts        PPTX export
  lib/brand.ts              product name in one place
  components/SlideView.tsx  one renderer for editor, thumbnails, present and print
```

Slides are sized with CSS container units, so the same component renders a thumbnail, the editor, fullscreen and a printed page without any scaling code.

To add a model provider, implement `OutlineProvider` in `src/lib/llm/` and register it in `index.ts`. Same pattern for media in `src/lib/media/`.

## Roadmap

- [ ] Open in Wireflow: the export menu already writes a board-ready file; one-click import is next
- [ ] Video and voice-over per slide through the media provider
- [ ] Regenerate or rewrite a single slide with a prompt
- [ ] Charts and tables as layouts
- [ ] Custom themes from a brand color and font
- [ ] Share link (read-only) without a database
- [ ] More outline providers

## License

MIT
