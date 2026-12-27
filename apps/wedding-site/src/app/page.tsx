import Link from "next/link";
import { InvitationPreview } from "@/components/invitation/invitation-preview";
import { DEMO_INVITATION } from "@/data/invitation";
import { INVITATION_THEMES } from "@/lib/invitation-themes";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col items-center px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <header className="text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#8a7f70]">
          Zavron · Undangan Digital
        </p>
        <h1 className="mt-4 font-serif text-[42px] font-medium leading-none text-[#2a2520] sm:text-[52px]">
          Floral Series
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-[#6f665b]">
          Satu set komponen, lima palet warna. Bunga, bingkai, dan ornamen digambar sebagai SVG
          dan tipografi dirender sebagai teks — bukan gambar tempel, jadi warna dan isinya bisa
          diganti.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link
            href="/preview"
            className="inline-flex h-11 items-center rounded-full bg-[#2a2520] px-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f6f1e8] transition-colors hover:bg-[#3b342d]"
          >
            Lihat full preview
          </Link>
          <span className="text-[12px] text-[#8a7f70]">Halaman lengkap untuk Teh Fira</span>
        </div>
      </header>

      <div className="mt-10 w-full">
        <InvitationPreview invitation={DEMO_INVITATION} themes={INVITATION_THEMES} />
      </div>

      <footer className="mt-16 text-center text-[11px] leading-relaxed tracking-[0.04em] text-[#8a7f70]">
        Data contoh — nama, tanggal, dan lokasi fiktif.
        <span className="mx-2" aria-hidden>
          ·
        </span>
        <a href="/panitia" className="underline underline-offset-2 hover:text-[#2a2520]">
          Masuk Panitia
        </a>
      </footer>
    </main>
  );
}
