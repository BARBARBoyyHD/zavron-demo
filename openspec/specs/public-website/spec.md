# public-website Specification

## Purpose
TBD - created by archiving change add-public-website. Update Purpose after archive.
## Requirements
### Requirement: Landing page matches the Stitch hero and design system
The root route SHALL render a cinematic full-bleed hero (Raja Ampat image, dark overlay),
the headline "Explore Indonesia, One Trip at a Time.", supporting copy, and a compact
booking search panel (Destination, Travel Date, Travelers, Book Now). Destination options
SHALL come from published destinations; the date SHALL be today or later; travelers SHALL be
at least 1; submitting carries the values into `/booking`.

#### Scenario: Search panel prefills the booking form
- **WHEN** a visitor selects Bali, picks a future date and 2 travelers, then clicks Book Now
- **THEN** `/booking` opens with destination, date and travelers prefilled

#### Scenario: Past date is blocked
- **WHEN** the visitor selects a date before today
- **THEN** the form shows a validation message and does not navigate

### Requirement: Landing sections render published content
The landing page SHALL render Explore Destinations (grid of published destinations with
cover, name, region, short description), Travel Packages (featured published packages with
cover, name, destination, duration, starting price, View Trip), and the About band — all
from the store, with empty states instead of invented content.

#### Scenario: Only published items appear
- **WHEN** a destination or package has status DRAFT or ARCHIVED
- **THEN** it is not rendered on the public landing page

#### Scenario: Missing price is never invented
- **WHEN** a package has no price configured
- **THEN** the card shows "Contact for pricing" instead of a number

### Requirement: Destinations listing and detail
`/destinations` SHALL provide a card grid, name search, region filter, clear filters and an
empty state. `/destinations/[slug]` SHALL show hero image, name, region, description,
gallery, highlights, places to visit and published packages for that destination, and show
the not-found page for unknown or unpublished slugs.

#### Scenario: Unknown slug shows not found
- **WHEN** a visitor opens `/destinations/does-not-exist`
- **THEN** the public not-found state is rendered with a link back to destinations

### Requirement: Packages listing and detail
`/packages` SHALL support search, destination filter, duration filter and price sort, stored
in URL search parameters, with an empty state. `/packages/[slug]` SHALL show cover, name,
destination, duration, price per person, description, gallery, day-by-day itinerary,
included/excluded services, important information and a booking action.

#### Scenario: Filters survive a reload
- **WHEN** a visitor filters packages by destination and sorts by price, then reloads
- **THEN** the same filters and order are restored from the URL

### Requirement: Booking request flow
`/booking` SHALL accept `destination`, `package`, `date` and `travelers` query parameters,
validate them, and render a form with destination, package (when a destination is chosen),
travel date, travelers, full name, email, WhatsApp number and notes. Submitting SHALL create
a Booking (status PENDING, payment UNPAID, unique reference, price snapshot when a package is
selected) and navigate to `/booking/success/[reference]`. Destination-only requests SHALL
show that pricing is provided by booking staff.

#### Scenario: Successful booking creates a pending request
- **WHEN** a visitor submits a valid booking request for a package
- **THEN** a PENDING booking with the calculated estimated total is stored and the success page shows the reference

#### Scenario: Duplicate submit is prevented
- **WHEN** the submit button is double-clicked
- **THEN** only one booking is created

#### Scenario: Invalid fields block submission
- **WHEN** the name is empty, the email is malformed or the WhatsApp number is invalid
- **THEN** inline errors are shown and no booking is created

### Requirement: Booking success reflects real status
`/booking/success/[reference]` SHALL display the reference, destination, travel date,
travelers and current request status, and SHALL NOT claim payment or reservation
confirmation. Unknown references SHALL show a not-found state.

#### Scenario: Success page shows pending status
- **WHEN** a visitor lands on the success page of a new request
- **THEN** the status reads as pending coordinator confirmation, not confirmed or paid

### Requirement: About and contact pages
`/about` SHALL render CMS-managed about content (published version only). `/contact` SHALL
render a validated contact form (name, email, subject, message) that stores a ContactInquiry
with status NEW and shows a success state, alongside configured email, WhatsApp and address.

#### Scenario: Contact inquiry is stored
- **WHEN** a visitor submits a valid contact form
- **THEN** a NEW ContactInquiry is saved in the store and the success state is shown

### Requirement: Design taste and accessibility
Public pages SHALL use the DESIGN.md palette and Playfair/Manrope typography, semantic HTML,
visible focus states, labelled inputs with error text, alt text on images, reduced-motion
support, and SHALL NOT contain eyebrow labels, fake testimonials, fake ratings, fake
statistics, gradient text, glassmorphism or decorative cards.

#### Scenario: Keyboard navigation reaches primary actions
- **WHEN** a user navigates the public site with the keyboard only
- **THEN** every link, form control and button is reachable with a visible focus indicator

