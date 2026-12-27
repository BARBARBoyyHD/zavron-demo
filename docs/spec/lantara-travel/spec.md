# Nusantara Trails — Product Specification

## 1. Project Overview

Build a complete Indonesian travel booking platform called **Nusantara Trails**.

The platform consists of three applications within one project:

- Public Travel Website
- Content Management System (CMS)
- Admin Dashboard

The website allows customers to explore Indonesian destinations, browse travel packages, and submit booking requests.

The CMS allows staff to manage website content without editing code.

The dashboard allows administrators and booking staff to manage bookings, customers, packages, and operational data.

Google Stitch designs have already been prepared separately.

Use the provided Stitch designs as the primary visual reference.

Implement the actual functionality, database, authentication, authorization, APIs, and integrations required to make the designs work.

---

## 2. Implementation Rules

Before implementation:

1. Inspect the existing repository.
2. Read `AGENTS.md` if available.
3. Inspect the Google Stitch exports and design references.
4. Identify the existing framework and project structure.
5. Reuse existing conventions and dependencies where appropriate.
6. Create an implementation plan.
7. Implement the complete application.
8. Run tests and verify the application.

Do not redesign the provided Stitch screens unnecessarily.

Preserve the visual hierarchy, typography, spacing, colors, imagery, and responsive behavior of the supplied designs.

All interactive elements must work.

Do not leave:

- Fake API integrations
- Placeholder buttons
- Hardcoded production data
- Nonfunctional forms
- Mock authentication
- Unprotected admin routes
- Unfinished navigation
- TODO-only features

Seed data is acceptable for local development.

---

## 3. Brand Identity

### Brand Name

Nusantara Trails

### Tagline

Explore Indonesia, Beyond the Ordinary.

### Brand Personality

- Premium
- Warm
- Authentic
- Cinematic
- Professional
- Modern
- Travel-focused

### Destinations

- Bali
- Raja Ampat
- Nusa Tenggara Timur
- Bandung
- Jakarta

The system must support adding more destinations through the CMS.

### Design Direction

Follow the Google Stitch designs.

Public website:

- Large destination photography
- Full-width hero
- Editorial typography
- Clean navigation
- Clear booking buttons
- Generous spacing
- Natural travel copy

Admin dashboard:

- Clean SaaS interface
- Sidebar navigation
- Compact data tables
- Consistent forms
- Clear status indicators
- Responsive layouts

Avoid:

- Eyebrow headings
- Generic AI landing page sections
- Fake testimonials
- Fake ratings
- Fake customer counts
- Excessive gradients
- Excessive glassmorphism
- Unnecessary animations
- Decorative icons without purpose

### Color Tokens

Use the Stitch design tokens if provided.

Fallback palette:

| Token | Value |
|---|---|
| Primary | #164C42 |
| Primary Dark | #103B33 |
| Background | #F7F5EF |
| Surface | #FFFFFF |
| Text | #142522 |
| Muted Text | #596862 |
| Accent | #E8C68E |
| Border | #E1E5E1 |
| Error | #B42318 |
| Success | #16794A |

### Typography

Use the Stitch fonts if supplied.

Fallback:

- Headings: Playfair Display
- Body: Manrope
- Dashboard: Manrope

---

## 4. Recommended Technology Stack

First inspect the repository.

If the repository already has a suitable stack, continue using it.

For a new project, use the following defaults.

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui for dashboard components
- React Hook Form
- Zod
- Lucide icons

### Backend

- Next.js server-side functionality and Route Handlers
- Service layer for business logic
- Zod request validation
- PostgreSQL
- Prisma ORM

### Authentication

- Auth.js or an existing secure authentication solution
- Secure server-side sessions
- Password hashing with Argon2id if using credentials
- Role-based authorization

### Storage

Development:

- Local storage adapter

Production:

- S3-compatible object storage
- Cloudflare R2 preferred if available

### Deployment

Support:

- Vercel or a Node.js server
- Managed PostgreSQL
- S3-compatible media storage

Avoid requiring Docker for basic local development.

Provide Docker Compose as an optional database setup if useful.

### Testing

- Vitest for unit tests
- Playwright for end-to-end tests
- Integration tests for important API and database operations

---

## 5. System Architecture

Keep the application modular.

Suggested structure:

