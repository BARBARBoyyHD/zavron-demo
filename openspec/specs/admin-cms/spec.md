# admin-cms Specification

## Purpose
TBD - created by archiving change add-admin-cms-and-settings. Update Purpose after archive.
## Requirements
### Requirement: Destination management
`/admin/destinations` SHALL list destinations with status and featured flags.
`/admin/destinations/new` and `/[id]/edit` SHALL edit name, slug (auto-generated, editable,
unique), region, short description, description, cover image, gallery, highlights, places to
visit, featured, status (DRAFT/PUBLISHED/ARCHIVED) and SEO title/description. Publishing
SHALL require name, slug, region, short description and cover image. Destinations referenced
by bookings SHALL be archived rather than deleted.

#### Scenario: Duplicate slug is rejected
- **WHEN** an editor saves a destination whose slug already belongs to another destination
- **THEN** the form shows a slug error and nothing is saved

#### Scenario: Publishing requires core fields
- **WHEN** an editor tries to publish a destination without a cover image
- **THEN** validation blocks publishing with a field-level message

#### Scenario: Published destination appears publicly
- **WHEN** a destination's status is set to PUBLISHED
- **THEN** it appears on `/destinations` and in the landing page destinations section

### Requirement: Travel package management with itinerary editor
`/admin/packages` SHALL list packages with destination, duration, price and status.
`/admin/packages/new` and `/[id]/edit` SHALL edit name, slug, destination, descriptions,
cover, gallery, duration days/nights, price per person (nonnegative integer IDR), currency,
min/max travelers (max ≥ min), included/excluded services, important information, featured,
status and SEO fields. The itinerary editor SHALL allow adding, editing, removing and
reordering days, each with day number, title and description. Changing a package price SHALL
NOT alter existing bookings' price snapshots.

#### Scenario: Itinerary days can be reordered
- **WHEN** an editor moves Day 3 above Day 2 and saves
- **THEN** the package detail page renders the new order with sequential day numbers

#### Scenario: Max travelers below min is rejected
- **WHEN** an editor sets max travelers to 1 while min travelers is 2
- **THEN** validation rejects the save

#### Scenario: Historical booking totals do not change
- **WHEN** an editor raises a package price after a booking exists
- **THEN** the existing booking keeps its original price snapshot and estimated total

### Requirement: Homepage content with draft and publish
`/admin/content/homepage` SHALL edit hero (headline, supporting text, background image, CTA
label and destination), featured destinations (ordered selection), featured packages
(ordered selection), about section (heading, description, image, CTA label and destination)
and footer contact/social fields. Content SHALL support Save Draft, Preview and Publish.
The public site SHALL render only the published content; draft edits SHALL not appear publicly.

#### Scenario: Draft does not leak publicly
- **WHEN** an editor changes the hero headline and saves a draft without publishing
- **THEN** the public landing page still shows the previously published headline

#### Scenario: Publish updates public site
- **WHEN** the editor publishes the homepage content
- **THEN** the landing page renders the new hero headline

### Requirement: Static page management
`/admin/content/pages` SHALL manage About, Contact introduction, FAQ, Terms and Privacy pages
with title, slug, content, SEO title, SEO description and status (DRAFT/PUBLISHED). The
public `/about` page SHALL render the published About page content as plain text paragraphs.

#### Scenario: About page reflects published content
- **WHEN** the About page is published with new content
- **THEN** `/about` renders the updated content

### Requirement: Media library
`/admin/media` SHALL list media with search and preview, allow adding an image by URL or
uploading an image file (JPEG/PNG/WebP, max 2 MB in the demo), editing alt text, copying URL
and deleting unused items. Uploads SHALL validate file type and size, and never trust the
original filename as an identifier.

#### Scenario: Oversized upload is rejected
- **WHEN** a user uploads a 5 MB image
- **THEN** the upload is refused with a size error and no media item is created

#### Scenario: Alt text edit persists
- **WHEN** a user edits alt text and reloads
- **THEN** the media item retains the new alt text

### Requirement: User management is administrator-only
`/admin/users` SHALL be restricted to Administrators. It SHALL list users, create a staff
account (name, email, role, active), change role, activate/deactivate, and SHALL refuse to
deactivate or demote the last active Administrator. Passwords SHALL never be displayed.

#### Scenario: Last admin cannot be deactivated
- **WHEN** an administrator tries to deactivate the only active Administrator
- **THEN** the action is rejected with an explanation

#### Scenario: Non-admin cannot open user management
- **WHEN** a Booking Staff user opens `/admin/users`
- **THEN** an access-denied state is shown

### Requirement: Site settings
`/admin/settings` SHALL edit General (brand name, tagline, time zone), Contact (email,
WhatsApp, address, social links), Booking (notification email, minimum advance booking days,
instructions), SEO (default title, description) and Notifications (email enabled, staff
recipient) settings. Changes SHALL be used by the public site (contact details, footer,
booking rules that are applicable client-side) and recorded in the audit log.

#### Scenario: Contact settings update the footer
- **WHEN** the administrator changes the contact email in settings
- **THEN** the public footer and contact page show the new email

### Requirement: Reset demo data
`/admin/settings` SHALL offer a confirmation-guarded "Reset demo data" action for
Administrators that restores the seeded store and returns the user to the dashboard.

#### Scenario: Reset restores seeded state
- **WHEN** the administrator confirms reset
- **THEN** all collections return to their seed values and the audit log records the reset

