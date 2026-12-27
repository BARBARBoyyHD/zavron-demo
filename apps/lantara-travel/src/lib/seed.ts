import { brand } from "./brand";
import type {
  AuditLog,
  Booking,
  BookingNote,
  BookingStatusHistory,
  ContentPage,
  Customer,
  DemoData,
  Destination,
  HomepageContent,
  Media,
  Payment,
  SiteSettings,
  TravelPackage,
  User,
} from "./types";

export const STORE_VERSION = 1;

const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const IMG = {
  rajaAmpat: unsplash("photo-1516690561799-46d8f74f9abf"),
  rajaAmpat2: unsplash("photo-1544550581-5f7ceaf7f992"),
  ocean: unsplash("photo-1505228395891-9a51e7e86bf6"),
  island: unsplash("photo-1533105079780-92b9be482077"),
  baliGate: unsplash("photo-1537996194471-e657df975ab4"),
  baliTerrace: unsplash("photo-1555400038-63f5ba517a47"),
  baliBeach: unsplash("photo-1518548419970-58e3b4079ab2"),
  baliCoast: unsplash("photo-1573790387438-4da905039392"),
  ntt: unsplash("photo-1596422846543-75c6fc197f07"),
  ntt2: unsplash("photo-1518509562904-e7ef99cdcc86"),
  ntt3: unsplash("photo-1570789210967-2cac24afeb00"),
  bandung: unsplash("photo-1555899434-94d1368aa7af"),
  mountains: unsplash("photo-1500530855697-b586d89ba3ee"),
  tea: unsplash("photo-1526481280693-3bfa7568e0f3"),
  jakarta: unsplash("photo-1584810359583-96fc3448beaa"),
  city: unsplash("photo-1555212697-194d092e3b8f"),
  street: unsplash("photo-1590073242678-70ee3fc28e8e"),
};

const now = new Date();
const dateOnly = (offsetDays: number): string => {
  const date = new Date(now);
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};
const tsAgo = (days: number, hours = 0): string =>
  new Date(now.getTime() - days * 86_400_000 - hours * 3_600_000).toISOString();

const users: User[] = [
  {
    id: "usr-admin",
    name: "Ayu Prameswari",
    email: "admin@jelajahindonesia.id",
    password: "admin123",
    role: "ADMIN",
    isActive: true,
    lastLoginAt: tsAgo(1, 3),
    createdAt: tsAgo(180),
    updatedAt: tsAgo(20),
  },
  {
    id: "usr-staff",
    name: "Bagas Nugroho",
    email: "staff@jelajahindonesia.id",
    password: "staff123",
    role: "BOOKING_STAFF",
    isActive: true,
    lastLoginAt: tsAgo(0, 5),
    createdAt: tsAgo(150),
    updatedAt: tsAgo(30),
  },
  {
    id: "usr-editor",
    name: "Citra Lestari",
    email: "editor@jelajahindonesia.id",
    password: "editor123",
    role: "CONTENT_EDITOR",
    isActive: true,
    lastLoginAt: tsAgo(2, 1),
    createdAt: tsAgo(140),
    updatedAt: tsAgo(15),
  },
];

