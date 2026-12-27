"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { hrefKategori } from "./categoryUtils";

export default function CategorySearch({ cari }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  // Samakan isi input dengan URL (mis. setelah "Reset Pencarian"), kecuali sedang diketik
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) input.value = cari;
  }, [cari]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleChange(event) {
    const nilai = event.target.value.trim();
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      // Pencarian baru selalu kembali ke halaman 1
      startTransition(() => {
        router.replace(hrefKategori({ cari: nilai, page: 1 }), { scroll: false });
      });
    }, 300);
  }

  const Ikon = isPending ? LoaderCircle : Search;

  return (
    <Card role="search" className="p-3">
      <div className="relative">
        <Label htmlFor="cari-kategori" className="sr-only">
          Cari nama kategori
        </Label>
        <Ikon
          className={`pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground ${isPending ? "animate-spin" : ""}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <Input
          ref={inputRef}
          id="cari-kategori"
          type="search"
          defaultValue={cari}
          onChange={handleChange}
          placeholder="Cari nama kategori..."
          className="h-11 bg-surface pl-10"
        />
      </div>
    </Card>
  );
}