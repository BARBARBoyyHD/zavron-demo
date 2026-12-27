import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#efeae5] px-6">
      <div className="w-full max-w-sm rounded-[28px] border border-[#ddd5c9] bg-[#faf7f1] px-8 py-10 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#8a7f70]">Undangan</p>
        <h1 className="mt-3 font-serif text-3xl italic text-[#2a2520]">Undangan tidak ditemukan</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6f665b]">
          Periksa kembali tautan yang Anda terima dari penyelenggara, atau hubungi keluarga yang
          mengundang Anda.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-[12px] font-medium uppercase tracking-[0.22em] text-[#2a2520] underline underline-offset-4"
        >
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