const destinations: Destination[] = [
  {
    id: "dest-bali",
    name: "Bali",
    slug: "bali",
    region: "Bali Province",
    shortDescription: "Beaches, temples, and rice terraces.",
    description:
      "Bali pairs a rugged volcanic interior with a coastline of quiet coves and surf breaks. Mornings start early here: rice terraces catch the first light in Ubud, temple courtyards fill with offerings, and the southern coves stay calm until noon.\n\nOur itineraries balance the island's best-known landmarks with slow days in the highlands, guided by local hosts who know which roads are quiet and which warungs are worth the detour.",
    coverUrl: IMG.baliGate,
    galleryUrls: [IMG.baliTerrace, IMG.baliBeach, IMG.baliCoast],
    highlights: [
      "Tegallalang rice terraces at sunrise",
      "Uluwatu cliff temple at sunset",
      "Private cooking class in Ubud",
      "Snorkeling at Nusa Penida",
    ],
    placesToVisit: [
      {
        name: "Ubud Highlands",
        description: "Rice terraces, craft villages and the Sacred Monkey Forest Sanctuary.",
      },
      {
        name: "Uluwatu & the Bukit Peninsula",
        description: "Clifftop temple, hidden beaches and sunset seafood grills.",
      },
      {
        name: "Sidemen Valley",
        description: "Quiet trekking between rice fields with Mount Agung in view.",
      },
    ],
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Bali Travel Packages — Jelajah Indonesia",
    seoDescription:
      "Curated Bali itineraries with local guides, highland stays and unhurried coastal days.",
    createdAt: tsAgo(170),
    updatedAt: tsAgo(12),
  },
  {
    id: "dest-raja-ampat",
    name: "Raja Ampat",
    slug: "raja-ampat",
    region: "Southwest Papua",
    shortDescription: "Limestone islands and clear turquoise waters.",
    description:
      "An archipelago of over 1,500 limestone islands in Southwest Papua, known for sheltered turquoise lagoons, coral reefs, and quiet coastal villages. Most journeys begin and end in Sorong (SOQ), where boats and homestays are coordinated by local operators.\n\nDays are shaped by the sea: early crossings to viewpoints like Piaynemo and Wayag, long snorkel stops over shallow reefs, and evenings back at an eco-lodge or on a liveaboard deck.",
    coverUrl: IMG.rajaAmpat,
    galleryUrls: [IMG.rajaAmpat2, IMG.ocean, IMG.island],
    highlights: [
      "Piaynemo viewpoint ridge walk",
      "Wayag karst islands by boat",
      "Snorkeling with manta rays at Arborek",
      "Village visit with local weavers",
    ],
    placesToVisit: [
      {
        name: "Piaynemo Viewpoint",
        description: "A wooden ridge trail overlooking steep green karst islets and clear shallow reefs.",
      },
      {
        name: "Wayag Archipelago",
        description: "Uninhabited northern limestone peaks surrounded by calm sandy coves and manta cleaning stations.",
      },
      {
        name: "Arborek Tourism Village",
        description: "A welcoming island community known for traditional weaving and gentle jetty snorkeling.",
      },
      {
        name: "Misool Marine Reserve",
        description: "Southern coral gardens, sea caves, and stingless jellyfish lakes protected by local stewardship.",
      },
    ],
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Raja Ampat Travel Packages — Jelajah Indonesia",
    seoDescription:
      "Island voyages across Raja Ampat with local boat crews, guides and eco-lodge stays.",
    createdAt: tsAgo(168),
    updatedAt: tsAgo(9),
  },
  {
    id: "dest-ntt",
    name: "Nusa Tenggara Timur",
    slug: "nusa-tenggara-timur",
    region: "East Nusa Tenggara",
    shortDescription: "Flores, Komodo, and scenic island landscapes.",
    description:
      "Nusa Tenggara Timur stretches from the Komodo archipelago through the volcanic spine of Flores. The landscape changes quickly — dry savannah ridges, crater lakes, and coastal villages — connected by winding overland roads and short flights.\n\nTrips pair early boat departures in Komodo National Park with highland stops around Bajawa and Kelimutu, paced around the dry and wet seasons.",
    coverUrl: IMG.ntt,
    galleryUrls: [IMG.ntt2, IMG.ntt3, IMG.ocean],
    highlights: [
      "Komodo and Padar island boat day",
      "Kelimutu three-colour crater lakes",
      "Pink Beach at Komodo",
      "Traditional villages around Bajawa",
    ],
    placesToVisit: [
      {
        name: "Komodo National Park",
        description: "Padar viewpoints, Pink Beach and guided ranger walks on Komodo and Rinca.",
      },
      {
        name: "Kelimutu",
        description: "Three volcanic crater lakes that shift colour with mineral deposits.",
      },
      {
        name: "Wae Rebo",
        description: "A Manggarai highland village reached by a guided rainforest trek.",
      },
    ],
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Nusa Tenggara Timur Travel Packages — Jelajah Indonesia",
    seoDescription:
      "Flores and Komodo journeys with boat days, highland villages and unhurried pacing.",
    createdAt: tsAgo(160),
    updatedAt: tsAgo(10),
  },
  {
    id: "dest-bandung",
    name: "Bandung",
    slug: "bandung",
    region: "West Java",
    shortDescription: "Mountain views, cool highlands, and creative city spaces.",
    description:
      "Bandung sits in a highland basin surrounded by volcanoes, tea estates and pine forest. The city is known for its creative scene — cafés, workshops and architecture — while the hills north of town lead to cooler mornings and easy walks.\n\nA short weekend itinerary suits Bandung well: a highland morning, a city afternoon, and a slow evening over Sundanese cooking.",
    coverUrl: IMG.bandung,
    galleryUrls: [IMG.mountains, IMG.tea, IMG.street],
    highlights: [
      "Sunrise at Tangkuban Perahu",
      "Tea estate walk in Ciwidey",
      "Braga Street heritage walk",
      "Lembang highland morning",
    ],
    placesToVisit: [
      {
        name: "Tangkuban Perahu",
        description: "A drive-up volcanic crater with forested rim trails and cool air.",
      },
      {
        name: "Ciwidey Tea Estates",
        description: "Rolling tea fields and strawberry farms along the southern hills.",
      },
      {
        name: "Braga Street",
        description: "Art deco shopfronts, cafés and galleries in the old city centre.",
      },
    ],
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Bandung Travel Packages — Jelajah Indonesia",
    seoDescription: "Highland escapes and creative city weekends around Bandung, West Java.",
    createdAt: tsAgo(150),
    updatedAt: tsAgo(11),
  },
  {
    id: "dest-jakarta",
    name: "Jakarta",
    slug: "jakarta",
    region: "DKI Jakarta",
    shortDescription: "Museums, food, and urban culture.",
    description:
      "Jakarta is Indonesia's capital and its busiest gateway: a city of museums, old harbour quarters, street food and modern galleries. It is also the most common first stop before flights onward to the archipelago.\n\nOur Jakarta add-on is designed for a day or two — Kota Tua in the morning, a museum or two after lunch, and an evening of Padang, Betawi and Chinese-Indonesian cooking.",
    coverUrl: IMG.jakarta,
    galleryUrls: [IMG.city, IMG.street, IMG.jakarta],
    highlights: [
      "Kota Tua old town walk",
      "National Museum collection",
      "Street food evening in Menteng",
      "Sunda Kelapa harbour at dawn",
    ],
    placesToVisit: [
      {
        name: "Kota Tua",
        description: "Dutch colonial facades, museums and bicycle rentals around Fatahillah Square.",
      },
      {
        name: "Sunda Kelapa",
        description: "A working pinisi harbour with wooden schooners moored along the quay.",
      },
      {
        name: "National Museum",
        description: "Indonesia's oldest museum, with ceramics, textiles and stone sculpture.",
      },
    ],
    isFeatured: false,
    status: "PUBLISHED",
    seoTitle: "Jakarta City Stays — Jelajah Indonesia",
    seoDescription: "Short Jakarta add-ons covering heritage, museums and food.",
    createdAt: tsAgo(145),
    updatedAt: tsAgo(11),
  },
];

const itinerary = (pkgId: string, days: Array<[string, string]>) =>
  days.map(([title, description], index) => ({
    id: `${pkgId}-day-${index + 1}`,
    dayNumber: index + 1,
    title,
    description,
  }));

