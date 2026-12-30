'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function TentangError({ reset }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#FAF7F2] px-4 py-12">
      <div className="w-full max-w-md rounded-[12px] border border-[#E8E1D7] bg-white p-6 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-[#B33535]" strokeWidth={1.75} />
        <h1 className="mt-3 text-lg font-semibold text-[#2D2A26]">
          Halaman Tentang Belum Dapat Dimuat
        </h1>
        <p className="mt-2 text-sm text-[#5C564E]">
          Terjadi gangguan sementara saat menampilkan informasi usaha. Silakan coba lagi.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#A84E32] px-5 text-sm font-medium text-white transition-colors hover:bg-[#8E3F27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A84E32]"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[#8C8275] px-5 text-sm font-medium text-[#2D2A26] hover:bg-[#FAF7F2]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
