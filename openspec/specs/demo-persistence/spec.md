# demo-persistence Specification

## Purpose
TBD - created by archiving change add-demo-data-layer. Update Purpose after archive.
## Requirements
### Requirement: Versioned localStorage store is the single source of truth
All demo data SHALL live under one versioned localStorage key. On first load (or when the
stored version is missing) the store SHALL seed from the bundled seed module. Every
mutation SHALL go through store actions that persist immediately and notify subscribed
components. A reset action SHALL restore the seed data.

#### Scenario: First visit seeds the store
- **WHEN** a visitor opens the app with empty localStorage
- **THEN** the store writes the seed data under the versioned key and renders seeded content

#### Scenario: Mutation persists across reload
- **WHEN** an admin changes a booking status and reloads the page
- **THEN** the updated status is still present after the reload

#### Scenario: Other tabs stay in sync
- **WHEN** the store is mutated in one tab
- **THEN** other open tabs receive the `storage` event and re-render with the new data

#### Scenario: Reset restores seed data
- **WHEN** the admin triggers "Reset demo data"
- **THEN** the store is replaced with the seed data and the app reflects it immediately

### Requirement: Domain model mirrors the product spec
The store SHALL model the `spec.md §12` entities: User, Destination, TravelPackage,
PackageItinerary, Customer, Booking, BookingStatusHistory, BookingNote, Payment, Media,
ContentPage, HomepageContent, SiteSetting, ContactInquiry and AuditLog, with stable
non-sequential string ids and createdAt/updatedAt timestamps.

#### Scenario: Booking keeps a price snapshot
- **WHEN** a booking is created from a package
- **THEN** it stores `pricePerPersonSnapshot`, `currency` and `estimatedTotal` copied at creation time

#### Scenario: Destination-only request has no total
- **WHEN** a booking request is submitted without a package
- **THEN** `packageId` is null and `estimatedTotal` is null

### Requirement: Shared business rules are defined once
All booking status transitions, price calculation, reference generation, formatting and validation schemas SHALL be defined once in `src/lib/` and reused by every page and form:
- Statuses: PENDING, CONTACTED, CONFIRMED, COMPLETED, CANCELLED; COMPLETED and CANCELLED are terminal.
- Allowed transitions: PENDING→{CONTACTED,CONFIRMED,CANCELLED}; CONTACTED→{CONFIRMED,CANCELLED}; CONFIRMED→{COMPLETED,CANCELLED}.
- `estimatedTotal = pricePerPerson × travelerCount`, stored as integer rupiah.
- Booking reference format `JI-YYYY-XXXX`, unique in the store.
- Phone numbers normalized to Indonesian `+62` form where possible; emails lowercased/trimmed.

#### Scenario: Invalid transition is rejected
- **WHEN** an action tries to move a COMPLETED booking to PENDING
- **THEN** the transition is refused and the booking stays COMPLETED

#### Scenario: Travel date cannot be in the past
- **WHEN** a booking form is submitted with yesterday's date
- **THEN** validation fails with a message on the travel date field and no booking is created

#### Scenario: Money renders as rupiah
- **WHEN** a price of 14500000 is formatted
- **THEN** the output is `IDR 14.500.000`

### Requirement: Design foundation follows DESIGN.md
The app SHALL define the palette tokens (primary `#164C42`, dark `#142522`, surface
`#F7F5EF`, muted text `#596862`, accent `#E8C68E`, border `#E1E5E1`) as Tailwind v4 theme
tokens, load Playfair Display (headings) and Manrope (body) through `next/font`, and expose
shadcn/ui primitives. Icons SHALL come from `react-icons` and animation from `motion`.

#### Scenario: Theme tokens drive the UI
- **WHEN** a component uses `bg-primary` or `text-secondary-text`
- **THEN** it resolves to the DESIGN.md color, not a default Tailwind color

### Requirement: Imagery has a graceful fallback
Seed content SHALL reference Unsplash images. An `AppImage` component SHALL render a
tinted placeholder when a remote image fails to load, so layouts never break on missing assets.

#### Scenario: Broken image URL shows placeholder
- **WHEN** an image URL fails to load
- **THEN** the component shows a neutral placeholder with the same aspect ratio and the layout does not shift

