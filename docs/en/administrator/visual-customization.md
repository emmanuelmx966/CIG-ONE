# Visual Customization from the Browser

> Logo, favicon, colors, theme and application name are customized **without touching code or recompiling**, per deployment (each client has its own row in `branding_settings`). Changes: *Administration → Visual customization* (port 8081).

## What can be customized

| Element | Detail | Mechanism |
| --- | --- | --- |
| **App name** | Tab title, login and sidebar title | `branding_settings.app_name`, injected via `generateMetadata` |
| **Logo** | PNG, SVG or WebP ≤ 2 MB | `branding_settings.logo_data` (bytea) served at `/api/branding/logo` |
| **Favicon** | PNG, SVG or ICO ≤ 512 KB | `branding_settings.favicon_data`, served at `/api/branding/favicon`; the browser updates `<link rel="icon">` without reloading |
| **Colors** | primary, secondary, accent, background, surface, text | CSS variables `--brand-*` on `:root`, mapped by Tailwind v4 (`@theme inline`) |
| **Theme** | light / dark / system | `.dark` class + stored preference |

## How it works inside

1. **Persistence**: the `branding_settings` table stores everything (including logo and favicon binaries) in PostgreSQL; backing up the database includes the customization.
2. **Injection**: each app's root layout reads the row and emits a `<style id="cig-branding">` block with the CSS variables on every request — nothing is compiled in.
3. **Validation**: hex colors `#RRGGBB` (SQL constraint too), allowed MIME types and sizes, name 1-100 characters.
4. **Immediate application**: on save, the form applies the variables to the current document and refreshes the favicon with a cache-busting parameter. In the general system the change is visible on the next navigation (per-request rendering).
5. **Per-client isolation**: being a per-deployment table, two clients on two databases (or schemas) never share branding.

## Live preview

The right-hand preview panel shows the live effect of colors and name (surface, cards, buttons) before saving. The *Preview* button applies the palette to the whole page without writing to the database.

## Tests that guarantee it

- `tests/integration/branding.test.ts` — persistence, color/MIME/size validation, binary serving, removal, audit of who changed it.
- E2E steps 17-19: color change + logo upload from `:8081`, immediately visible on `:8080`.
