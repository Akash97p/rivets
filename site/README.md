# Rivets Site

Next.js + shadcn/ui static site for GitHub Pages.

- `npm run dev` — dev at http://localhost:3000 (no basePath locally)
- `npm run build` — static export to `out/` with `basePath: /rivets` for Pages
- Deployed via `.github/workflows/pages.yml` + `.github/workflows/ci.yml`

## Structure

- `app/page.tsx` — landing page
- `components/ui` — shadcn primitives
- `public/branding` & `public/favicon` — copied from `../assets`
