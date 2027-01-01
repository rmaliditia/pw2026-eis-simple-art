import { formatRupiah } from "@/lib/format";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_EMAIL_FROM = "onboarding@resend.dev";
const NAMA_TOKO = "Ei's Simple Art";
const ALAMAT_TOKO =
  "Dusun Cimuda No.12, Kec. Ciawigebang, Kab. Kuningan, Jawa Barat";
const WHATSAPP_TOKO = "0882-7088-3456";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveEmailFrom() {
  const rawFrom = process.env.EMAIL_FROM?.trim() || DEFAULT_EMAIL_FROM;
  if (rawFrom.includes("<")) {
    return rawFrom;
  }
  return `${NAMA_TOKO} <${rawFrom}>`;
}

function renderItemRowsHtml(detailPesanan = []) {
  if (!Array.isArray(detailPesanan) || detailPesanan.length === 0) {
    return "";
  }

  return detailPesanan
    .map((item) => {
      const namaProduk = escapeHtml(item.namaProdukSnapshot || "Produk");
      const jumlah = Number.isFinite(Number(item.jumlah))
        ? Number(item.jumlah)
        : 1;
      const hargaSatuan = Number.isFinite(Number(item.hargaSnapshot))
        ? Number(item.hargaSnapshot)
        : 0;
      const subtotalItem = hargaSatuan * jumlah;

      const metaParts = [];
      if (item.pilihanWarna) {
        metaParts.push(`Warna/Varian: ${escapeHtml(item.pilihanWarna)}`);
      }
      if (item.catatanCustom) {
        metaParts.push(`Catatan custom: ${escapeHtml(item.catatanCustom)}`);
      }

      const metaHtml =
        metaParts.length > 0
          ? `<div style="margin-top:4px;font-size:12px;color:#5C564E;">${metaParts.join(
              " &bull; ",
            )}</div>`
          : "";

      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E8E1D7;vertical-align:top;">
            <div style="font-size:14px;font-weight:600;color:#2D2A26;">${namaProduk}</div>
            <div style="margin-top:2px;font-size:13px;color:#5C564E;">${jumlah} x ${formatRupiah(hargaSatuan)}</div>
            ${metaHtml}
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #E8E1D7;vertical-align:top;text-align:right;white-space:nowrap;font-size:14px;font-weight:600;color:#2D2A26;">
            ${formatRupiah(subtotalItem)}
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderItemLinesText(detailPesanan = []) {
  if (!Array.isArray(detailPesanan) || detailPesanan.length === 0) {
    return "";
  }

  return detailPesanan
    .map((item) => {
      const namaProduk = item.namaProdukSnapshot || "Produk";
      const jumlah = Number.isFinite(Number(item.jumlah))
        ? Number(item.jumlah)
        : 1;
      const hargaSatuan = Number.isFinite(Number(item.hargaSnapshot))
        ? Number(item.hargaSnapshot)
        : 0;
      const subtotalItem = hargaSatuan * jumlah;

      const infoTambahan = [];
      if (item.pilihanWarna) infoTambahan.push(`Warna: ${item.pilihanWarna}`);
      if (item.catatanCustom)
        infoTambahan.push(`Custom: ${item.catatanCustom}`);

      const suffix =
        infoTambahan.length > 0 ? ` (${infoTambahan.join(", ")})` : "";
      return `- ${namaProduk}${suffix} | ${jumlah} x ${formatRupiah(hargaSatuan)} = ${formatRupiah(subtotalItem)}`;
    })
    .join("\n");
}

function buildRingkasanPembayaranHtml(pesanan) {
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:12px;">
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#5C564E;">Subtotal Produk</td>
        <td style="padding:4px 0;font-size:13px;color:#2D2A26;text-align:right;">${formatRupiah(pesanan.subtotal)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#5C564E;">Ongkos Kirim</td>
        <td style="padding:4px 0;font-size:13px;color:#2D2A26;text-align:right;">${formatRupiah(pesanan.ongkosKirim)}</td>
      </tr>
      <tr>
        <td style="padding:8px 0 0;border-top:1px solid #E8E1D7;font-size:15px;font-weight:700;color:#2D2A26;">Total Bayar</td>
        <td style="padding:8px 0 0;border-top:1px solid #E8E1D7;font-size:15px;font-weight:700;color:#A84E32;text-align:right;">${formatRupiah(pesanan.totalBayar)}</td>
      </tr>
    </table>
  `;
}

function wrapEmailLayout({
  badgeText,
  badgeBg,
  badgeColor,
  heading,
  bodyHtml,
}) {
  return `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(heading)}</title>
      </head>
      <body style="margin:0;padding:24px 16px;background-color:#FAF7F2;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#2D2A26;line-height:1.55;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E8E1D7;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:24px 24px 16px;border-bottom:1px solid #E8E1D7;">
              <div style="font-size:18px;font-weight:700;color:#2D2A26;">${NAMA_TOKO}</div>
              <div style="margin-top:10px;display:inline-block;padding:4px 12px;border-radius:9999px;background-color:${badgeBg};color:${badgeColor};font-size:12px;font-weight:600;">
                ${escapeHtml(badgeText)}
              </div>
              <h1 style="margin:12px 0 0;font-size:20px;font-weight:600;color:#2D2A26;">
                ${escapeHtml(heading)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;background-color:#FAF7F2;border-top:1px solid #E8E1D7;font-size:12px;color:#5C564E;">
              <div><strong>${NAMA_TOKO}</strong> &mdash; Usaha Rumahan Kerajinan Rajut</div>
              <div style="margin-top:4px;">${ALAMAT_TOKO}</div>
              <div style="margin-top:4px;">Butuh bantuan? Hubungi WhatsApp kami di ${WHATSAPP_TOKO}.</div>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

function buildEmailContent(pesanan, statusBaru) {
  const kodePesanan = escapeHtml(pesanan.kodePesanan);
  const namaPenerima = escapeHtml(pesanan.namaPenerima || "Pelanggan");
  const detailItems = Array.isArray(pesanan.detailPesanan)
    ? pesanan.detailPesanan
    : [];
  const itemRowsHtml = renderItemRowsHtml(detailItems);
  const itemLinesText = renderItemLinesText(detailItems);

  const daftarItemBlockHtml = itemRowsHtml
    ? `
      <div style="margin-top:18px;">
        <div style="font-size:13px;font-weight:600;color:#2D2A26;margin-bottom:6px;">Rincian Pesanan</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          ${itemRowsHtml}
        </table>
      </div>
    `
    : "";

  if (statusBaru === "LUNAS") {
    const subject = `Pembayaran Diterima (${pesanan.kodePesanan}) — ${NAMA_TOKO}`;
    const bodyHtml = `
      <p style="margin:0 0 12px;font-size:14px;">Halo <strong>${namaPenerima}</strong>,</p>
      <p style="margin:0 0 12px;font-size:14px;">
        Terima kasih! Pembayaran untuk pesanan <strong>${kodePesanan}</strong> sebesar
        <strong>${formatRupiah(pesanan.totalBayar)}</strong> sudah kami terima.
      </p>
      <p style="margin:0 0 12px;font-size:14px;">
        Pesananmu masuk antrean pengerjaan dan pengemasan. Kami akan memberi kabar lagi begitu pesanan mulai dikemas.
      </p>
      ${daftarItemBlockHtml}
      ${buildRingkasanPembayaranHtml(pesanan)}
    `;

    const text = [
      `Halo ${pesanan.namaPenerima || "Pelanggan"},`,
      "",
      `Terima kasih! Pembayaran untuk pesanan ${pesanan.kodePesanan} sebesar ${formatRupiah(pesanan.totalBayar)} sudah kami terima (LUNAS).`,
      "Pesananmu akan segera kami proses dan kemas.",
      itemLinesText ? `\nRincian Pesanan:\n${itemLinesText}` : "",
      `\nSubtotal: ${formatRupiah(pesanan.subtotal)}`,
      `Ongkos Kirim: ${formatRupiah(pesanan.ongkosKirim)}`,
      `Total Bayar: ${formatRupiah(pesanan.totalBayar)}`,
      "",
      `Salam hangat,\n${NAMA_TOKO}`,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      subject,
      html: wrapEmailLayout({
        badgeText: "LUNAS",
        badgeBg: "#DCFCE7",
        badgeColor: "#166534",
        heading: "Pembayaran Berhasil Diterima",
        bodyHtml,
      }),
      text,
    };
  }

  if (statusBaru === "DIKEMAS") {
    const subject = `Pesanan ${pesanan.kodePesanan} Sedang Dikemas — ${NAMA_TOKO}`;
    const bodyHtml = `
      <p style="margin:0 0 12px;font-size:14px;">Halo <strong>${namaPenerima}</strong>,</p>
      <p style="margin:0 0 12px;font-size:14px;">
        Kabar baik! Pesananmu dengan kode <strong>${kodePesanan}</strong> saat ini sedang kami kerjakan dan kemas dengan rapi.
      </p>
      <p style="margin:0 0 12px;font-size:14px;">
        Setelah paket diserahkan ke pihak pengiriman, kami akan langsung mengirimkan nama kurir dan nomor resinya ke email ini.
      </p>
      ${daftarItemBlockHtml}
    `;

    const text = [
      `Halo ${pesanan.namaPenerima || "Pelanggan"},`,
      "",
      `Pesananmu dengan kode ${pesanan.kodePesanan} saat ini sedang kami kerjakan dan kemas (DIKEMAS).`,
      "Kami akan segera mengabarkan kurir dan nomor resi begitu paket dikirim.",
      itemLinesText ? `\nRincian Pesanan:\n${itemLinesText}` : "",
      "",
      `Salam hangat,\n${NAMA_TOKO}`,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      subject,
      html: wrapEmailLayout({
        badgeText: "DIKEMAS",
        badgeBg: "#DBEAFE",
        badgeColor: "#1E40AF",
        heading: "Pesanan Sedang Dikemas",
        bodyHtml,
      }),
      text,
    };
  }

  if (statusBaru === "DIKIRIM") {
    const kurir = escapeHtml(pesanan.kurir || "-");
    const nomorResi = escapeHtml(pesanan.nomorResi || "-");
    const subject = `Pesanan ${pesanan.kodePesanan} Telah Dikirim — ${NAMA_TOKO}`;

    const bodyHtml = `
      <p style="margin:0 0 12px;font-size:14px;">Halo <strong>${namaPenerima}</strong>,</p>
      <p style="margin:0 0 12px;font-size:14px;">
        Pesananmu dengan kode <strong>${kodePesanan}</strong> sudah kami kirim! Berikut detail pengirimannya:
      </p>
      <div style="padding:14px 16px;background-color:#FAF7F2;border:1px solid #E8E1D7;border-radius:8px;margin-bottom:14px;">
        <div style="font-size:13px;color:#5C564E;">Kurir Pengiriman</div>
        <div style="font-size:15px;font-weight:600;color:#2D2A26;margin-bottom:8px;">${kurir}</div>
        <div style="font-size:13px;color:#5C564E;">Nomor Resi</div>
        <div style="font-size:15px;font-weight:700;color:#A84E32;">${nomorResi}</div>
      </div>
      <p style="margin:0 0 12px;font-size:14px;">
        Jika paket sudah tiba dengan baik, jangan lupa klik tombol <strong>Pesanan Diterima</strong> di halaman Pesanan pada akunmu.
      </p>
      ${daftarItemBlockHtml}
    `;

    const text = [
      `Halo ${pesanan.namaPenerima || "Pelanggan"},`,
      "",
      `Pesananmu dengan kode ${pesanan.kodePesanan} telah dikirim (DIKIRIM)!`,
      `Kurir: ${pesanan.kurir || "-"}`,
      `Nomor Resi: ${pesanan.nomorResi || "-"}`,
      itemLinesText ? `\nRincian Pesanan:\n${itemLinesText}` : "",
      "",
      "Setelah paket tiba, mohon konfirmasi melalui tombol Pesanan Diterima di halaman Pesanan.",
      "",
      `Salam hangat,\n${NAMA_TOKO}`,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      subject,
      html: wrapEmailLayout({
        badgeText: "DIKIRIM",
        badgeBg: "#E0E7FF",
        badgeColor: "#3730A3",
        heading: "Pesanan Dalam Pengiriman",
        bodyHtml,
      }),
      text,
    };
  }

  return null;
}

/**
 * Mengirim email notifikasi perubahan status pesanan (LUNAS, DIKEMAS, DIKIRIM) via Resend.
 * Non-blocking: kegagalan tidak pernah melempar error.
 */
export async function kirimEmailStatusPesanan(
  pesanan,
  statusBaru = pesanan?.status,
) {
  try {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      console.warn(
        "[email] RESEND_API_KEY belum diatur. Pengiriman email dilewati.",
      );
      return { ok: false, skipped: true };
    }

    const recipientEmail = pesanan?.user?.email?.trim();
    if (!recipientEmail) {
      console.warn(
        "[email] Email penerima tidak tersedia untuk pesanan:",
        pesanan?.kodePesanan || "-",
      );
      return { ok: false, skipped: true };
    }

    const content = buildEmailContent(pesanan, statusBaru);
    if (!content) {
      return { ok: false, skipped: true };
    }

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: resolveEmailFrom(),
        to: [recipientEmail],
        subject: content.subject,
        html: content.html,
        text: content.text,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      console.error(
        `[email] Gagal mengirim email ${statusBaru} untuk ${pesanan.kodePesanan}:`,
        response.status,
        errorBody,
      );
      return { ok: false, status: response.status };
    }

    return { ok: true };
  } catch (error) {
    console.error(
      `[email] Error tak terduga saat mengirim email ${statusBaru}:`,
      error,
    );
    return { ok: false };
  }
}
