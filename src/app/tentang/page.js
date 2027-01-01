// src/app/tentang/page.js
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Palette,
  Scissors,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "Tentang Kami",
  description:
    "Kenali kisah hangat Ei's Simple Art milik Ibu Lely di Dusun Cimuda, Kec. Ciawigebang, Kab. Kuningan — kerajinan rajut tangan handmade bisa custom, alat & bahan merajut, serta jasa jahit, permak, dan obras.",
};

const WHATSAPP_NUMBER = "6288270883456";
const WHATSAPP_DISPLAY = "0882-7088-3456";
const MAPS_URL = "https://maps.app.goo.gl/YsBhM9QMbd6JhtRp6?g_st=ac";
const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=Dusun+Cimuda+No.12,+Mekarjaya,+Ciawigebang,+Kuningan,+Jawa+Barat+45591&t=&z=16&ie=UTF8&iwloc=&output=embed";

const WA_UMUM_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Halo Ibu Lely / Ei's Simple Art, saya ingin bertanya tentang produk rajut, pesanan custom warna, atau jadwal kunjungan.",
)}`;

const WA_JAHIT_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Halo Ibu Lely / Ei's Simple Art, saya ingin berkonsultasi mengenai layanan jasa jahit, permak, atau obras.",
)}`;

const FOCUS_RING_STOREFRONT =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront";

const FOCUS_RING_SURFACE =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

const LINI_USAHA = [
  {
    id: "produk-rajut",
    nomor: "01",
    judul: "Produk Rajut Jadi",
    deskripsi:
      "Boneka amigurumi, tas, dompet, dan aksesori yang dirajut satu per satu. Tersedia koleksi siap kirim maupun pilihan custom warna untuk hadiah.",
    href: "/katalog",
    labelTautan: "Jelajahi Katalog",
    ikon: Heart,
    cardClass:
      "bg-surface border-border-warm transition-colors hover:border-border-control",
    iconWrapClass: "bg-storefront text-primary",
    badge: null,
  },
  {
    id: "alat-bahan",
    nomor: "02",
    judul: "Alat & Bahan Merajut",
    deskripsi:
      "Pilihan benang rajut dan perlengkapan merajut bagi pemula maupun penghobi yang ingin berkarya sendiri dengan nyaman dari rumah.",
    href: "/katalog?kategori=alat-dan-bahan",
    labelTautan: "Lihat Alat & Bahan",
    ikon: Sparkles,
    cardClass:
      "bg-secondary-tint border-border-warm transition-colors hover:border-border-control",
    iconWrapClass: "bg-surface text-secondary",
    badge: null,
  },
  {
    id: "jasa-jahit",
    nomor: "03",
    judul: "Jasa Jahit & Permak",
    deskripsi:
      "Layanan jahit pakaian, permak, dan obras langsung dari rumah dengan hasil rapi. Konsultasi model, waktu pengerjaan, dan biaya lewat WhatsApp.",
    href: "#jasa-jahit",
    labelTautan: "Lihat Info Layanan",
    ikon: Scissors,
    cardClass:
      "bg-surface border-border-control/45 transition-colors hover:border-border-control",
    iconWrapClass: "bg-storefront text-primary",
    badge: "Layanan Lokal",
  },
];

const LAYANAN_JAHIT = [
  "Jahit pakaian harian & keluarga sesuai ukuran",
  "Permak panjang, lebar, serta perbaikan rapi",
  "Obras tepi kain agar jahitan lebih kuat dan awet",
];

const POIN_GARANSI = [
  {
    nomor: "01",
    judul: "Jaminan Kondisi & Kesesuaian Pesanan",
    deskripsi:
      "Jika produk rajut atau perlengkapan yang diterima mengalami kerusakan, cacat pengerjaan, atau tidak sesuai dengan pesanan, Anda dapat mengajukan retur atau penggantian.",
  },
  {
    nomor: "02",
    judul: "Batas Waktu Pengajuan 2×24 Jam",
    deskripsi:
      "Pengajuan garansi atau retur disampaikan maksimal 2×24 jam sejak paket diterima dengan melampirkan foto atau video saat paket dibuka agar mudah kami periksa.",
  },
  {
    nomor: "03",
    judul: "Kesepakatan Detail Produk Custom & Pre-Order",
    deskripsi:
      "Untuk pesanan custom warna atau Pre-Order, detail warna benang, ukuran, dan estimasi waktu pengerjaan selalu dipastikan bersama sebelum rajutan mulai dibuat.",
  },
  {
    nomor: "04",
    judul: "Penanganan Langsung & Ramah via WhatsApp",
    deskripsi:
      "Setiap kendala pesanan ditangani langsung oleh pemilik melalui WhatsApp resmi Ei's Simple Art agar solusi perbaikan atau penggantian dapat berjalan cepat dan jelas.",
  },
];