```text
src/
  app/
    (public)/
      page.tsx
      destinations/
      packages/
      about/
      contact/
      booking/

    (auth)/
      admin/
        login/

    (admin)/
      admin/
        dashboard/
        bookings/
        customers/
        destinations/
        packages/
        content/
        media/
        users/
        settings/

    api/

  components/
    public/
    admin/
    shared/
    ui/

  modules/
    auth/
    destinations/
    packages/
    bookings/
    customers/
    content/
    media/
    users/
    settings/
    audit/

  lib/
    database/
    permissions/
    validation/
    storage/
    email/
    utils/

  types/

prisma/
  schema.prisma
  migrations/
  seed.ts

tests/
  unit/
  integration/
  e2e/

public/
  images/

.env.example
README.md
```

Adapt this structure to the existing framework conventions.

Keep database access on the server.

Separate UI components from business logic.

Use shared validation schemas where appropriate.

---

## 6. User Roles

### Guest

Can:

- Browse destinations
- Browse packages
- Search and filter trips
- View package details
- Submit booking requests
- Contact the travel company

Cannot:

- Access the admin dashboard
- Access other customers' information
- Modify booking records

### Booking Staff

Can:

- View bookings
- Review booking details
- Update booking status
- Manage customer information related to bookings
- Add internal booking notes
- Record payment status

Cannot:

- Manage administrators
- Change system permissions
- Modify global security settings

### Content Editor

Can:

- Manage destinations
- Manage travel packages
- Upload images
- Edit homepage content
- Manage FAQs
- Edit SEO metadata

Cannot:

- Manage users
- Access private customer information unless explicitly granted permission

### Administrator

Can:

- Access all dashboard features
- Manage users and roles
- Manage bookings
- Manage customers
- Manage content
- Manage settings
- View audit logs

Enforce permissions on the server.

Hiding a navigation item is insufficient for authorization.

---

# 7. Public Website

## 7.1 Homepage

Route:

`/`

Implement the provided Stitch homepage design.

### Navigation

Include:

- Nusantara Trails wordmark
- Destinations
- Packages
- About
- Contact
- Book Now

Navigation behavior:

- Transparent over the hero when appropriate
- Solid background after scrolling
- Mobile menu on smaller screens
- Accessible keyboard navigation

### Hero

Use the supplied Stitch hero layout.

Default photography:

Raja Ampat limestone islands and turquoise water.

Headline:

Explore Indonesia,
One Trip at a Time.

Supporting copy:

Discover Bali's coast, Raja Ampat's islands, and unforgettable journeys across Indonesia.

Booking search panel:

- Destination
- Travel date
- Travelers
- Book Now

Behavior:

- Destination options come from published destinations.
- Travel date must be today or later.
- Travelers must be at least 1.
- Book Now carries selected values into the booking flow.
- Preserve selected values when navigating back.

Desktop:

Horizontal booking panel.

Mobile:

Stacked fields and full-width primary button.

### Destinations Section

Heading:

Explore Destinations

Display published destinations from the database.

Each card includes:

- Cover image
- Destination name
- Province or region
- Short description
- Explore destination link

Cards link to destination detail pages.

### Featured Packages

Heading:

Travel Packages

Display featured and published travel packages.

Each card includes:

- Cover image
- Package name
- Destination
- Duration
- Starting price
- View Trip button

If a price is unavailable, show:

Contact for pricing

Do not invent prices.

### About Section

Use the provided Stitch layout.

Content managed through CMS.

Include:

- Brand description
- Travel photography
- Contact or Explore Packages action

### Footer

Include:

- Brand wordmark
- Navigation
- Contact details
- Social links when configured
- Copyright

Do not show empty social links.

---

## 7.2 Destination Listing

Route:

`/destinations`

Features:

- Destination grid
- Search by destination name
- Region filter if data supports it
- Clear filters
- Empty state
- Pagination or load more

Only published destinations are visible publicly.

Each card includes:

- Cover image
- Name
- Region
- Description
- Explore action

---

## 7.3 Destination Detail

Route:

`/destinations/[slug]`

Display:

- Hero image
- Destination name
- Region
- Description
- Photo gallery
- Highlights
- Places to visit
- Available travel packages
- Book Now

Retrieve content by slug.

Return a proper 404 for unknown or unpublished destinations.

SEO metadata must come from the destination record.

---

## 7.4 Package Listing

Route:

`/packages`

Features:

- Search packages
- Filter by destination
- Filter by duration
- Sort by price
- Clear filters
- Responsive cards
- Empty states

Use real database queries.

Persist filters in URL search parameters where practical.

---

## 7.5 Package Detail

Route:

`/packages/[slug]`

Display:

- Package cover image
- Package name
- Destination
- Duration
- Price per person
- Description
- Image gallery
- Day-by-day itinerary
- Included services
- Excluded services
- Important information
- Booking action

Booking summary:

- Selected package
- Price per person
- Travel date
- Travelers
- Estimated total