const packages: TravelPackage[] = [
  {
    id: "pkg-piaynemo-wayag",
    destinationId: "dest-raja-ampat",
    name: "Piaynemo & Wayag Island Voyage",
    slug: "piaynemo-wayag-island-voyage",
    shortDescription: "Five days across Raja Ampat's northern karst islands by boat.",
    description:
      "A compact northern Raja Ampat circuit built around Piaynemo and Wayag. Mornings are spent on the water, afternoons snorkeling over shallow reefs, and evenings at a family-run eco-lodge.\n\nGroup sizes stay small so the boat can stop wherever the tide and light are best. A local boat crew and guide travel with the group throughout.",
    coverUrl: IMG.rajaAmpat,
    galleryUrls: [IMG.rajaAmpat2, IMG.ocean, IMG.island],
    durationDays: 5,
    durationNights: 4,
    pricePerPerson: 14_500_000,
    currency: "IDR",
    minTravelers: 2,
    maxTravelers: 8,
    includedServices: [
      "4 nights eco-lodge or liveaboard accommodation",
      "Return airport and harbour transfers from Sorong (SOQ)",
      "Boat transfers and guide throughout",
      "Daily breakfast, lunch and dinner",
      "Snorkeling gear and marine park permits",
    ],
    excludedServices: [
      "Domestic flights to and from Sorong",
      "Travel insurance",
      "Personal expenses and gratuities",
    ],
    importantInformation:
      "Travel dates follow the best weather window (October–April). Sea crossings can be choppy; the itinerary may shift for safety at the guide's discretion. A 2-traveler minimum applies.",
    itinerary: itinerary("pkg-piaynemo-wayag", [
      ["Arrival in Sorong", "Airport pickup, briefing and overnight stay before the morning crossing."],
      ["Crossing to Raja Ampat", "Boat transfer to the lodge, afternoon reef snorkel and sunset on the jetty."],
      ["Piaynemo Viewpoint", "Early ridge walk to the viewpoint, then island-hopping with a picnic lunch."],
      ["Wayag Archipelago", "Full-day boat trip through the karst islands with lagoon swims and snorkeling."],
      ["Return to Sorong", "Final breakfast, village stop on the way back and transfer to the airport."],
    ]),
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Piaynemo & Wayag Island Voyage — Jelajah Indonesia",
    seoDescription: "5-day Raja Ampat island voyage with local crew, guide and eco-lodge stays.",
    createdAt: tsAgo(140),
    updatedAt: tsAgo(8),
  },
  {
    id: "pkg-misool-reef",
    destinationId: "dest-raja-ampat",
    name: "Southern Misool Reef & Lagoon Stay",
    slug: "southern-misool-reef-lagoon-stay",
    shortDescription: "Six days exploring Misool's coral gardens, sea caves and jellyfish lakes.",
    description:
      "A southern Raja Ampat journey centred on Misool Marine Reserve. Days move between coral gardens, cave passages and the stingless jellyfish lakes, with local rangers guiding each site.\n\nThe pace is unhurried: two nights in the same bay wherever possible, and long water breaks in the middle of the day.",
    coverUrl: IMG.rajaAmpat2,
    galleryUrls: [IMG.rajaAmpat, IMG.ocean, IMG.island],
    durationDays: 6,
    durationNights: 5,
    pricePerPerson: 18_200_000,
    currency: "IDR",
    minTravelers: 2,
    maxTravelers: 8,
    includedServices: [
      "5 nights bay-side eco-lodge accommodation",
      "Boat transfers from Sorong and daily excursions",
      "Local ranger guiding and marine park permits",
      "All meals and drinking water",
    ],
    excludedServices: ["Domestic flights", "Travel insurance", "Equipment rental", "Gratuities"],
    importantInformation:
      "A long boat crossing is required on day two; travelers should be comfortable on open water. Conservation fees are included in the package price.",
    itinerary: itinerary("pkg-misool-reef", [
      ["Sorong arrival", "Meet the crew, equipment check and overnight in Sorong."],
      ["Into Misool", "Crossing to Misool with a snorkel stop en route and evening briefing."],
      ["Coral gardens", "Guided snorkeling at two protected reef sites and a beach lunch."],
      ["Lagoon and caves", "Explore the jellyfish lake and sea caves by tender boat."],
      ["Village day", "Visit a fishing village, then an afternoon at the reef."],
      ["Departure", "Morning boat to Sorong and airport transfer."],
    ]),
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Southern Misool Reef & Lagoon Stay — Jelajah Indonesia",
    seoDescription: "6-day Misool journey with ranger-guided snorkeling and lagoon stays.",
    createdAt: tsAgo(136),
    updatedAt: tsAgo(7),
  },
  {
    id: "pkg-ubud-coast",
    destinationId: "dest-bali",
    name: "Ubud Highlands & Southern Coast",
    slug: "ubud-highlands-southern-coast",
    shortDescription: "Four days of rice terraces, temples and calm southern coves.",
    description:
      "A four-day loop connecting Ubud's highland valleys with the Uluwatu coast. Mornings are reserved for quiet walks and markets, afternoons for the coast, and one evening for a cooking class.\n\nAccommodation is in small locally run stays, with a private driver-guide for transfers and day trips.",
    coverUrl: IMG.baliTerrace,
    galleryUrls: [IMG.baliGate, IMG.baliBeach, IMG.baliCoast],
    durationDays: 4,
    durationNights: 3,
    pricePerPerson: 6_800_000,
    currency: "IDR",
    minTravelers: 1,
    maxTravelers: 10,
    includedServices: [
      "3 nights boutique accommodation",
      "Private driver-guide for all transfers and day trips",
      "Daily breakfast and one cooking class",
      "Temple entry donations",
    ],
    excludedServices: ["International flights", "Travel insurance", "Lunches and dinners not listed", "Spa treatments"],
    importantInformation:
      "Temple visits require a sarong and covered shoulders; we provide sarongs. The cooking class is vegetarian-friendly with advance notice.",
    itinerary: itinerary("pkg-ubud-coast", [
      ["Arrival & Ubud", "Airport pickup, check-in and a slow afternoon around Ubud market."],
      ["Highland valleys", "Sunrise walk at Tegallalang, craft villages and a cooking class."],
      ["South to the coast", "Drive to Uluwatu, clifftop temple visit and sunset on the Bukit."],
      ["Free morning & departure", "Optional beach walk and airport transfer."],
    ]),
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Ubud Highlands & Southern Coast — Jelajah Indonesia",
    seoDescription: "4-day Bali journey pairing Ubud's highlands with Uluwatu's coast.",
    createdAt: tsAgo(130),
    updatedAt: tsAgo(6),
  },
  {
    id: "pkg-flores-komodo",
    destinationId: "dest-ntt",
    name: "Flores & Komodo Archipelago",
    slug: "flores-komodo-archipelago",
    shortDescription: "Four days across Komodo viewpoints and the Flores highlands.",
    description:
      "A short Nusa Tenggara Timur journey combining a boat day in Komodo National Park with the old transit town of Labuan Bajo and the hills of Flores beyond it.\n\nBoat departures leave early to reach Padar before the midday heat, followed by ranger-guided walks on Komodo or Rinca and a long stop at Pink Beach.",
    coverUrl: IMG.ntt,
    galleryUrls: [IMG.ntt2, IMG.ntt3, IMG.ocean],
    durationDays: 4,
    durationNights: 3,
    pricePerPerson: 9_200_000,
    currency: "IDR",
    minTravelers: 2,
    maxTravelers: 8,
    includedServices: [
      "3 nights harbour-view hotel in Labuan Bajo",
      "Full-day Komodo boat tour with ranger and lunch",
      "Airport transfers and domestic flight assistance",
      "Daily breakfast",
    ],
    excludedServices: ["Domestic flights", "Travel insurance", "Personal expenses", "Dinner"],
    importantInformation:
      "Komodo park fees are included. The park closes certain sites seasonally; the boat day is adjusted accordingly. Walking shoes are recommended for Padar.",
    itinerary: itinerary("pkg-flores-komodo", [
      ["Arrival in Labuan Bajo", "Transfer from the airport and sunset at the harbour viewpoint."],
      ["Komodo boat day", "Early departure to Padar, ranger walk and Pink Beach snorkeling."],
      ["Flores highlands", "Drive inland to Cara Village and a short ridge walk."],
      ["Departure", "Breakfast and transfer to the airport."],
    ]),
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Flores & Komodo Archipelago — Jelajah Indonesia",
    seoDescription: "4-day Komodo and Flores journey with a ranger-guided boat day.",
    createdAt: tsAgo(126),
    updatedAt: tsAgo(5),
  },
  {
    id: "pkg-bandung-highland",
    destinationId: "dest-bandung",
    name: "Bandung Highland Retreat",
    slug: "bandung-highland-retreat",
    shortDescription: "Three days of volcanic viewpoints, tea estates and city cafés.",
    description:
      "A weekend-length escape into the highlands north and south of Bandung. One day is spent around the volcanic craters, another among the tea estates, with the evenings left open for the city's cafés and Sundanese kitchens.",
    coverUrl: IMG.bandung,
    galleryUrls: [IMG.mountains, IMG.tea, IMG.street],
    durationDays: 3,
    durationNights: 2,
    pricePerPerson: 3_400_000,
    currency: "IDR",
    minTravelers: 1,
    maxTravelers: 12,
    includedServices: [
      "2 nights city hotel",
      "Private car with driver-guide",
      "Daily breakfast",
      "Tea estate entry",
    ],
    excludedServices: ["Transport to Bandung", "Lunches and dinners", "Travel insurance"],
    importantInformation:
      "Highland mornings can be cool; bring a light jacket. The crater rim is occasionally closed for safety after heavy rain.",
    itinerary: itinerary("pkg-bandung-highland", [
      ["Arrival & Braga Street", "Hotel check-in, evening walk along Braga and dinner nearby."],
      ["Highland day", "Tangkuban Perahu crater, Lembang viewpoints and a tea estate."],
      ["City morning & departure", "Free morning and transfer back."],
    ]),
    isFeatured: false,
    status: "PUBLISHED",
    seoTitle: "Bandung Highland Retreat — Jelajah Indonesia",
    seoDescription: "3-day Bandung escape with highland viewpoints and tea estate visits.",
    createdAt: tsAgo(120),
    updatedAt: tsAgo(5),
  },
  {
    id: "pkg-jakarta-heritage",
    destinationId: "dest-jakarta",
    name: "Jakarta Heritage & Culinary Walk",
    slug: "jakarta-heritage-culinary-walk",
    shortDescription: "Two easy days of old town heritage, museums and street food.",
    description:
      "A short city add-on for travelers passing through Jakarta: Kota Tua's colonial facades, a morning at Sunda Kelapa harbour, an afternoon in the National Museum, and an evening tasting menu of Padang, Betawi and Chinese-Indonesian dishes.",
    coverUrl: IMG.jakarta,
    galleryUrls: [IMG.city, IMG.street, IMG.jakarta],
    durationDays: 2,
    durationNights: 1,
    pricePerPerson: 2_450_000,
    currency: "IDR",
    minTravelers: 1,
    maxTravelers: 10,
    includedServices: [
      "1 night central hotel",
      "Private city guide and driver",
      "Museum entries and street food tasting",
    ],
    excludedServices: ["Flights", "Travel insurance", "Dinner on day one"],
    importantInformation: "Walking distances are short but the city is humid; bring water and comfortable shoes.",
    itinerary: itinerary("pkg-jakarta-heritage", [
      ["Old town & harbour", "Morning at Sunda Kelapa, lunch in Kota Tua and an evening food walk."],
      ["Museums & departure", "National Museum visit and airport transfer."],
    ]),
    isFeatured: false,
    status: "PUBLISHED",
    seoTitle: "Jakarta Heritage & Culinary Walk — Jelajah Indonesia",
    seoDescription: "2-day Jakarta city add-on covering heritage, museums and food.",
    createdAt: tsAgo(115),
    updatedAt: tsAgo(4),
  },
  {
    id: "pkg-komodo-charter",
    destinationId: "dest-ntt",
    name: "Komodo Liveaboard — Private Charter",
    slug: "komodo-liveaboard-private-charter",
    shortDescription: "A private two-night liveaboard charter for groups, priced on request.",
    description:
      "A fully private liveaboard charter through Komodo National Park for up to 12 guests. Route, dives and meals are tailored to the group; pricing depends on cabin configuration and season.",
    coverUrl: IMG.ntt2,
    galleryUrls: [IMG.ntt3, IMG.ocean, IMG.ntt],
    durationDays: 3,
    durationNights: 2,
    pricePerPerson: null,
    currency: "IDR",
    minTravelers: 6,
    maxTravelers: 12,
    includedServices: ["Private vessel with crew", "All meals and park permits", "Snorkeling equipment"],
    excludedServices: ["Flights", "Travel insurance", "Diving equipment rental"],
    importantInformation: "Pricing is confirmed by our booking team after checking vessel availability for your dates.",
    itinerary: itinerary("pkg-komodo-charter", [
      ["Embark from Labuan Bajo", "Board midday, safety briefing and first island stop."],
      ["Komodo islands", "Padar viewpoint, ranger walk and snorkel sites."],
      ["Disembark", "Morning swim and return to Labuan Bajo by midday."],
    ]),
    isFeatured: false,
    status: "PUBLISHED",
    seoTitle: "Komodo Private Charter — Jelajah Indonesia",
    seoDescription: "Private Komodo liveaboard charter for groups; pricing on request.",
    createdAt: tsAgo(110),
    updatedAt: tsAgo(3),
  },
];

