export type CoupleMember = {
  role: string;
  name: string;
  parentsLabel: string;
  parents: string;
};

export type InvitationEvent = {
  title: string;
  day: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  mapsQuery: string;
};

export type Invitation = {
  groom: CoupleMember;
  bride: CoupleMember;
  /** ISO timestamp with offset — drives the countdown. */
  startsAt: string;
  coverDate: string;
  events: InvitationEvent[];
  closing: string;
};

/** Demo content for the showcase page — names, dates and venues are fictional. */
export const DEMO_INVITATION: Invitation = {
  groom: {
    role: "Mempelai Pria",
    name: "Irpan",
    parentsLabel: "Putra dari",
    parents: "Bapak H. Suryana & Ibu Hj. Lilis Suryani",
  },
  bride: {
    role: "Mempelai Wanita",
    name: "Syafira",
    parentsLabel: "Putri dari",
    parents: "Bapak Drs. Hendra Gunawan & Ibu Ratna Dewi",
  },
  startsAt: "2027-06-12T09:00:00+07:00",
  coverDate: "Sabtu, 12 Juni 2027",
  events: [
    {
      title: "Akad Nikah",
      day: "Sabtu",
      date: "12 Juni 2027",
      time: "09.00 – 10.30 WIB",
      venue: "Masjid Al-Ikhlas",
      address: "Jl. Cempaka Putih No. 12, Bandung",
      mapsQuery: "Masjid Al-Ikhlas Jl. Cempaka Putih Bandung",
    },
    {
      title: "Resepsi",
      day: "Sabtu",
      date: "12 Juni 2027",
      time: "11.00 – 14.00 WIB",
      venue: "Gedung Serbaguna Cempaka",
      address: "Jl. Cempaka Putih No. 12, Bandung",
      mapsQuery: "Gedung Serbaguna Cempaka Jl. Cempaka Putih Bandung",
    },
  ],
  closing:
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
};
