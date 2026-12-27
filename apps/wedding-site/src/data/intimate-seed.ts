export type SeedSubfamily = {
  id: string;
  displayName: string;
  /** Optional WhatsApp number, stored as entered (digits, 08xx or +62xx). */
  phone?: string;
  /** Roster labels kept private on the server — never sent to guests or panitia UI. */
  members: readonly string[];
  capacity: number;
  status: "active" | "inactive";
};

export type SeedFamily = {
  id: string;
  displayName: string;
  subfamilies: readonly SeedSubfamily[];
};

export const INTIMATE_EVENT = {
  id: "irpan-syafira",
  name: "Pernikahan Irpan & Syafira",
  startsAt: "2027-06-12T09:00:00+07:00",
  venue: "Gedung Serbaguna Cempaka",
  address: "Jl. Cempaka Putih No. 12, Bandung",
  mapsQuery: "Gedung Serbaguna Cempaka Jl. Cempaka Putih Bandung",
} as const;

/**
 * Demo data seeded into SQLite on first run. Sub-family `sub-009` is deliberately
 * inactive so the "undangan nonaktif" path can be exercised without editing data.
 */
export const SEED_FAMILIES: readonly SeedFamily[] = [
  {
    id: "fam-001",
    displayName: "Keluarga Bapak H. Suryana",
    subfamilies: [
      {
        id: "sub-001",
        displayName: "Keluarga Bapak H. Suryana & Ibu Hj. Lilis Suryani",
        phone: "0812-1000-0001",
        members: ["Bapak H. Suryana", "Ibu Hj. Lilis Suryani"],
        capacity: 2,
        status: "active",
      },
      {
        id: "sub-002",
        displayName: "Keluarga Dita Suryani",
        members: ["Dita Suryani", "Suami Dita"],
        capacity: 2,
        status: "active",
      },
      {
        id: "sub-003",
        displayName: "Keluarga Bapak Rudy Suryana",
        members: ["Bapak Rudy Suryana", "Ibu Rina Suryana", "Ananda"],
        capacity: 3,
        status: "active",
      },
    ],
  },
  {
    id: "fam-002",
    displayName: "Keluarga Bapak Drs. Hendra Gunawan",
    subfamilies: [
      {
        id: "sub-004",
        displayName: "Keluarga Bapak Drs. Hendra Gunawan & Ibu Ratna Dewi",
        phone: "0813-2000-0004",
        members: ["Bapak Drs. Hendra Gunawan", "Ibu Ratna Dewi"],
        capacity: 2,
        status: "active",
      },
      {
        id: "sub-005",
        displayName: "Keluarga Raka Gunawan",
        members: ["Raka Gunawan", "Istri Raka", "Anak"],
        capacity: 3,
        status: "active",
      },
      {
        id: "sub-006",
        displayName: "Keluarga Ibu Wati",
        members: ["Ibu Wati", "Bapak Wati"],
        capacity: 2,
        status: "inactive",
      },
    ],
  },
  {
    id: "fam-003",
    displayName: "Keluarga Besar Bapak Sudirman",
    subfamilies: [
      {
        id: "sub-007",
        displayName: "Keluarga Bapak Sudirman",
        phone: "0857-3000-0007",
        members: ["Bapak Sudirman", "Ibu Sudirman", "Anak 1", "Anak 2"],
        capacity: 4,
        status: "active",
      },
      {
        id: "sub-008",
        displayName: "Keluarga Bapak Joko Sudirman",
        members: ["Bapak Joko Sudirman", "Ibu Joko", "Anak"],
        capacity: 3,
        status: "active",
      },
      {
        id: "sub-009",
        displayName: "Keluarga Sahabat Kuliah",
        phone: "0819-4000-0009",
        members: ["Dimas", "Alif", "Bagas"],
        capacity: 3,
        status: "active",
      },
    ],
  },
];