const customers: Customer[] = [
  { id: "cust-siti", fullName: "Siti Rahmawati", email: "siti.rahmawati@example.com", phone: "+6281234567890", createdAt: tsAgo(40), updatedAt: tsAgo(40) },
  { id: "cust-james", fullName: "James Whitfield", email: "james.whitfield@example.com", phone: "+447700900123", createdAt: tsAgo(32), updatedAt: tsAgo(32) },
  { id: "cust-made", fullName: "Made Wirawan", email: "made.wirawan@example.com", phone: "+6281355501122", createdAt: tsAgo(28), updatedAt: tsAgo(28) },
  { id: "cust-clara", fullName: "Clara Lindqvist", email: "clara.lindqvist@example.com", phone: "+46701234567", createdAt: tsAgo(21), updatedAt: tsAgo(21) },
  { id: "cust-dimas", fullName: "Dimas Prasetyo", email: "dimas.prasetyo@example.com", phone: "+6281700112233", createdAt: tsAgo(15), updatedAt: tsAgo(15) },
  { id: "cust-hana", fullName: "Hana Kobayashi", email: "hana.kobayashi@example.com", phone: "+819012345678", createdAt: tsAgo(9), updatedAt: tsAgo(9) },
  { id: "cust-nadia", fullName: "Nadia Putri", email: "nadia.putri@example.com", phone: "+6281212345678", createdAt: tsAgo(4), updatedAt: tsAgo(4) },
];

