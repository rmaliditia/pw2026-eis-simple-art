import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { uploadToSupabaseStorage } from "@/lib/supabase-storage";

const BUCKET = "produk";
const FOLDER = "produk";
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const FILE_RULE_MESSAGE =
  "Ukuran foto maksimal 2 MB dengan format JPG, PNG, atau WebP.";
const SERVER_ERROR_MESSAGE =
  "Foto belum berhasil diunggah. Silakan coba beberapa saat lagi.";

function errorResponse(message, status, details) {
  const body = details ? { error: message, details } : { error: message };
  return NextResponse.json(body, { status });
}

// Deteksi tipe dari isi file (magic bytes), karena file.type bisa dipalsukan
function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;

  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return "image/jpeg";
  }

  const pngSignature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  if (buffer.subarray(0, 8).equals(pngSignature)) {
    return "image/png";
  }

  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export async function POST(request) {
  try {
    const { error } = await requireAdmin(request);
    if (error) return error;

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return errorResponse(
        "Format unggahan tidak valid. Kirim foto sebagai multipart/form-data.",
        400,
      );
    }

    const files = formData.getAll("file");
    if (files.length === 0) {
      return errorResponse("Foto belum dipilih.", 400, {
        file: "File foto wajib dipilih.",
      });
    }
    if (files.length > 1) {
      return errorResponse("Unggah satu foto dalam satu kali kirim.", 400, {
        file: "Hanya satu file foto yang diizinkan.",
      });
    }

    const file = files[0];
    if (
      !file ||
      typeof file === "string" ||
      typeof file.arrayBuffer !== "function"
    ) {
      return errorResponse("Field file harus berisi foto.", 400, {
        file: "Field file harus berisi foto.",
      });
    }
    if (file.size <= 0) {
      return errorResponse("File foto kosong.", 400, {
        file: "File foto tidak boleh kosong.",
      });
    }
    if (file.size > MAX_SIZE || !ALLOWED_TYPES.includes(file.type)) {
      return errorResponse(FILE_RULE_MESSAGE, 400, {
        file: FILE_RULE_MESSAGE,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const contentType = detectImageType(buffer);
    if (!contentType) {
      return errorResponse(FILE_RULE_MESSAGE, 400, {
        file: FILE_RULE_MESSAGE,
      });
    }

    // Nama asli file sengaja tidak dipakai
    const objectPath = `${FOLDER}/${Date.now()}-${randomUUID()}.${EXTENSIONS[contentType]}`;

    const { publicUrl: gambarUrl, objectPath: gambarPath } =
      await uploadToSupabaseStorage({
        bucket: BUCKET,
        objectPath,
        buffer,
        contentType,
      });

    return NextResponse.json(
      {
        data: { gambarUrl, gambarPath },
        message: "Foto berhasil diunggah",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/upload]", err);
    return errorResponse(SERVER_ERROR_MESSAGE, 500);
  }
}