Price calculations must be verified on the server.

Only published and active packages can be booked.

---

## 7.6 Booking Page

Route:

`/booking`

Support query parameters:

```text
/booking?destination=bali
/booking?package=bali-4d3n
```

Optional:

```text
date=2027-01-15
travelers=2
```

Validate all parameters.

### Booking Form

Fields:

- Destination
- Travel package, when applicable
- Travel date
- Number of travelers
- Full name
- Email
- WhatsApp number
- Additional notes

### Validation

Full name:

- Required
- Trim whitespace
- Reasonable length limit

Email:

- Required
- Valid email format

WhatsApp:

- Required
- Normalize Indonesian numbers where possible
- Support international country codes

Travel date:

- Required
- Cannot be in the past

Travelers:

- Integer
- Minimum 1
- Respect package capacity when configured

Package:

- Must exist
- Must be published
- Must match the selected destination

Notes:

- Optional
- Maximum length enforced

### Booking Summary

Display:

- Destination
- Package
- Travel date
- Travelers
- Estimated total when pricing exists

For destination-only requests without a package:

Show that pricing will be provided by booking staff.

### Submission

Primary button:

Submit Booking Request

On submit:

1. Validate input.
2. Recheck package availability and pricing.
3. Create booking record.
4. Generate unique booking reference.
5. Save price snapshot when applicable.
6. Return success response.
7. Trigger configured notifications.
8. Display success page.

Prevent duplicate submissions using an idempotency key.

Never trust totals supplied by the browser.

---

## 7.7 Booking Success

Route:

`/booking/success/[reference]`

Display:

- Booking request received
- Booking reference
- Selected destination
- Travel date
- Number of travelers
- Current request status
- Next steps

Do not claim payment or reservation confirmation unless verified.

Do not expose private customer details through a guessable reference.

Use a secure access token or authenticated session for booking details.

Provide:

- Back to Home
- Contact Booking Team

---

## 7.8 About Page

Route:

`/about`

CMS-managed:

- Brand introduction
- Company story
- Travel approach
- Images
- Contact action

---

## 7.9 Contact Page

Route:

`/contact`

Include:

- Contact form
- Configured WhatsApp contact
- Configured email
- Office address if available

Form fields:

- Name
- Email
- Subject
- Message

Validate and store submitted inquiries.

Apply rate limiting.

Show success and error states.

---

# 8. Admin Dashboard

Base route:

`/admin`

All admin routes require authentication.

### Layout

Sidebar:

- Dashboard
- Bookings
- Customers
- Destinations
- Packages
- Website Content
- Media Library
- Users
- Settings
- Audit Logs

Show menu items according to permissions.

Top bar:

- Page title
- Current user
- Account menu
- Logout

Provide responsive sidebar behavior.

---

## 8.1 Dashboard Overview

Route:

`/admin/dashboard`

Display real database metrics.

### Summary Cards

- Total bookings
- Pending requests
- Confirmed bookings
- Total customers

Optional:

- Paid revenue

Only calculate revenue from actual recorded payments.

### Charts

Bookings over time:

- Last 7 days
- Last 30 days
- Last 12 months

Destination popularity:

- Number of booking requests per destination

### Recent Bookings

Columns:

- Booking reference
- Customer
- Destination
- Travel date
- Status
- Created at
- View action

### Upcoming Trips

Display confirmed bookings with upcoming travel dates.

No fabricated dashboard data.

Provide useful empty states when there are no records.

---

## 8.2 Booking Management

Routes:

```text
/admin/bookings
/admin/bookings/[id]
```

### Booking Table

Columns:

- Reference
- Customer
- Destination
- Package
- Travel date
- Travelers
- Total
- Booking status
- Payment status
- Created at

Features:

- Search
- Pagination
- Status filter
- Destination filter
- Date range filter
- Sort
- View details

### Booking Status

Use:

- PENDING
- CONTACTED
- CONFIRMED
- COMPLETED
- CANCELLED

Default:

PENDING

### Status Transitions

PENDING:

- CONTACTED
- CONFIRMED
- CANCELLED

CONTACTED:

- CONFIRMED
- CANCELLED

CONFIRMED:

- COMPLETED
- CANCELLED

COMPLETED:

Terminal status.

CANCELLED:

Terminal status.

Enforce transitions on the server.

Administrator corrections, if supported, must be audited.

### Booking Detail

Display:

- Booking reference
- Customer details
- Destination
- Package
- Travel date
- Travelers
- Price snapshot
- Estimated total
- Booking status
- Payment status
- Customer notes
- Internal notes
- Status history

Actions:

- Update status
- Record payment status
- Add internal note
- Open WhatsApp conversation
- Copy booking reference

WhatsApp action should use the configured number and an encoded message.

Never send messages automatically without a configured integration.

---

## 8.3 Payment Tracking

This project initially uses manual payment tracking.

Payment statuses:

- UNPAID
- PARTIALLY_PAID
- PAID
- REFUNDED

Allow authorized staff to record:

- Amount
- Currency
- Payment date
- Payment method
- External reference
- Notes

Payment methods:

- Bank transfer
- Cash
- Other

Store individual payment records.

Calculate paid amount from valid payment records.

Prevent negative payment amounts.

Require appropriate permissions for corrections and refunds.

Do not implement a payment gateway unless explicitly configured.

Do not mark a booking as paid based only on a frontend action.

---

## 8.4 Customer Management

Routes:

```text
/admin/customers
/admin/customers/[id]
```

Customer fields:

- Full name
- Email
- WhatsApp
- Created at
- Updated at

Features:

- Search
- Pagination
- View profile
- Edit contact details
- View booking history

Avoid duplicate customers where possible.

Do not merge customers solely because names match.

Use normalized contact information and explicit conflict handling.

Restrict access to personal information.

---

# 9. CMS

## 9.1 Destination Management

Routes:

```text
/admin/destinations
/admin/destinations/new
/admin/destinations/[id]/edit
```

Fields:

- Name
- Slug
- Province or region
- Short description
- Full description
- Cover image
- Gallery
- Highlights
- Places to visit
- Featured
- Publication status
- SEO title
- SEO description
- Created at
- Updated at

Publication statuses:

- DRAFT
- PUBLISHED
- ARCHIVED

Features:

- Create
- Edit
- Preview
- Publish
- Unpublish
- Archive

Slug must be unique.

Generate slug automatically with manual editing support.

Prevent deletion of destinations referenced by bookings.

Use archiving where historical records exist.

---

## 9.2 Travel Package Management

Routes:

```text
/admin/packages
/admin/packages/new
/admin/packages/[id]/edit
```

Fields:

- Package name
- Slug
- Destination
- Short description
- Full description
- Cover image
- Gallery
- Duration in days
- Duration in nights
- Price per person
- Currency
- Minimum travelers
- Maximum travelers
- Itinerary
- Included services
- Excluded services
- Important information
- Featured
- Publication status
- SEO title
- SEO description

### Itinerary Editor

Allow multiple days.

Each day contains:

- Day number
- Title
- Description
- Optional image

Features:

- Add day
- Edit day
- Remove day
- Reorder days

Validate day ordering.

### Package Rules

- Price must be nonnegative.
- Currency must be supported.
- Maximum travelers must be greater than or equal to minimum travelers.
- Destination must exist.
- Published packages must have required public content.
- Existing bookings retain their original price snapshot when package prices change.

Archive packages with booking history instead of deleting them.

---

## 9.3 Homepage CMS

Route:

`/admin/content/homepage`

Editable sections:

### Hero

- Headline
- Supporting text
- Background image
- Primary button label
- Primary button destination

### Featured Destinations

- Selected destinations
- Display order

### Featured Packages

- Selected packages
- Display order

### About Section

- Heading
- Description
- Image
- CTA label
- CTA destination

### Footer

- Contact email
- WhatsApp number
- Address
- Social links

Provide:

- Save draft
- Preview
- Publish

Draft content must not appear on the public website.

Use structured fields instead of unrestricted HTML.

---

## 9.4 Static Page CMS

Route:

`/admin/content/pages`

Manage:

- About page
- Contact introduction
- FAQ
- Terms and conditions
- Privacy policy

Fields:

- Title
- Slug
- Content
- SEO title
- SEO description
- Publication status

Use a safe rich text format or sanitized HTML.

Do not render unsanitized user content.

Legal content should remain editable and clearly marked for review before production publication.

---

## 9.5 Media Library

Route:

`/admin/media`

Features:

- Upload images
- Search files
- Preview
- Edit alt text
- Copy URL
- Select image for CMS fields
- Delete unused files

Supported formats:

- JPEG
- PNG
- WebP

Validate:

- MIME type
- File extension
- File size
- Image dimensions where useful

Default maximum upload size:

10 MB

Generate unique storage keys.

Do not trust original filenames as storage paths.

Use optimized image variants where supported.

Prevent deletion of media referenced by published content unless references are safely removed.

---

# 10. User Management

Routes:

```text
/admin/users
/admin/users/new
/admin/users/[id]/edit
```

Administrator only.

Fields:

- Name
- Email
- Role
- Active status

Features:

- Create staff account
- Change role
- Deactivate account
- Trigger password reset
- View last login when available

Do not display password hashes.

Do not allow public admin registration.

Prevent deactivation or demotion of the last active administrator.

Use secure password setup or reset tokens with expiration.

---

# 11. Settings

Route:

`/admin/settings`

Sections:

### General

- Brand name
- Tagline
- Logo
- Default language
- Time zone

Default time zone:

Asia/Jakarta

Default currency:

IDR

### Contact

- Email
- WhatsApp
- Address
- Social links

### Booking

- Booking notification email
- Minimum advance booking days
- Default booking instructions
- Booking request availability

### SEO

- Default title
- Default description
- Open Graph image

### Notifications

- Email notification enabled
- Staff notification recipient

Secrets must be stored in environment variables.

Never expose credentials through settings responses.

---

# 12. Database Design

Use PostgreSQL with migrations.

Use UUIDs or another consistent non-sequential identifier strategy.

Include createdAt and updatedAt where appropriate.

## 12.1 User

Fields:

```text
id
name
email
passwordHash
role
isActive
lastLoginAt
createdAt
updatedAt
```

Roles:

```text
ADMIN
BOOKING_STAFF
CONTENT_EDITOR
```

If the authentication library requires additional tables, include them.

---

## 12.2 Destination

Fields:

```text
id
name
slug
region
shortDescription
description
coverMediaId
highlights
placesToVisit
isFeatured
status
seoTitle
seoDescription
createdAt
updatedAt
```

Relationships:

- One destination has many packages.
- One destination has many gallery media references.
- One destination has many bookings.

---

## 12.3 TravelPackage

Fields:

```text
id
destinationId
name
slug
shortDescription
description
coverMediaId
durationDays
durationNights
pricePerPerson
currency
minTravelers
maxTravelers
includedServices
excludedServices
importantInformation
isFeatured
status
seoTitle
seoDescription
createdAt
updatedAt
```

Use Decimal or integer minor units for money.

Do not use floating-point arithmetic for financial totals.

---

## 12.4 PackageItinerary

Fields:

```text
id
packageId
dayNumber
title
description
mediaId
sortOrder
createdAt
updatedAt
```

Unique constraint:

```text
packageId + dayNumber
```

---

## 12.5 Customer

Fields:

```text
id
fullName
email
phone
createdAt
updatedAt
```

Normalize email and phone values.

Customer matching must avoid silently overwriting another customer's details.

---

## 12.6 Booking

Fields:

```text
id
reference
customerId
destinationId
packageId
travelDate
travelerCount
pricePerPersonSnapshot
currency
estimatedTotal
bookingStatus
paymentStatus
customerNotes
createdAt
updatedAt
```

Package ID may be null for a destination inquiry.

Reference must be unique.

Snapshot relevant booking information so later CMS changes do not alter historical bookings.

---

## 12.7 BookingStatusHistory

Fields:

```text
id
bookingId
previousStatus
newStatus
changedByUserId
createdAt
```

Record each transition.

---

## 12.8 BookingNote

Fields:

```text
id
bookingId
authorUserId
content
createdAt
updatedAt
```

Internal notes must never appear in public responses.

---

## 12.9 Payment

Fields:

```text
id
bookingId
amount
currency
method
externalReference
paymentDate
status
recordedByUserId
notes
createdAt
updatedAt
```

Use precise monetary types.

---

## 12.10 Media

Fields:

```text
id
storageKey
url
fileName
mimeType
size
width
height
altText
uploadedByUserId
createdAt
```

Do not expose private storage credentials.

---

## 12.11 ContentPage

Fields:

```text
id
title
slug
content
status
seoTitle
seoDescription
createdAt
updatedAt
publishedAt
```

---

## 12.12 HomepageContent

Fields:

```text
id
version
content
status
updatedByUserId
createdAt
updatedAt
publishedAt
```

Store structured homepage content.

Support draft and published versions.

---

## 12.13 SiteSetting

Fields:

```text
id
key
value
updatedByUserId
updatedAt
```

Validate known setting keys.

Keep secrets in environment variables.

---

## 12.14 ContactInquiry

Fields:

```text
id
name
email
subject
message
status
createdAt
updatedAt
```

Statuses:

```text
NEW
READ
RESOLVED
```

---

## 12.15 AuditLog

Fields:

```text
id
actorUserId
action
entityType
entityId
metadata
createdAt
```

Record important actions:

- Login events
- Role changes
- Booking status changes
- Payment records
- Content publication
- User deactivation

Never log passwords, session tokens, or sensitive secrets.

---

# 13. API Design

Use server-side routes or equivalent framework conventions.