export default function TentangPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 px-4 py-6 sm:px-6 md:space-y-16 lg:px-8 lg:py-10">
      {/* 1. Pembuka Cerita & Bento Hangat */}
      <section
        aria-labelledby="tentang-hero-heading"
        className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10"
      >
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-6 lg:space-y-5">
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
            Cerita Usaha Rumahan • Ciawigebang, Kuningan
          </p>
          <h1
            id="tentang-hero-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl lg:leading-tight"
          >
            Berawal dari Hobi Merajut di Rumah, Tumbuh Menjadi Karya Hangat
          </h1>
          <div className="max-w-prose space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              Ei&apos;s Simple Art lahir dari langkah sederhana Ibu Lely yang
              mulanya hanya iseng mencoba merajut untuk mengisi waktu. Tanpa
              disangka, setiap simpul benang justru membawa rasa tenang dan
              membuatnya jatuh hati pada kerajinan tangan ini.
            </p>
            <p>
              Seiring waktu, semakin banyak karya yang berhasil dibuat hingga
              pelan-pelan tumbuh menjadi usaha kecil dari rumah untuk turut
              membantu keluarga—melayani koleksi rajut tangan, perlengkapan
              merajut, hingga jasa jahit dan permak untuk warga sekitar.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <Button
              render={<Link href="/katalog" />}
              nativeButton={false}
              className={`h-auto min-h-11 w-full justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover sm:w-auto ${FOCUS_RING_STOREFRONT}`}
            >
              Lihat Katalog
              <ArrowRight
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Button>

            <Button
              variant="outline"
              render={
                <a
                  href={WA_UMUM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Hubungi Ei's Simple Art melalui WhatsApp ${WHATSAPP_DISPLAY} (membuka tab baru)`}
                />
              }
              nativeButton={false}
              className={`h-auto min-h-11 w-full justify-center rounded-lg border-border-control bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-border-warm/40 sm:w-auto ${FOCUS_RING_STOREFRONT}`}
            >
              <MessageCircle
                className="size-4 shrink-0 text-secondary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Tanya via WhatsApp
            </Button>
          </div>
        </div>

        {/* Kolase Bento Foto Utama (Lebih Tinggi) + 2 Sorotan Singkat */}
        <div className="order-1 space-y-3 lg:order-2 lg:col-span-6">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border-warm bg-surface lg:aspect-5/4">
            <Image
              src="/tentang-proses-merajut.jpeg"
              alt="Proses merajut tangan secara teliti di usaha rumahan Ei's Simple Art, Ciawigebang, Kuningan"
              fill
              preload
              sizes="(max-width: 1023px) 100vw, 480px"
              className="object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Card className="flex flex-row items-start gap-3 rounded-xl border border-border-warm bg-secondary-tint p-4 ring-0 ring-transparent [--card-spacing:0px]">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface text-secondary"
              >
                <Heart className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  100% Rajut Tangan
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Dirajut perlahan satu per satu oleh Ibu Lely agar rapi dan
                  awet dipakai.
                </p>
              </div>
            </Card>

            <Card className="flex flex-row items-start gap-3 rounded-xl border border-border-warm bg-surface p-4 ring-0 ring-transparent [--card-spacing:0px]">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-storefront text-primary"
              >
                <Palette className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Bisa Custom Warna
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Sesuaikan paduan warna favorit untuk hadiah maupun pemakaian
                  harian.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. Tiga Lini Usaha */}
      <section aria-labelledby="lini-usaha-heading" className="space-y-6">
        <div className="grid gap-3 md:grid-cols-12 md:items-end md:gap-6">
          <div className="space-y-1.5 md:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
              Lini Usaha Kami
            </p>
            <h2
              id="lini-usaha-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              Tiga Hal yang Kami Kerjakan dari Rumah
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground md:col-span-5">
            Dua lini tersedia langsung di katalog online kami, sementara layanan
            jahit dan permak dikonsultasikan secara personal lewat WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {LINI_USAHA.map((item) => {
            const Icon = item.ikon;
            return (
              <Card
                key={item.id}
                className={`flex h-full flex-col justify-between gap-5 rounded-2xl border p-5 ring-0 ring-transparent [--card-spacing:0px] ${item.cardClass}`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${item.iconWrapClass}`}
                    >
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    {item.badge ? (
                      <span className="inline-flex items-center rounded-full bg-secondary-tint px-2.5 py-1 text-xs font-medium text-secondary">
                        {item.badge}
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="text-xs font-semibold tracking-wider text-muted-foreground tabular-nums"
                      >
                        {item.nomor}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-foreground">
                      {item.judul}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.deskripsi}
                    </p>
                  </div>
                </div>

                <Link
                  href={item.href}
                  className={`inline-flex min-h-11 w-fit items-center gap-1.5 rounded-lg text-sm font-semibold text-primary transition-colors hover:text-primary-hover ${FOCUS_RING_SURFACE}`}
                >
                  <span>{item.labelTautan}</span>
                  <ArrowRight
                    className="size-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 3. Zig-Zag 1: Ketelitian Rajut, Custom Hadiah & Alat Bahan (Foto Kiri Lebih Tinggi, Teks Kanan) */}
      <section
        aria-labelledby="cerita-rajut-heading"
        className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10"
      >
        <div className="lg:col-span-5">
          <div className="relative aspect-5/4 w-full overflow-hidden rounded-2xl border border-border-warm bg-surface lg:aspect-square">
            <Image
              src="/tentang-koleksi-dan-bahan.jpeg"
              alt="Koleksi produk rajut tangan jadi bersama pilihan benang dan alat merajut Ei's Simple Art"
              fill
              sizes="(max-width: 1023px) 100vw, 420px"
              className="object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
            Ketelitian di Setiap Simpul
          </p>
          <h2
            id="cerita-rajut-heading"
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Dari Gulungan Benang Pilihan Menjadi Karya yang Awet &amp; Bermakna
          </h2>
          <div className="max-w-prose space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              Ketika keterampilan Ibu Lely semakin mahir dan hasil rajutannya
              makin dikenal, pesanan pun datang dari berbagai kebutuhan—mulai
              dari boneka amigurumi yang manis, tas dan dompet rajut untuk
              dipakai sehari-hari, hingga aksesori kecil untuk kado orang
              terdekat.
            </p>
            <p>
              Setiap karya diawali dengan memilih benang yang nyaman di tangan
              dan rapi saat dirajut. Karena banyak pelanggan yang juga menyukai
              kerajinan serupa, kami turut menyediakan pilihan benang serta alat
              merajut yang biasa kami pakai sendiri di rumah.
            </p>
          </div>

          <Card className="flex flex-row items-start gap-3 rounded-xl border border-border-warm bg-secondary-tint/75 p-4 ring-0 ring-transparent [--card-spacing:0px]">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface text-secondary"
            >
              <Gift className="size-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Ingin pesan warna khusus untuk hadiah?
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Sebagian besar koleksi rajut kami menerima pesanan custom warna
                atau Pre-Order. Pilih produk bertanda bisa custom di katalog,
                atau tanyakan ketersediaan warna benang terlebih dahulu lewat
                WhatsApp.
              </p>
            </div>
          </Card>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="rounded-full border border-border-warm bg-surface px-3 py-1 text-xs font-medium text-foreground">
              Siap Kirim
            </span>
            <span className="rounded-full border border-border-warm bg-surface px-3 py-1 text-xs font-medium text-foreground">
              Bisa Custom / Pre-Order
            </span>
            <span className="rounded-full border border-border-warm bg-surface px-3 py-1 text-xs font-medium text-foreground">
              Alat &amp; Bahan Merajut
            </span>
          </div>
        </div>
      </section>

      {/* 4. Zig-Zag 2: Jasa Jahit, Permak & Obras (Teks Kiri, Foto Kanan Lebih Tinggi) */}
      <section
        id="jasa-jahit"
        aria-labelledby="jasa-jahit-heading"
        className="scroll-mt-24 grid items-center gap-6 rounded-2xl border border-border-warm bg-surface p-5 sm:p-7 lg:grid-cols-12 lg:gap-10 lg:p-8"
      >
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-tint px-3 py-1 text-xs font-semibold text-secondary">
              <Scissors
                className="size-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Layanan Lokal • Pesan via WhatsApp
            </span>
          </div>

          <h2
            id="jasa-jahit-heading"
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Memperluas Karya ke Jasa Jahit, Permak &amp; Obras
          </h2>

          <div className="max-w-prose space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              Seiring keterampilan yang terus berkembang dan modal yang
              terkumpul sedikit demi sedikit, Ibu Lely melengkapi usaha rumahan
              ini dengan mesin jahit dan mesin obras. Kini Ei&apos;s Simple Art
              juga menerima jasa jahit pakaian, permak, dan obras untuk
              kebutuhan harian warga sekitar.
            </p>
            <p>
              Karena ukuran dan kebutuhan tiap pakaian berbeda, layanan ini
              tidak dipesan melalui keranjang belanja website. Cukup kirim pesan
              lewat WhatsApp untuk berdiskusi soal model, estimasi waktu, dan
              biaya sebelum datang atau menitipkan kain.
            </p>
          </div>

          <ul className="space-y-2 pt-0.5 text-sm text-foreground">
            {LAYANAN_JAHIT.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary-tint text-secondary"
                >
                  <Check className="size-3" strokeWidth={2.25} />
                </span>
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-1">
            <Button
              render={
                <a
                  href={WA_JAHIT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Konsultasi jasa jahit dan permak via WhatsApp ${WHATSAPP_DISPLAY} (membuka tab baru)`}
                />
              }
              nativeButton={false}
              className={`h-auto min-h-11 w-full justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover sm:w-auto ${FOCUS_RING_SURFACE}`}
            >
              <MessageCircle
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Konsultasi Jahit via WhatsApp
            </Button>
            <p className="text-xs text-muted-foreground">
              WhatsApp resmi:{" "}
              <span className="font-medium text-foreground">
                {WHATSAPP_DISPLAY}
              </span>
            </p>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5">
          <div className="relative aspect-5/4 w-full overflow-hidden rounded-xl border border-border-warm bg-storefront lg:aspect-square">
            <Image
              src="/tentang-jasa-jahit.jpeg"
              alt="Meja mesin jahit dan obras rumahan untuk layanan jasa jahit dan permak Ei's Simple Art"
              fill
              sizes="(max-width: 1023px) 100vw, 400px"
              className="object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>
        </div>
      </section>

      {/* 5. Komitmen Garansi (01–04) & Lokasi + Peta */}
      <section
        aria-labelledby="garansi-lokasi-heading"
        className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10"
      >
        {/* Sisi Kiri: Daftar Bernomor 01–04 */}
        <div className="space-y-5 lg:col-span-7">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-secondary uppercase">
              <ShieldCheck
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Garansi &amp; Retur
            </p>
            <h2
              id="garansi-lokasi-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              Belanja Tenang dengan Jaminan Kami
            </h2>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Kami ingin setiap paket yang tiba di tangan Anda membawa rasa
              senang. Berikut komitmen garansi dan retur yang berlaku di
              Ei&apos;s Simple Art.
            </p>
          </div>

          <ol className="divide-y divide-border-warm border-y border-border-warm">
            {POIN_GARANSI.map((poin) => (
              <li key={poin.nomor} className="flex items-start gap-4 py-4">
                <span className="mt-0.5 w-7 shrink-0 text-sm font-bold tracking-tight text-primary tabular-nums">
                  {poin.nomor}
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm font-semibold text-foreground sm:text-base">
                    {poin.judul}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {poin.deskripsi}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Sisi Kanan: Kartu Lokasi, Peta & Kontak */}
        <Card className="space-y-4 rounded-2xl border border-border-warm bg-surface p-5 ring-0 ring-transparent [--card-spacing:0px] sm:p-6 lg:col-span-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Kunjungi atau Hubungi Kami
            </h2>
            <p className="text-sm text-muted-foreground">
              Rumah produksi sekaligus titik pengambilan dan kunjungan warga
              sekitar.
            </p>
          </div>

          {/* Tampilan Peta Google Maps */}
          <div className="overflow-hidden rounded-xl border border-border-warm bg-storefront">
            <iframe
              src={MAPS_EMBED_URL}
              title="Peta lokasi Ei's Simple Art di Dusun Cimuda, Ciawigebang, Kuningan"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-52 w-full border-0 sm:h-56"
            />
          </div>

          <Button
            variant="outline"
            render={
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka titik lokasi Ei's Simple Art di Google Maps (membuka tab baru)"
              />
            }
            nativeButton={false}
            className={`h-auto min-h-11 w-full justify-center rounded-lg border-border-control bg-surface px-4 py-2.5 text-sm font-medium text-foreground hover:bg-storefront ${FOCUS_RING_SURFACE}`}
          >
            <MapPin
              className="size-4 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Buka di Google Maps
            <ExternalLink
              className="size-3.5 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Button>

          <address className="space-y-3 border-t border-border-warm pt-4 text-sm not-italic text-muted-foreground">
            <div className="flex items-start gap-2.5">
              <MapPin
                aria-hidden="true"
                strokeWidth={1.75}
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <p className="leading-relaxed">
                Dusun Cimuda No.12, RT.1/RW.4, Desa Mekarjaya, Kec. Ciawigebang,
                Kab. Kuningan, Jawa Barat 45591
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock
                aria-hidden="true"
                strokeWidth={1.75}
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <p className="leading-relaxed">
                <span className="font-medium text-foreground">
                  09.00–17.00 WIB
                </span>{" "}
                (hari kerja, jadwal fleksibel).
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  Mohon konfirmasi via WhatsApp terlebih dahulu sebelum
                  berkunjung. Tutup malam hari.
                </span>
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <MessageCircle
                aria-hidden="true"
                strokeWidth={1.75}
                className="mt-0.5 size-4 shrink-0 text-secondary"
              />
              <a
                href={WA_UMUM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat WhatsApp Ei's Simple Art di ${WHATSAPP_DISPLAY} (membuka tab baru)`}
                className={`-my-2.5 inline-flex min-h-11 items-center rounded-lg font-semibold text-secondary underline-offset-4 transition-colors hover:underline ${FOCUS_RING_SURFACE}`}
              >
                WhatsApp: {WHATSAPP_DISPLAY}
              </a>
            </div>
          </address>
        </Card>
      </section>

      {/* 6. Penutup Hangat (Banner Ajakan Ringkas) */}
      <section aria-labelledby="penutup-cta-heading">
        <Card className="flex flex-col justify-between gap-5 rounded-2xl border border-border-warm bg-secondary-tint p-6 ring-0 ring-transparent [--card-spacing:0px] sm:p-8 md:flex-row md:items-center">
          <div className="max-w-xl space-y-1.5">
            <h2
              id="penutup-cta-heading"
              className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
            >
              Siap Menemukan Karya Rajut atau Ingin Berdiskusi Lebih Dulu?
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Lihat koleksi siap kirim dan pilihan custom di katalog, atau sapa
              Ibu Lely lewat WhatsApp untuk tanya warna benang maupun jasa
              jahit.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:shrink-0">
            <Button
              render={<Link href="/katalog" />}
              nativeButton={false}
              className={`h-auto min-h-11 w-full justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover sm:w-auto ${FOCUS_RING_SURFACE}`}
            >
              Jelajahi Katalog
              <ArrowRight
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Button>

            <Button
              variant="outline"
              render={
                <a
                  href={WA_UMUM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat WhatsApp Ei's Simple Art ${WHATSAPP_DISPLAY} (membuka tab baru)`}
                />
              }
              nativeButton={false}
              className={`h-auto min-h-11 w-full justify-center rounded-lg border-border-control bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-storefront sm:w-auto ${FOCUS_RING_SURFACE}`}
            >
              Chat WhatsApp
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
