# Project Carousel Block

A native Gutenberg block (`oddpixel/project-carousel`) for showcasing projects in a Swiper-powered image carousel, with cursor-follow, arrow or dot navigation, hover animations and a built-in lightbox.

![Project Carousel block on the frontend: three project images with captions, arrow buttons, pagination dots and the "View Project" cursor button](project-carousel-screenshot.png)

## Development

```bash
npm install
npm run start      # watch build
npm run build      # production build → build/project-carousel/
npm run typecheck  # tsc --noEmit
npm run plugin-zip # distributable zip (build/, includes/, main PHP file)
```

Activate **Project Carousel Block** in WP Admin. The block appears in the inserter under *Media* as "Project Carousel".

## Architecture

| Path | Role |
|---|---|
| `project-carousel-block.php` | Bootstrap: registers the block from `build/project-carousel/block.json` |
| `includes/helpers.php` | PHP side of the attribute → CSS var/class/config mapping, plus item resolution |
| `includes/icons.json` | All SVG icons; used by PHP (render) and TS (editor) |
| `src/project-carousel/block.json` | Attributes and defaults (the contract) |
| `src/project-carousel/shared/` | Types, `style-vars.ts` (TS side of helpers.php), `swiper-config.ts`, `icons.ts` |
| `src/project-carousel/edit.tsx`, `components/` | Editor UI and live Swiper preview |
| `src/project-carousel/render.php` | Server-rendered frontend markup (dynamic block, `save` returns `null`) |
| `src/project-carousel/view.ts` | Frontend: Swiper init, spring-follow cursor, lightbox (vanilla TS, no React) |
| `src/project-carousel/style.scss` | Shared frontend and editor styles, including Swiper's CSS inlined at build time |

### Styling model
Every style attribute becomes a CSS custom property on the block wrapper (`--spc-*`). Responsive attributes are stored as `{ desktop, tablet, mobile }`. An empty tablet/mobile value inherits from the next larger device. They emit `--spc-x`, `--spc-x-tablet` and `--spc-x-mobile`, and `style.scss` resolves inheritance with media queries (mobile < 768px, tablet < 1025px). The same CSS drives the editor iframe, so the Tablet/Mobile preview shows the right values.

JS-driven responsive values (gap, slides per group, speed) use Swiper breakpoints on the frontend. The editor applies the current preview device's values directly.

> **Keep `shared/style-vars.ts` and `includes/helpers.php` in sync.** The editor preview uses the TS version and the frontend uses the PHP version.

## Behaviour notes

- **Icons**: built-in SVG sets (arrow buttons: chevron/arrow/caret/long arrow; cursor button: none/arrow/up-right/plus/eye/expand).
- **Lightbox**: "Link to: Media file" opens a built-in accessible lightbox (keyboard, focus trap, per-block slideshow).
- **Per-device settings**: gap, slides per group, scroll speed, arrow sizes and pagination position can each be set for desktop, tablet and mobile.
- **Fixed-height mode**: only the image gets the fixed height, so the title/caption below it is never clipped.
- **Side-by-side arrow colour** is configurable (default `#47c3e3`).
- The cursor-follow effect and lightbox run on the frontend only. The editor preview uses arrows/dots and doesn't support dragging.
