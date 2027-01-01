import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";
import { auth } from "../src/lib/auth.js";

const SLUG_ALAT_BAHAN = "alat-dan-bahan";
const PLACEHOLDER_PREFIX = "https://placehold.co/";

const AKUN_DEMO = [
  {
    name: "Admin Ei's Simple Art",
    email: "admin@eissimpleart.demo",
    password: "AdminDemo123!",
    role: "ADMIN",
  },
  {
    name: "Pembeli Demo",
    email: "user@eissimpleart.demo",
    password: "UserDemo123!",
    role: "USER",
  },
];

const DATA_KATEGORI = [
  {
    nama: "Boneka",
    slug: "boneka",
    deskripsi:
      "Boneka amigurumi rajut tangan handmade dengan isian dakron lembut.",
    urutan: 1,
  },
  {
    nama: "Tas",
    slug: "tas",
    deskripsi:
      "Tas rajut harian yang kuat dan ringan, bisa custom ukuran serta warna.",
    urutan: 2,
  },
  {
    nama: "Dompet",
    slug: "dompet",
    deskripsi: "Dompet rajut tangan untuk uang kertas, kartu, maupun koin.",
    urutan: 3,
  },
  {
    nama: "Aksesoris",
    slug: "aksesoris",
    deskripsi:
      "Gantungan kunci dan aksesoris rajut kecil cocok untuk kado maupun suvenir.",
    urutan: 4,
  },
  {
    nama: "Alat & Bahan",
    slug: "alat-dan-bahan",
    deskripsi:
      "Perlengkapan merajut seperti benang, hakpen, kain furing, dan penanda rajut.",
    urutan: 5,
  },
];

const DATA_TARIF_ONGKIR = [
  {
    kodeProvinsi: "32",
    namaProvinsi: "JAWA BARAT",
    tarifFlat: 12000,
    estimasiHari: "1-2 hari",
  },
  {
    kodeProvinsi: "31",
    namaProvinsi: "DKI JAKARTA",
    tarifFlat: 15000,
    estimasiHari: "2-3 hari",
  },
  {
    kodeProvinsi: "36",
    namaProvinsi: "BANTEN",
    tarifFlat: 16000,
    estimasiHari: "2-3 hari",
  },
  {
    kodeProvinsi: "33",
    namaProvinsi: "JAWA TENGAH",
    tarifFlat: 15000,
    estimasiHari: "2-3 hari",
  },
  {
    kodeProvinsi: "34",
    namaProvinsi: "DI YOGYAKARTA",
    tarifFlat: 17000,
    estimasiHari: "2-3 hari",
  },
  {
    kodeProvinsi: "35",
    namaProvinsi: "JAWA TIMUR",
    tarifFlat: 20000,
    estimasiHari: "3-4 hari",
  },
  {
    kodeProvinsi: "DEFAULT",
    namaProvinsi: "LUAR PULAU JAWA / LAINNYA",
    tarifFlat: 35000,
    estimasiHari: "4-7 hari",
  },
];

const CARA_PERAWATAN_RAJUT =
  "Cuci tangan dengan air dingin dan sabun lembut, jangan diperas kuat, jemur mendatar di tempat teduh.";

