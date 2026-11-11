# Lumora frontend

Next.js App Router frontend for Lumora. Run it from the workspace root (`../`):

```bash
pnpm install
pnpm dev
```

Copy `.env.example` to `.env.local` before starting. The frontend runs at <http://localhost:3100> and includes public services, customer auth, staff profile, and admin management for studio, photographers, categories, and packages. See the workspace root `README.md` for database, Mailpit, seed, and test setup. The root `pnpm-lock.yaml` is the only lockfile.

The landing page uses fixed sample content in `components/landing/landing-data.ts` and local images in `public/landing/`. Its gallery, visual stories, preparation guides, FAQ, help panel, and consultation drawer are interactive demos. The consultation form does not send or store data.

## Service page template

The service directory at `/services` includes a fixed sample catalog and links to a reusable detail page for each service. All 11 sample services are defined in `lib/service-template-data.ts`. Edit a service's `slug`, `title`, `image`, `summary`, `intro`, `highlights`, `plans`, `gallery`, `steps`, and `faqs` there. Image paths point to files in `public/landing/`; add or replace local images there. New entries automatically appear in the directory and use `/services/{slug}` plus `/services/{slug}/booking`.

The booking form is a UI demo: it shows a local preview and does not send or save personal information. Connect it to a booking API before using it for real requests. Published packages from the existing API still appear in the "Gói chụp đang mở" section and retain their original detail pages.