interface SeedBooking {
  id: string;
  reference: string;
  customerId: string;
  destinationId: string;
  packageId: string | null;
  travelDate: string;
  travelerCount: number;
  bookingStatus: Booking["bookingStatus"];
  customerNotes: string;
  createdDaysAgo: number;
  history: Array<[Booking["bookingStatus"], number]>;
  payment?: { amount: number; method: Payment["method"]; daysAgo: number; reference: string; recordedBy: string };
}

const seedBookingRows: SeedBooking[] = [
  {
    id: "bkg-0b4258", reference: "JI-2027-0418", customerId: "cust-siti", destinationId: "dest-raja-ampat", packageId: "pkg-piaynemo-wayag",
    travelDate: dateOnly(38), travelerCount: 2, bookingStatus: "CONTACTED", customerNotes: "Would prefer a lodge with twin beds and a vegetarian menu.",
    createdDaysAgo: 3, history: [["PENDING", 3], ["CONTACTED", 1]],
  },
  {
    id: "bkg-6f1902", reference: "JI-2027-0377", customerId: "cust-james", destinationId: "dest-raja-ampat", packageId: "pkg-misool-reef",
    travelDate: dateOnly(52), travelerCount: 2, bookingStatus: "CONFIRMED", customerNotes: "Certified divers, interested in an extra dive morning.",
    createdDaysAgo: 6, history: [["PENDING", 6], ["CONTACTED", 4], ["CONFIRMED", 2]],
    payment: { amount: 20_000_000, method: "BANK_TRANSFER", daysAgo: 2, reference: "TRX-889120", recordedBy: "usr-staff" },
  },
  {
    id: "bkg-72a011", reference: "JI-2026-9910", customerId: "cust-made", destinationId: "dest-bali", packageId: "pkg-ubud-coast",
    travelDate: dateOnly(12), travelerCount: 4, bookingStatus: "CONFIRMED", customerNotes: "",
    createdDaysAgo: 12, history: [["PENDING", 12], ["CONTACTED", 10], ["CONFIRMED", 8]],
    payment: { amount: 27_200_000, method: "BANK_TRANSFER", daysAgo: 8, reference: "TRX-882411", recordedBy: "usr-staff" },
  },
  {
    id: "bkg-3c8801", reference: "JI-2026-9702", customerId: "cust-clara", destinationId: "dest-ntt", packageId: "pkg-flores-komodo",
    travelDate: dateOnly(25), travelerCount: 2, bookingStatus: "COMPLETED", customerNotes: "Anniversary trip — asked about a quiet dinner on the last night.",
    createdDaysAgo: 34, history: [["PENDING", 34], ["CONTACTED", 31], ["CONFIRMED", 28], ["COMPLETED", 3]],
    payment: { amount: 18_400_000, method: "CASH", daysAgo: 28, reference: "CASH-0091", recordedBy: "usr-admin" },
  },
  {
    id: "bkg-9d1120", reference: "JI-2026-9620", customerId: "cust-dimas", destinationId: "dest-raja-ampat", packageId: null,
    travelDate: dateOnly(64), travelerCount: 3, bookingStatus: "PENDING", customerNotes: "Looking for a 5–6 day itinerary, moderate budget.",
    createdDaysAgo: 1, history: [["PENDING", 1]],
  },
  {
    id: "bkg-4e7731", reference: "JI-2026-9587", customerId: "cust-hana", destinationId: "dest-bali", packageId: "pkg-ubud-coast",
    travelDate: dateOnly(44), travelerCount: 2, bookingStatus: "CONTACTED", customerNotes: "Honeymoon — interested in upgrading the Uluwatu stay.",
    createdDaysAgo: 9, history: [["PENDING", 9], ["CONTACTED", 7]],
    payment: { amount: 5_000_000, method: "BANK_TRANSFER", daysAgo: 5, reference: "TRX-884230", recordedBy: "usr-staff" },
  },
  {
    id: "bkg-8a2003", reference: "JI-2026-9501", customerId: "cust-nadia", destinationId: "dest-bandung", packageId: "pkg-bandung-highland",
    travelDate: dateOnly(9), travelerCount: 2, bookingStatus: "PENDING", customerNotes: "Weekend of the long holiday.",
    createdDaysAgo: 2, history: [["PENDING", 2]],
  },
  {
    id: "bkg-5b9920", reference: "JI-2026-9410", customerId: "cust-siti", destinationId: "dest-jakarta", packageId: "pkg-jakarta-heritage",
    travelDate: dateOnly(-20), travelerCount: 1, bookingStatus: "CANCELLED", customerNotes: "Flight changed; asked to move the trip to next year.",
    createdDaysAgo: 40, history: [["PENDING", 40], ["CONTACTED", 38], ["CANCELLED", 30]],
  },
  {
    id: "bkg-1f4412", reference: "JI-2026-9203", customerId: "cust-made", destinationId: "dest-ntt", packageId: "pkg-komodo-charter",
    travelDate: dateOnly(70), travelerCount: 8, bookingStatus: "CONFIRMED", customerNotes: "Group of friends; 6 snorkelers, 2 divers.",
    createdDaysAgo: 22, history: [["PENDING", 22], ["CONTACTED", 20], ["CONFIRMED", 16]],
  },
  {
    id: "bkg-0c7722", reference: "JI-2026-8890", customerId: "cust-clara", destinationId: "dest-raja-ampat", packageId: "pkg-piaynemo-wayag",
    travelDate: dateOnly(-95), travelerCount: 2, bookingStatus: "COMPLETED", customerNotes: "",
    createdDaysAgo: 120, history: [["PENDING", 120], ["CONTACTED", 118], ["CONFIRMED", 112], ["COMPLETED", 88]],
    payment: { amount: 29_000_000, method: "BANK_TRANSFER", daysAgo: 112, reference: "TRX-871003", recordedBy: "usr-admin" },
  },
];

