"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { hrefProduk } from "./productUtils";

const SEMUA = "semua";

function FilterSelect({ label, value, items, onPilih, disabled }) {
  return (
    <Select items={items} value={value || SEMUA} disabled={disabled}
      onValueChange={(baru) => onPilih(baru === SEMUA ? "" : baru)}>
      <SelectTrigger aria-label={label} className="w-full bg-surface data-[size=default]:h-11 md:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} className="min-h-11">{item.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function ProductToolbar({ filter, daftarKategori }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  // Samakan isi input dengan URL (mis. setelah "Reset Filter"), kecuali sedang diketik
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) input.value = filter.cari;
  }, [filter.cari]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Setiap perubahan filter kembali ke halaman 1
  function terapkan(ubahan) {
    clearTimeout(timerRef.current);
    const cari = inputRef.current.value.trim();
    startTransition(() => {
      router.replace(hrefProduk({ ...filter, cari, ...ubahan, page: 1 }), { scroll: false });
    });
  }

  function ketik() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => terapkan({}), 300);
  }

  const Ikon = isPending ? LoaderCircle : Search;

  return (
    <Card role="search" className="gap-3 p-3 md:flex-row">
      <div className="relative min-w-0 flex-1">
        <Label htmlFor="cari-produk" className="sr-only">Cari nama atau deskripsi produk</Label>
        <Ikon
          className={`pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground ${isPending ? "animate-spin" : ""}`}
          strokeWidth={1.75} aria-hidden="true" />
        <Input ref={inputRef} id="cari-produk" type="search" maxLength={100} defaultValue={filter.cari}
          onChange={ketik} placeholder="Cari nama atau deskripsi produk..." className="h-11 bg-surface pl-10" />
      </div>
      <FilterSelect label="Filter kategori" value={filter.kategori} disabled={isPending}
        onPilih={(kategori) => terapkan({ kategori })}
        items={[{ value: SEMUA, label: "Semua Kategori" },
          ...daftarKategori.map((k) => ({ value: k.slug, label: k.nama }))]} />
      <FilterSelect label="Filter status" value={filter.status} disabled={isPending}
        onPilih={(status) => terapkan({ status })}
        items={[{ value: SEMUA, label: "Semua Status" }, { value: "aktif", label: "Aktif" },
          { value: "nonaktif", label: "Non-aktif" }]} />
    </Card>
  );
}