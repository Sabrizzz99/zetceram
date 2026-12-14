<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- Catalogue data, format rules (destination, shape, thickness) and filtering live in `src/lib/products.ts`; pages only render it. Why: one source of truth for the official formats, covered by `src/lib/products.test.ts` (run with `bunx vitest run`).
- Catalogue presentation uses `sortProductsAlphabetically` without mutating official family data; `ProductCard` is the only product card; `TileFrame` draws each tile whole, horizontally, on white, its longest side filling the card (`cardBox`). Why: mixed alphabetical browsing must preserve filtering and technical classification.
- Model photos are asset pointers under `src/assets/catalogue/<format>/<model-slug>/<tiles|ambiances>/`, read by a glob in `src/lib/products.ts` and ordered by file name. Why: adding a photo is dropping a pointer in the right folder, and the grid thumbnail is always the first tile shot, never a room shot.
- Commercial details and technical values (contact, hours, WhatsApp, proof band, per-format technical sheet) live in `src/lib/business.ts`; an empty string hides the element. Why: the owner supplies them later and nothing may be invented.
- The request form is one dialog (`src/components/quote-dialog.tsx`, opened with `useQuote()`), validated by the schema in `src/lib/quote.ts` on both sides and stored in `quote_requests` (insert-only for visitors). The request type decides which fields show and which are required (visitor availability requests need no company). Why: availability, quote, sample and technical-sheet requests share one flow.
- Availability requests go through `AvailabilityButton` (`src/components/availability-button.tsx`): a WhatsApp link built by `availabilityLink` in `business.ts`, falling back to the form when no number is set. Why: WhatsApp is the owner's single entry point for availability, and one component keeps the message consistent.
- Each model has its own page at `/produits/<slug>` (`src/routes/produits_.$slug.tsx`, body in `src/components/product-detail.tsx`, slug from `productSlug`); it is never an overlay on the list. The catalogue filters travel in the address of both pages (`src/lib/catalogue-search.ts`), and previous/next links use `replace`. Why: the owner wants a real page, with browser Back returning to the filtered grid.
- The desktop display scale is one rule in `src/styles.css` (root font size from 1024px wide, plus the icon rule): sizes are written in rem, never px, and full-height sections use viewport units. Why: the owner wants the whole site drawn smaller on computers only, set in one place.
- Sample and technical-sheet requests e-mail the project's owner with `notifyOwner` after the row is stored (`notifyOwnerOfRequest` in `src/lib/quote.server.ts`, text built by `ownerNotice` in `quote.ts`). Why: no sender domain is configured, and the visitor's answer must depend on the stored request only.
- Enlarging a product visual goes through `src/components/zoom-viewer.tsx` (hover zoom with the mouse, pinch on touch), opened from the 3D tile and the room photo. Why: one viewer for every visual of a model.
- The 3D tile view (`src/components/tile-3d.tsx`) is CSS 3D layers, not WebGL. Why: a flat slab needs no 3D library, and it renders on the server like the rest of the sheet.
- The logo is rendered only through `src/components/brand-logo.tsx` from the original artwork (`src/assets/logo.png`, `logo-horizontal.png`), without a background plate. Why: the owner requires transparency and rejected a redrawn logo.
- Hexagonal 29 × 33 photos are flat asset pointers in `src/assets/hexa/` under the owner's file names (`<model>-[colour-]uni|deco|amb[-N]`), parsed by `hexaVisual` in `src/lib/products.ts`, sizes in `src/assets/hexa/dimensions.json`; these cut-out tile shots carry `contain` and are never cropped; a model with room shots only gets `cover`. Why: the owner delivers hexagons by file name and requires them whole, on white, plain tile first.
- The Inspirations page is driven by one data file, `src/lib/inspirations.ts` (image, place type, model, format, pixel size), with photos as asset pointers in `src/assets/inspirations/`; filters, labels and product links derive from it, and photos open in `ZoomViewer`. Why: the owner adds real installation photos one line at a time, and only place types with photos get a filter.
- The brand palette is declared once in `src/styles.css` (`--cobalt`, `--sun`, `--sky`, `--terracotta`, `--ivory`, `--ink`) and the semantic tokens point at it; small terracotta text uses `text-terracotta-deep`, yellow (`sun`) is used on dark surfaces or as a filled button only. Why: yellow and plain terracotta fail text contrast on white and ivory.