const bookings: Booking[] = [];
const statusHistory: BookingStatusHistory[] = [];
const payments: Payment[] = [];
const seedNotes: BookingNote[] = [];

for (const row of seedBookingRows) {
  const pkg = packages.find((p) => p.id === row.packageId) ?? null;
  const dest = destinations.find((d) => d.id === row.destinationId)!;
  const estimatedTotal = pkg && pkg.pricePerPerson != null ? pkg.pricePerPerson * row.travelerCount : null;
  const createdAt = tsAgo(row.createdDaysAgo);
  let index = 0;
  for (const [status, daysAgo] of row.history) {
    statusHistory.push({
      id: `hist-${row.id}-${index}`,
      bookingId: row.id,
      previousStatus: index === 0 ? null : row.history[index - 1][0],
      newStatus: status,
      changedByUserId: index === 0 ? null : "usr-staff",
      createdAt: tsAgo(daysAgo),
    });
    index += 1;
  }
  if (row.payment) {
    payments.push({
      id: `pay-${row.id}-1`,
      bookingId: row.id,
      amount: row.payment.amount,
      currency: "IDR",
      method: row.payment.method,
      externalReference: row.payment.reference,
      paymentDate: dateOnly(-row.payment.daysAgo),
      status: "VALID",
      recordedByUserId: row.payment.recordedBy,
      notes: "",
      createdAt: tsAgo(row.payment.daysAgo),
      updatedAt: tsAgo(row.payment.daysAgo),
    });
  }
  const paid = row.payment?.amount ?? 0;
  let paymentStatus: Booking["paymentStatus"] = "UNPAID";
  if (paid > 0 && estimatedTotal != null) paymentStatus = paid >= estimatedTotal ? "PAID" : "PARTIALLY_PAID";
  else if (paid > 0) paymentStatus = "PARTIALLY_PAID";

  bookings.push({
    id: row.id,
    reference: row.reference,
    customerId: row.customerId,
    destinationId: row.destinationId,
    packageId: row.packageId,
    destinationNameSnapshot: dest.name,
    packageNameSnapshot: pkg?.name ?? null,
    travelDate: row.travelDate,
    travelerCount: row.travelerCount,
    pricePerPersonSnapshot: pkg?.pricePerPerson ?? null,
    currency: "IDR",
    estimatedTotal,
    bookingStatus: row.bookingStatus,
    paymentStatus,
    customerNotes: row.customerNotes,
    createdAt: createdAt,
    updatedAt: tsAgo(row.history[row.history.length - 1][1]),
  });
  if (row.id === "bkg-0b4258") {
    seedNotes.push({
      id: "note-1",
      bookingId: row.id,
      authorUserId: "usr-staff",
      content: "Messaged on WhatsApp; waiting for confirmation from the Sorong lodge for 14–18 May.",
      createdAt: tsAgo(1),
      updatedAt: tsAgo(1),
    });
  }
}

