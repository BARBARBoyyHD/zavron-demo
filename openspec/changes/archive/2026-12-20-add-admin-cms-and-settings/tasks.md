# Tasks — add-admin-cms-and-settings

## 1. Destinations
- [x] 1.1 `/admin/destinations` table (status, featured, package count, edit link)
- [x] 1.2 Destination form (shared for new/edit): slug auto-gen, cover/gallery, highlights, places, SEO, status; unique slug + publish validation
- [x] 1.3 Archive instead of delete when bookings exist

## 2. Packages
- [x] 2.1 `/admin/packages` table
- [x] 2.2 Package form: destination select, durations, price IDR, travelers range, inclusions/exclusions, info, status, SEO
- [x] 2.3 Itinerary day editor (add, edit, remove, move up/down)

## 3. Content
- [x] 3.1 `/admin/content/homepage` form + Save Draft / Preview / Publish
- [x] 3.2 `/admin/content/pages` list + editor for static pages
- [x] 3.3 Public pages read published homepage content and About page

## 4. Media, users, settings
- [x] 4.1 `/admin/media` grid, add by URL, upload (type + 2 MB limit), alt text, copy URL, delete
- [x] 4.2 `/admin/users` list, create, role change, activate/deactivate, last-admin guard
- [x] 4.3 `/admin/settings` sections + reset demo data (admin only, confirm dialog)

## 5. Verify
- [x] 5.1 Publish destination/package → appears publicly; draft does not
- [x] 5.2 `npm run lint`, `npm run build` pass
- [x] 5.3 Archive this change and the earlier phases; validate specs with `openspec validate --strict`