All API responses must use consistent error handling.

Example success:

```json
{
  "data": {
    "id": "example-id"
  }
}
```

Example validation error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted fields.",
    "fields": {
      "email": "Enter a valid email address."
    }
  }
}
```

Use appropriate HTTP status codes.

### Public Endpoints

```text
GET    /api/destinations
GET    /api/destinations/:slug

GET    /api/packages
GET    /api/packages/:slug

GET    /api/content/homepage
GET    /api/content/pages/:slug

POST   /api/bookings
POST   /api/contact
```

Public APIs must return published content only.

### Admin Endpoints

```text
GET    /api/admin/metrics

GET    /api/admin/bookings
GET    /api/admin/bookings/:id
PATCH  /api/admin/bookings/:id/status
POST   /api/admin/bookings/:id/notes
POST   /api/admin/bookings/:id/payments

GET    /api/admin/customers
GET    /api/admin/customers/:id
PATCH  /api/admin/customers/:id

GET    /api/admin/destinations
POST   /api/admin/destinations
PATCH  /api/admin/destinations/:id

GET    /api/admin/packages
POST   /api/admin/packages
PATCH  /api/admin/packages/:id

GET    /api/admin/media
POST   /api/admin/media
DELETE /api/admin/media/:id

GET    /api/admin/content
PATCH  /api/admin/content

GET    /api/admin/users
POST   /api/admin/users
PATCH  /api/admin/users/:id

GET    /api/admin/settings
PATCH  /api/admin/settings

GET    /api/admin/audit-logs
```

Additional endpoints may be created as required.

All admin endpoints must enforce role permissions.

---

# 14. Authentication and Security

### Authentication

Implement:

- Admin login
- Logout
- Session persistence
- Session expiration
- Password reset flow if credentials are used

### Security Requirements

- Hash passwords using a secure password hashing algorithm.
- Use secure HTTP-only cookies for sessions.
- Enforce HTTPS in production.
- Apply CSRF protections appropriate to the authentication framework.
- Validate all server inputs.
- Use parameterized database queries through the ORM.
- Escape or sanitize user-generated content.
- Apply rate limiting to login, booking, contact, and upload endpoints.
- Restrict upload file types and sizes.
- Prevent insecure direct object references.
- Do not expose stack traces in production.
- Store secrets in environment variables.
- Require server-side authorization.
- Avoid sensitive information in logs.

### Admin Creation

Provide a secure local bootstrap command.

Example:

```text
npm run admin:create
```

Read credentials securely from environment variables or interactive input.

Do not ship a default production administrator password.

### Customer Privacy

Collect only information needed for booking.

Do not expose booking records through public list endpoints.

Public booking success pages must use unguessable access tokens or a verified session.

Configure data retention according to business requirements.

---

# 15. Notifications

Use a notification adapter.

### Booking Created

When email is configured:

Send staff:

- Booking reference
- Destination
- Travel date
- Travelers
- Link to admin booking details

Send customer:

- Booking request acknowledgment
- Booking reference
- Next steps

### Booking Status Updated

When configured, notify customers about meaningful status changes.

### Development Mode

If email credentials are absent:

- Use a development notification adapter.
- Record safe diagnostic information.
- Keep booking submission functional.

### Production Behavior

A notification failure must not erase a successfully created booking.

Use a retryable job or outbox pattern for reliable delivery.

Do not claim an email was sent if delivery failed.

---

# 16. Booking Business Rules

### Price Calculation

For a selected package:

```text
estimatedTotal = pricePerPerson × travelerCount
```

Calculate on the server.

Store the price snapshot at booking creation.

Use the configured package currency.

For destination-only requests:

```text
estimatedTotal = null
```

Show pricing as pending.

### Availability

Initial version supports booking requests.

Do not promise live inventory or guaranteed availability without an inventory model.

Staff confirms requests manually.

If package capacity is configured, validate traveler count.

Future inventory support can include:

- Departure dates
- Available seats
- Capacity reservations
- Expiring holds

Do not simulate real-time availability with hardcoded numbers.

### Concurrency

Use database transactions where needed.

Avoid duplicate bookings through idempotency handling.

Use safe updates for status changes and payment records.

---

# 17. UI Component System

Reuse components from Stitch where available.

### Public Components

- Header
- MobileNavigation
- Hero
- BookingSearch
- DestinationCard
- PackageCard
- DestinationGallery
- Itinerary
- BookingForm
- BookingSummary
- Footer
- EmptyState
- LoadingState

### Admin Components

- AdminSidebar
- AdminHeader
- MetricCard
- DataTable
- Pagination
- FilterBar
- StatusBadge
- FormField
- ImageUploader
- MediaPicker
- ConfirmDialog
- Toast
- Breadcrumbs
- DatePicker
- RichTextEditor

### Component Requirements

- Strong accessibility
- Keyboard support
- Visible focus
- Accessible labels
- Consistent disabled states
- Loading states
- Clear errors

Use semantic HTML.

---

# 18. Responsive Behavior

### Desktop

- Full navigation
- Large photographic hero
- Horizontal booking search
- Three-column destination grid
- Dashboard sidebar
- Full data tables

### Tablet

- Two-column card grids
- Compact navigation
- Collapsible admin sidebar

### Mobile

- Compact navigation
- Readable hero text
- Stacked booking fields
- Full-width buttons
- Single-column cards where appropriate
- Responsive admin tables or card rows
- Touch-friendly controls

Minimum interactive target:

44px where practical.

No horizontal page overflow.

Test common viewport sizes:

```text
375px
768px
1024px
1440px
```

---

# 19. SEO

Implement:

- Page-specific titles
- Meta descriptions
- Canonical URLs
- Open Graph metadata
- Sitemap
- robots.txt
- Descriptive image alt text
- Clean slugs

Exclude admin and private booking pages from indexing.

Generate sitemap entries only for published public content.

Use structured data where accurate and supported.

Do not invent review ratings.

---

# 20. Performance

Optimize public pages.

Requirements:

- Responsive images
- Lazy loading below the fold
- Prioritized hero image
- Optimized fonts
- Server rendering where useful
- Pagination for large datasets
- Database indexes
- Avoid unnecessary client-side JavaScript

Cache published content where appropriate.

Invalidate public content caches after publishing.

Never cache private admin data publicly.

---

# 21. Error Handling

Provide user-friendly states for:

- Network failure
- Invalid form input
- Unauthorized access
- Forbidden action
- Missing content
- Upload failure
- Database failure
- Duplicate submission
- Expired session

Use:

- 404 page
- Error boundaries
- Loading skeletons
- Empty states
- Toast notifications for actions

Keep user-entered form data when recoverable errors occur.

Log technical details securely on the server.

---

# 22. Seed Data

Provide development seed data.

### Destinations

1. Bali
2. Raja Ampat
3. Nusa Tenggara Timur
4. Bandung
5. Jakarta

### Sample Packages

Create clearly labeled development examples:

- Bali Cultural Escape
- Raja Ampat Island Journey
- Flores & Komodo Discovery
- Bandung Highland Weekend
- Jakarta Heritage Tour

Include:

- Sample descriptions
- Example itineraries
- Example durations
- Sample pricing marked as development data

Use appropriate location images that are licensed or supplied by the project owner.

Do not hotlink unreliable image URLs.

If actual images are unavailable, use local placeholders during development.

### Additional Seed Data

Development only:

- Example bookings
- Example customers
- Example dashboard activity

Do not seed real-looking payment confirmations in production.

Keep production initialization separate from development seeds.

---

# 23. Environment Variables

Create `.env.example`.

Example:

```env
NODE_ENV=development