const homepagePublished: HomepageContent = {
  hero: {
    headline: "Explore Indonesia,\nOne Trip at a Time.",
    supportingText:
      "Discover Bali's coast, Raja Ampat's islands, and the many journeys waiting across Indonesia.",
    backgroundImageUrl: IMG.rajaAmpat,
    ctaLabel: "Explore Destinations",
    ctaHref: "/destinations",
  },
  about: {
    heading: "Travel Across Indonesia",
    description:
      "Jelajah Indonesia connects travelers with thoughtfully paced journeys across the Indonesian archipelago. Working directly with regional hosts, boat crews, and local guides, we help you plan trips to Bali, Raja Ampat, Nusa Tenggara Timur, Bandung, and Jakarta with clear logistics and transparent pricing.\n\nEvery booking request is reviewed by a trip coordinator who confirms seasonal routes, domestic transfers, and accommodation availability before your reservation is finalized.",
    imageUrl: IMG.baliTerrace,
    ctaLabel: "Plan Your Trip",
    ctaHref: "/booking",
  },
  featuredDestinationIds: ["dest-raja-ampat", "dest-bali", "dest-ntt", "dest-bandung", "dest-jakarta"],
  featuredPackageIds: ["pkg-piaynemo-wayag", "pkg-ubud-coast", "pkg-flores-komodo"],
  footer: {
    email: brand.email,
    whatsapp: brand.whatsapp,
    address: brand.address,
    socialLinks: [
      { label: "Instagram", url: "https://instagram.com/jelajahindonesia" },
      { label: "YouTube", url: "https://youtube.com/@jelajahindonesia" },
    ],
  },
  updatedAt: tsAgo(6),
  publishedAt: tsAgo(6),
};

const pages: ContentPage[] = [
  {
    id: "page-about",
    title: "About Jelajah Indonesia",
    slug: "about",
    content:
      "Jelajah Indonesia is a small travel studio focused on the Indonesian archipelago. We plan trips around the seasons, the tides and the pace our travelers actually want.\n\nWe work directly with regional hosts, boat crews and local guides in Bali, Raja Ampat, Nusa Tenggara Timur, Bandung and Jakarta. That means no layers of resellers, clear logistics and pricing we can explain line by line.\n\nEvery booking request is reviewed by a trip coordinator before anything is confirmed. We would rather tell you a route is not right for your dates than sell you a trip that disappoints.",
    status: "PUBLISHED",
    seoTitle: "About — Jelajah Indonesia",
    seoDescription: "A small Indonesian travel studio planning trips around seasons, tides and pace.",
    createdAt: tsAgo(160),
    updatedAt: tsAgo(14),
    publishedAt: tsAgo(14),
  },
  {
    id: "page-contact",
    title: "Contact",
    slug: "contact",
    content:
      "Our coordination team is based in Jakarta and replies within one working day. For urgent requests, WhatsApp is fastest.",
    status: "PUBLISHED",
    seoTitle: "Contact — Jelajah Indonesia",
    seoDescription: "Talk to the Jelajah Indonesia coordination team in Jakarta.",
    createdAt: tsAgo(160),
    updatedAt: tsAgo(14),
    publishedAt: tsAgo(14),
  },
  {
    id: "page-faq",
    title: "Frequently Asked Questions",
    slug: "faq",
    content:
      "Is my booking confirmed immediately?\nNo. Every request is reviewed by a coordinator who checks routes, transfers and accommodation availability. You will receive a confirmation from our team before anything is final.\n\nHow do payments work?\nPayments are arranged with our booking team by bank transfer. Each payment is recorded against your booking reference.\n\nCan you customise an itinerary?\nYes. Tell us your dates, group size and what you want from the trip in the booking notes and we will suggest adjustments.",
    status: "PUBLISHED",
    seoTitle: "FAQ — Jelajah Indonesia",
    seoDescription: "Answers about booking requests, payments and custom itineraries.",
    createdAt: tsAgo(150),
    updatedAt: tsAgo(14),
    publishedAt: tsAgo(14),
  },
  {
    id: "page-terms",
    title: "Terms and Conditions",
    slug: "terms",
    content:
      "Draft for review before production publication.\n\nThese terms describe how booking requests are handled, when a reservation becomes final, payment schedules, cancellation windows and the responsibilities of travelers and the operator.",
    status: "DRAFT",
    seoTitle: "Terms and Conditions — Jelajah Indonesia",
    seoDescription: "Terms and conditions for Jelajah Indonesia bookings.",
    createdAt: tsAgo(90),
    updatedAt: tsAgo(14),
    publishedAt: null,
  },
  {
    id: "page-privacy",
    title: "Privacy Policy",
    slug: "privacy",
    content:
      "Draft for review before production publication.\n\nThis policy explains which personal data is collected for a booking request (name, email, WhatsApp number, travel details), how it is used, how long it is kept and how to request deletion.",
    status: "DRAFT",
    seoTitle: "Privacy Policy — Jelajah Indonesia",
    seoDescription: "How Jelajah Indonesia handles booking request data.",
    createdAt: tsAgo(90),
    updatedAt: tsAgo(14),
    publishedAt: null,
  },
];