const DATA_PRODUK = [
  {
    nama: "Boneka Kelinci Amigurumi",
    slug: "boneka-kelinci-amigurumi",
    kategoriSlug: "boneka",
    deskripsi:
      "Boneka kelinci amigurumi rajut tangan dengan jahitan rapat dan isian dakron empuk. Cocok dijadikan kado atau pajangan kamar.",
    harga: 196000,
    stok: 5,
    gambarUrl: "/images/produk/boneka-kelinci-amigurumi.jpeg",
    galeriUrl: [],
    isHandmade: true,
    bisaCustom: true,
    pilihanWarna: ["Krem", "Cokelat Susu", "Dusty Pink"],
    estimasiHariPo: 5,
    bahanBenang: "Milk Cotton 5-ply",
    ukuran: "Tinggi ±22 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Boneka Amigurumi Badut",
    slug: "boneka-amigurumi-badut",
    kategoriSlug: "boneka",
    deskripsi:
      "Boneka amigurumi karakter badut ceria hasil rajutan tangan penuh ketelitian. Bisa request kombinasi warna baju dan topi.",
    harga: 147000,
    stok: 4,
    gambarUrl: "/images/produk/boneka-amigurumi-badut.jpeg",
    galeriUrl: [],
    isHandmade: true,
    bisaCustom: true,
    pilihanWarna: ["Terakota", "Sage", "Krem"],
    estimasiHariPo: 5,
    bahanBenang: "Milk Cotton 5-ply",
    ukuran: "Tinggi ±18 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Dompet Rajut Bunga",
    slug: "dompet-rajut-bunga",
    kategoriSlug: "dompet",
    deskripsi:
      "Dompet rajut handmade beraksen motif bunga timbul dengan resleting rapi dan lapisan dalam furing.",
    harga: 118750,
    stok: 6,
    gambarUrl: "/images/produk/dompet-rajut-bunga-1.jpeg",
    galeriUrl: [
      "/images/produk/dompet-rajut-bunga-2.jpeg",
      "/images/produk/dompet-rajut-bunga-3.jpeg",
    ],
    isHandmade: true,
    bisaCustom: true,
    pilihanWarna: ["Krem", "Sage", "Terakota", "Marun"],
    estimasiHariPo: 3,
    bahanBenang: "Benang Katun Bali",
    ukuran: "±19 x 10 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Benang Rajut T-shirt",
    slug: "benang-rajut-t-shirt",
    kategoriSlug: "alat-dan-bahan",
    deskripsi:
      "Benang rajut t-shirt lembut dan elastis, ideal untuk membuat tas, keranjang penyimpanan, atau tatakan gelas.",
    harga: 55000,
    stok: 20,
    gambarUrl: "/images/produk/benang-rajut-t-shirt-1.jpeg",
    galeriUrl: [
      "/images/produk/benang-rajut-t-shirt-2.jpeg",
      "/images/produk/benang-rajut-t-shirt-3.jpeg",
    ],
    isHandmade: false,
    bisaCustom: false,
    pilihanWarna: ["Krem", "Sage", "Hitam", "Terakota"],
    estimasiHariPo: null,
    bahanBenang: "Katun kaos (T-shirt yarn)",
    ukuran: "Ketebalan ±5 mm, berat ±100 gr",
    caraPerawatan: null,
  },
  {
    nama: "Gantungan Kunci Rajut Bunga Mini",
    slug: "gantungan-kunci-rajut-bunga-mini",
    kategoriSlug: "aksesoris",
    deskripsi:
      "Gantungan kunci rajut berbentuk bunga mungil lengkap dengan ring gantungan kokoh untuk tas atau kunci.",
    harga: 10000,
    stok: 15,
    gambarUrl: "/images/produk/gantungan-kunci-rajut-bunga-mini-1.jpeg",
    galeriUrl: ["/images/produk/gantungan-kunci-rajut-bunga-mini-2.jpeg"],
    isHandmade: true,
    bisaCustom: false,
    pilihanWarna: ["Kuning Pastel", "Dusty Pink", "Putih"],
    estimasiHariPo: null,
    bahanBenang: "Milk Cotton 4-ply",
    ukuran: "Diameter ±5 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Gantungan Kunci Rajut Hewan Mini",
    slug: "gantungan-kunci-rajut-hewan-mini",
    kategoriSlug: "aksesoris",
    deskripsi:
      "Gantungan kunci rajut karakter hewan mini yang ringan dan menggemaskan, cocok untuk hadiah teman atau suvenir.",
    harga: 15000,
    stok: 12,
    gambarUrl: "/images/produk/gantungan-kunci-rajut-hewan-mini-1.jpeg",
    galeriUrl: [
      "/images/produk/gantungan-kunci-rajut-hewan-mini-2.jpeg",
      "/images/produk/gantungan-kunci-rajut-hewan-mini-3.jpeg",
    ],
    isHandmade: true,
    bisaCustom: false,
    pilihanWarna: ["Cokelat", "Krem", "Abu-abu"],
    estimasiHariPo: null,
    bahanBenang: "Milk Cotton 4-ply",
    ukuran: "Tinggi ±6 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Tas Selempang Rajut",
    slug: "tas-selempang-rajut",
    kategoriSlug: "tas",
    deskripsi:
      "Tas selempang rajut dengan tali panjang nyaman dan furing dalam, muat ponsel, dompet, serta kebutuhan harian.",
    harga: 165000,
    stok: 4,
    gambarUrl: "/images/produk/tas-selempang-rajut-1.jpeg",
    galeriUrl: [
      "/images/produk/tas-selempang-rajut-2.jpeg",
      "/images/produk/tas-selempang-rajut-3.jpeg",
    ],
    isHandmade: true,
    bisaCustom: true,
    pilihanWarna: ["Krem", "Cokelat Tua", "Sage"],
    estimasiHariPo: 7,
    bahanBenang: "Benang Poliester",
    ukuran: "±22 x 16 x 6 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Tote Bag Rajut",
    slug: "tote-bag-rajut",
    kategoriSlug: "tas",
    deskripsi:
      "Tote bag rajut berkapasitas lega dengan pegangan kokoh untuk kuliah, kerja, atau belanja santai.",
    harga: 185000,
    stok: 3, // Contoh nyata stok terbatas jujur (1-3 pcs)
    gambarUrl: "/images/produk/tote-bag-rajut-1.jpeg",
    galeriUrl: ["/images/produk/tote-bag-rajut-2.jpeg"],
    isHandmade: true,
    bisaCustom: true,
    pilihanWarna: ["Krem", "Terakota", "Sage", "Hitam"],
    estimasiHariPo: 7,
    bahanBenang: "Benang Katun Bali",
    ukuran: "±32 x 36 x 8 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Dompet Koin Rajut",
    slug: "dompet-koin-rajut",
    kategoriSlug: "dompet",
    deskripsi:
      "Dompet koin rajut ringkas dengan kancing/resleting praktis untuk menyimpan uang receh, earphone, atau lip balm.",
    harga: 45000,
    stok: 10,
    gambarUrl: "/images/produk/dompet-koin-rajut-1.jpeg",
    galeriUrl: ["/images/produk/dompet-koin-rajut-2.jpeg"],
    isHandmade: true,
    bisaCustom: true,
    pilihanWarna: ["Sage", "Terakota", "Krem", "Navy"],
    estimasiHariPo: 2,
    bahanBenang: "Benang Poliester",
    ukuran: "±10 x 8 cm",
    caraPerawatan: CARA_PERAWATAN_RAJUT,
  },
  {
    nama: "Jarum Hakpen Rajut",
    slug: "jarum-hakpen-rajut",
    kategoriSlug: "alat-dan-bahan",
    deskripsi:
      "Jarum hakpen ergonomis dengan gagang nyaman digenggam untuk pemula maupun perajin berpengalaman.",
    harga: 18000,
    stok: 25,
    gambarUrl: "/images/produk/jarum-hakpen-rajut.jpeg",
    galeriUrl: [],
    isHandmade: false,
    bisaCustom: false,
    pilihanWarna: ["3.0 mm", "4.0 mm", "5.0 mm"],
    estimasiHariPo: null,
    bahanBenang: null,
    ukuran: "Panjang ±14 cm",
    caraPerawatan: null,
  },
  {
    nama: "Kain Furing Pelapis Tas",
    slug: "kain-furing-pelapis-tas",
    kategoriSlug: "alat-dan-bahan",
    deskripsi:
      "Kain furing halus untuk melapisi bagian dalam tas atau dompet rajut agar bentuk tetap rapi dan barang tidak tersangkut.",
    harga: 25000,
    stok: 15,
    gambarUrl: "/images/produk/kain-furing-pelapis-tas-1.jpeg",
    galeriUrl: ["/images/produk/kain-furing-pelapis-tas-2.jpeg"],
    isHandmade: false,
    bisaCustom: false,
    pilihanWarna: ["Krem", "Cokelat", "Hitam"],
    estimasiHariPo: null,
    bahanBenang: null,
    ukuran: "±100 x 115 cm",
    caraPerawatan: null,
  },
  {
    nama: "Peniti Penanda Rajut (Stitch Marker)",
    slug: "peniti-penanda-rajut",
    kategoriSlug: "alat-dan-bahan",
    deskripsi:
      "Set peniti penanda tusukan rajut warna-warni untuk membantu menghitung pola amigurumi maupun rajutan melingkar.",
    harga: 12000,
    stok: 30,
    gambarUrl: "/images/produk/peniti-penanda-rajut-1.jpeg",
    galeriUrl: [
      "/images/produk/peniti-penanda-rajut-2.jpeg",
      "/images/produk/peniti-penanda-rajut-3.jpeg",
    ],
    isHandmade: false,
    bisaCustom: false,
    pilihanWarna: ["Campur Warna"],
    estimasiHariPo: null,
    bahanBenang: null,
    ukuran: "Isi 20 pcs / pack",
    caraPerawatan: null,
  },
];