NEXT_PUBLIC_APP_URL=http://localhost:3000

DATABASE_URL=

AUTH_SECRET=

STORAGE_DRIVER=local

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_BASE_URL=

EMAIL_PROVIDER=
EMAIL_FROM=
EMAIL_API_KEY=

BOOKING_NOTIFICATION_EMAIL=

ADMIN_BOOTSTRAP_EMAIL=
ADMIN_BOOTSTRAP_PASSWORD=
```

Adapt variable names to the chosen framework and providers.

Never commit actual secrets.

Validate required environment variables on startup.

Use secure configuration for production.

---

# 24. Testing Requirements

## Unit Tests

Cover:

- Booking validation
- Price calculation
- Phone normalization
- Booking reference generation
- Permission checks
- Status transition rules
- Payment calculations

## Integration Tests

Cover:

- Create booking
- Duplicate booking prevention
- Published destination queries
- Published package queries
- Admin authorization
- CMS publishing
- Payment recording

## End-to-End Tests

### Public Booking Flow

1. Open homepage.
2. Select destination.
3. Select travel date.
4. Select travelers.
5. Open booking form.
6. Fill customer details.
7. Submit request.
8. Verify success state.

### Admin Booking Flow

1. Login.
2. Open bookings.
3. Find submitted booking.
4. View details.
5. Update status.
6. Verify status history.

### CMS Flow

1. Login as editor.
2. Create destination.
3. Upload image.
4. Save draft.
5. Publish destination.
6. Verify public destination page.

### Authorization Flow

1. Login as content editor.
2. Attempt to access user management.
3. Verify access is denied.
4. Attempt protected API request.
5. Verify server rejects it.

---

# 25. Implementation Phases

## Phase 1 — Foundation

- Inspect repository
- Configure framework
- Configure TypeScript
- Configure styling
- Create design tokens
- Set up PostgreSQL
- Create database schema
- Run migrations
- Configure environment validation

## Phase 2 — Public Website

- Implement Stitch homepage
- Implement destination listing
- Implement destination details
- Implement package listing
- Implement package details
- Implement responsive navigation
- Implement footer

## Phase 3 — Booking System

- Build booking form
- Implement server validation
- Create booking API
- Implement pricing
- Implement idempotency
- Create success page
- Add notification adapter

## Phase 4 — Authentication

- Implement admin login
- Configure sessions
- Implement role permissions
- Protect admin routes
- Add administrator bootstrap command

## Phase 5 — Dashboard

- Implement sidebar
- Implement dashboard metrics
- Implement booking management
- Implement customer management
- Implement payment tracking
- Implement audit logging

## Phase 6 — CMS

- Destination CRUD
- Package CRUD
- Itinerary editor
- Homepage editor
- Static page editor
- Media library
- Draft and publish workflow

## Phase 7 — Administration

- User management
- Site settings
- Notification settings
- Permission verification
- Security review

## Phase 8 — Quality Assurance

- Run unit tests
- Run integration tests
- Run end-to-end tests
- Verify responsive layouts
- Verify accessibility
- Verify production build
- Fix discovered issues

## Phase 9 — Documentation

Create README.md containing:

- Project overview
- Stack
- Prerequisites
- Local setup
- Environment variables
- Database migration commands
- Seed commands
- Admin creation
- Test commands
- Production deployment
- Storage configuration
- Email configuration

---

# 26. Acceptance Criteria

The project is complete when:

### Public Website

- Homepage matches supplied Stitch design.
- Navigation works.
- Destination data comes from the database.
- Package data comes from the database.
- Search and filters work.
- Destination detail pages work.
- Package detail pages work.
- Booking form validates input.
- Booking requests are saved.
- Booking success state works.
- Mobile layouts are usable.

### CMS

- Editors can create and edit destinations.
- Editors can create and edit packages.
- Editors can manage itineraries.
- Editors can upload images.
- Editors can modify homepage content.
- Drafts remain private.
- Published changes appear on the public website.
- Content with historical references can be archived safely.

### Dashboard

- Admin login works.
- Protected routes reject unauthorized users.
- Dashboard metrics use real data.
- Staff can review bookings.
- Staff can update valid booking statuses.
- Customer booking history works.
- Payment records are stored correctly.
- Administrators can manage staff.
- Audit logs record important changes.

### Engineering

- Database migrations run successfully.
- TypeScript checks pass.
- Lint checks pass.
- Automated tests pass.
- Production build succeeds.
- No secrets are committed.
- README contains complete setup instructions.
- No critical functionality relies on mocked data.

---

# 27. Commands

Provide working scripts for:

```bash
npm install