const settings: SiteSettings = {
  brandName: brand.name,
  tagline: brand.tagline,
  timeZone: brand.timeZone,
  contactEmail: brand.email,
  whatsapp: brand.whatsapp,
  address: brand.address,
  socialLinks: [
    { label: "Instagram", url: "https://instagram.com/jelajahindonesia" },
    { label: "YouTube", url: "https://youtube.com/@jelajahindonesia" },
  ],
  bookingNotificationEmail: "bookings@jelajahindonesia.id",
  minAdvanceBookingDays: 3,
  bookingInstructions:
    "Requests are reviewed by a coordinator who verifies route and accommodation availability before confirming your reservation. No payment is taken on this form.",
  bookingRequestsEnabled: true,
  seoTitle: "Jelajah Indonesia — Explore Indonesia, One Trip at a Time",
  seoDescription: "Curated Indonesian travel experiences across Bali, Raja Ampat, Nusa Tenggara Timur, Bandung and Jakarta.",
  emailNotificationsEnabled: false,
  staffNotificationRecipient: "bookings@jelajahindonesia.id",
};

const mediaRows: Array<[string, string, string]> = [
  ["media-raja-ampat", IMG.rajaAmpat, "Raja Ampat limestone islands"],
  ["media-raja-ampat-2", IMG.rajaAmpat2, "Turquoise lagoon between karst islands"],
  ["media-ocean", IMG.ocean, "Open ocean from a boat deck"],
  ["media-island", IMG.island, "Island coastline"],
  ["media-bali-gate", IMG.baliGate, "Bali temple gate"],
  ["media-bali-terrace", IMG.baliTerrace, "Rice terraces in Bali"],
  ["media-bali-beach", IMG.baliBeach, "Bali beach"],
  ["media-bali-coast", IMG.baliCoast, "Southern Bali coast"],
  ["media-ntt", IMG.ntt, "Komodo island landscape"],
  ["media-ntt-2", IMG.ntt2, "Padar island viewpoint"],
  ["media-ntt-3", IMG.ntt3, "East Nusa Tenggara coast"],
  ["media-bandung", IMG.bandung, "Bandung highlands"],
  ["media-mountains", IMG.mountains, "Mountain road"],
  ["media-tea", IMG.tea, "Tea plantation"],
  ["media-jakarta", IMG.jakarta, "Jakarta skyline"],
  ["media-city", IMG.city, "Jakarta streets"],
  ["media-street", IMG.street, "Old town street"],
];

const media: Media[] = mediaRows.map(([id, url, altText], index) => ({
  id,
  url,
  fileName: `${id.replace("media-", "")}.jpg`,
  mimeType: "image/jpeg",
  size: 240_000 + index * 18_000,
  width: 1600,
  height: 1000,
  altText,
  uploadedByUserId: "usr-editor",
  createdAt: tsAgo(100 - index),
}));

const auditLogs: AuditLog[] = [
  {
    id: "audit-seed-1",
    actorUserId: "usr-staff",
    actorName: "Bagas Nugroho",
    action: "booking.status_changed",
    entityType: "booking",
    entityId: "bkg-0b4258",
    metadata: { reference: "JI-2027-0418", from: "PENDING", to: "CONTACTED" },
    createdAt: tsAgo(1),
  },
  {
    id: "audit-seed-2",
    actorUserId: "usr-staff",
    actorName: "Bagas Nugroho",
    action: "payment.recorded",
    entityType: "booking",
    entityId: "bkg-6f1902",
    metadata: { reference: "JI-2027-0377", amount: 20_000_000, method: "BANK_TRANSFER" },
    createdAt: tsAgo(2),
  },
  {
    id: "audit-seed-3",
    actorUserId: "usr-editor",
    actorName: "Citra Lestari",
    action: "homepage.published",
    entityType: "homepage",
    entityId: "homepage",
    metadata: {},
    createdAt: tsAgo(6),
  },
  {
    id: "audit-seed-4",
    actorUserId: "usr-admin",
    actorName: "Ayu Prameswari",
    action: "settings.updated",
    entityType: "settings",
    entityId: "site",
    metadata: { changed: "bookingNotificationEmail" },
    createdAt: tsAgo(15),
  },
];

export function createSeedData(): DemoData {
  return structuredClone({
    version: STORE_VERSION,
    destinations,
    packages,
    customers,
    bookings,
    statusHistory,
    bookingNotes: seedNotes,
    payments,
    media,
    contentPages: pages,
    homepage: { draft: homepagePublished, published: homepagePublished },
    settings,
    inquiries: [
      {
        id: "inq-seed-1",
        name: "Rina Kusuma",
        email: "rina.kusuma@example.com",
        subject: "Group trip for October",
        message: "Hello, we are a group of six looking at Raja Ampat in late October. Could you share approximate pricing for the 5-day voyage?",
        status: "NEW",
        createdAt: tsAgo(2),
        updatedAt: tsAgo(2),
      },
    ],
    users,
    auditLogs,
  });
}

export const seedImageUrls = IMG;