async function seedAkunDemo() {
  for (const akun of AKUN_DEMO) {
    const existing = await prisma.user.findUnique({
      where: { email: akun.email },
      select: { id: true },
    });

    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          name: akun.name,
          email: akun.email,
          password: akun.password,
        },
      });
    }

    await prisma.user.update({
      where: { email: akun.email },
      data: {
        name: akun.name,
        role: akun.role,
        emailVerified: true,
      },
    });
  }
  console.log(`Seed akun demo selesai (${AKUN_DEMO.length} akun).`);
}

async function seedKategori() {
  const mapSlugKeId = new Map();
  for (const kat of DATA_KATEGORI) {
    const hasil = await prisma.kategori.upsert({
      where: { slug: kat.slug },
      update: {
        nama: kat.nama,
        deskripsi: kat.deskripsi,
        urutan: kat.urutan,
      },
      create: kat,
    });
    mapSlugKeId.set(hasil.slug, hasil.id);
  }
  console.log(`Seed kategori selesai (${DATA_KATEGORI.length} kategori).`);
  return mapSlugKeId;
}

async function seedTarifOngkir() {
  for (const tarif of DATA_TARIF_ONGKIR) {
    await prisma.tarifOngkir.upsert({
      where: { kodeProvinsi: tarif.kodeProvinsi },
      update: {
        namaProvinsi: tarif.namaProvinsi,
        tarifFlat: tarif.tarifFlat,
        estimasiHari: tarif.estimasiHari,
      },
      create: tarif,
    });
  }
  console.log(`Seed tarif ongkir selesai (${DATA_TARIF_ONGKIR.length} tarif).`);
}