npm run dev

npm run build

npm run start

npm run lint

npm run typecheck

npm run test

npm run test:e2e

npm run db:migrate

npm run db:seed

npm run admin:create
```

Adjust commands to the actual chosen stack.

Document any additional setup requirements.

---

# 28. Out of Scope for Initial Release

Unless explicitly requested, do not implement:

- Flight ticket booking
- Hotel reservation integrations
- Real-time airline inventory
- Automated payment gateways
- Customer account portal
- AI travel assistant
- Native mobile applications
- Multi-tenant travel agency management

Keep architecture modular enough to support future additions.

---

# 29. Instructions for OpenCode

You are responsible for implementing this specification.

Use the Stitch exports as the visual source of truth.

Inspect existing code before changing files.

Reuse existing components and dependencies where appropriate.

Build working end-to-end functionality.

Do not stop after scaffolding.

Do not implement only the frontend.

Do not replace real database operations with permanent mock arrays.

Do not expose admin functionality without authorization.

Run migrations and tests using the available development environment.

If an external service requires credentials that are unavailable, implement the integration adapter and a clearly documented development fallback.

Do not invent credentials.

If a requirement conflicts with the existing project architecture, choose the smallest maintainable adaptation and document it.

At completion, provide:

1. Implemented features.
2. Important files created or modified.
3. Database migration status.
4. Test results.
5. Build status.
6. Local startup commands.
7. Required production environment variables.
8. Any remaining external configuration.

The final product should be a functional travel booking platform with a public website, CMS, and admin dashboard.