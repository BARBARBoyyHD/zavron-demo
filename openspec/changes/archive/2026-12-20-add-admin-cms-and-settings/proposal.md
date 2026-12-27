## Why

The demo must show that staff can run the travel business without code: manage destinations
and packages (including itineraries), edit homepage and static page content with draft and
published states, manage a media library, manage staff accounts, and configure site settings.

## What Changes

- **Destinations CRM**: `/admin/destinations` list, `/new`, `/[id]/edit` with slug
  auto-generation, cover/gallery from media library or URL, highlights, places to visit,
  featured flag, publication status (DRAFT/PUBLISHED/ARCHIVED), SEO fields; archive instead
  of deleting destinations that have bookings.
- **Packages CRM**: `/admin/packages` list, `/new`, `/[id]/edit` with destination, duration,
  price per person (IDR integer), min/max travelers, itinerary day editor (add/edit/remove/
  reorder), included/excluded services, important info, featured, status, SEO fields.
- **Homepage CMS**: `/admin/content/homepage` editing hero, featured destinations, featured
  packages, about section and footer; save draft, preview and publish; public site renders
  only published content.
- **Static pages CMS**: `/admin/content/pages` managing About, Contact intro, FAQ, Terms,
  Privacy with title, slug, content, SEO and status.
- **Media library**: `/admin/media` with add-by-URL and file upload (localStorage data URL,
  MIME/size validation, 2 MB demo cap), search, preview, alt text editing, copy URL, delete
  unused files.
- **Users**: `/admin/users` admin-only list, create, change role, activate/deactivate,
  preventing deactivation of the last active administrator.
- **Settings**: `/admin/settings` general, contact, booking, SEO and notification sections;
  reset demo data via `dangerous` action visible only to Administrator.

## Capabilities

### New Capabilities
- `admin-cms`: content, catalog, media, user and settings management in the admin area.

### Modified Capabilities
<!-- runs against the demo store and admin shell introduced in earlier changes -->

## Impact

- Routes under `src/app/(admin)/admin/{destinations,packages,content,media,users,settings}`.
- Store actions extended for content publishing, media, users and settings.
- Public pages consume the published values written here.

## Non-goals

- Real file storage (no S3/R2), rich-text HTML editor (plain text/markdown-lite only),
  arbitrary HTML rendering.