async function seedProduk(mapSlugKeId) {
  let digantiDariPlaceholder = 0;

  for (const item of DATA_PRODUK) {
    const { kategoriSlug, galeriUrl = [], ...dataProduk } = item;
    const kategoriId = mapSlugKeId.get(kategoriSlug);
    if (!kategoriId) {
      throw new Error(
        `Kategori dengan slug "${kategoriSlug}" tidak ditemukan.`,
      );
    }

    const isAlatBahan = kategoriSlug === SLUG_ALAT_BAHAN;
    // Aset lokal seed memakai "" pada galeriPath agar sejajar galeriUrl & aman dari auto-delete Supabase
    const galeriPath = galeriUrl.map(() => "");

    const produk = await prisma.produk.upsert({
      where: { slug: dataProduk.slug },
      // Dikosongkan agar produk/foto yang sudah diedit di dashboard admin tidak tertimpa saat seed diulang
      update: {},
      create: {
        ...dataProduk,
        kategoriId,
        isHandmade: isAlatBahan ? false : dataProduk.isHandmade,
        bisaCustom: isAlatBahan ? false : dataProduk.bisaCustom,
        gambarPath: null, // Foto lokal seed tidak ikut dihapus auto-delete Supabase
        galeriUrl,
        galeriPath,
        isAktif: true,
      },
      select: {
        id: true,
        gambarUrl: true,
        gambarPath: true,
        galeriUrl: true,
      },
    });

    // Migrasi idempotent: hanya ganti baris lama yang masih memakai foto placeholder placehold.co
    if (
      produk.gambarUrl.startsWith(PLACEHOLDER_PREFIX) &&
      produk.gambarPath === null
    ) {
      const updateFoto = {
        gambarUrl: dataProduk.gambarUrl,
        gambarPath: null,
      };
      if (produk.galeriUrl.length === 0 && galeriUrl.length > 0) {
        updateFoto.galeriUrl = galeriUrl;
        updateFoto.galeriPath = galeriPath;
      }

      await prisma.produk.update({
        where: { id: produk.id },
        data: updateFoto,
      });
      digantiDariPlaceholder += 1;
    }
  }

  console.log(
    `Seed produk selesai (${DATA_PRODUK.length} produk, ${digantiDariPlaceholder} foto placeholder diperbarui).`,
  );
}

async function main() {
  await seedAkunDemo();
  const mapSlugKeId = await seedKategori();
  await seedTarifOngkir();
  await seedProduk(mapSlugKeId);
  console.log("Semua data seed Ei's Simple Art berhasil dijalankan.");
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(process.exitCode ?? 0);
  });
