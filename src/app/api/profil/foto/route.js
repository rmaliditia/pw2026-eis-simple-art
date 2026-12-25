// src/app/api/profil/foto/route.js
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import {
  deleteFromSupabaseStorage,
  extractSupabaseObjectPath,
  uploadToSupabaseStorage,
} from "@/lib/supabase-storage";

const AVATAR_BUCKET = "avatar";
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const INVALID_FILE_MESSAGE =
  "Ukuran foto maksimal 2 MB dengan format JPG, PNG, atau WebP.";

const PROFIL_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  image: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

function matchesImageSignature(bytes, mimeType) {
  if (!bytes || bytes.length < 12) return false;

  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    const isRiff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const isWebp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return isRiff && isWebp;
  }

  return false;
}

export async function POST(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Format unggahan foto tidak valid. Silakan coba lagi." },
        { status: 400 },
      );
    }

    const files = formData.getAll("file");
    if (files.length === 0) {
      return NextResponse.json(
        {
          error: "Pilih foto profil terlebih dahulu sebelum mengunggah.",
          details: { file: "File foto wajib dipilih." },
        },
        { status: 400 },
      );
    }

    if (files.length > 1) {
      return NextResponse.json(
        {
          error: "Unggah satu foto profil dalam satu waktu.",
          details: { file: "Hanya 1 file foto yang diizinkan." },
        },
        { status: 400 },
      );
    }

    const file = files[0];
    if (
      !file ||
      typeof file === "string" ||
      typeof file.arrayBuffer !== "function"
    ) {
      return NextResponse.json(
        {
          error: "Pilih foto profil terlebih dahulu sebelum mengunggah.",
          details: { file: "File foto wajib dipilih." },
        },
        { status: 400 },
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        {
          error: "File foto terlihat kosong. Silakan pilih foto lain.",
          details: { file: "File foto tidak boleh kosong." },
        },
        { status: 400 },
      );
    }

    const extension = ALLOWED_MIME_TO_EXT[file.type];
    if (!extension || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: INVALID_FILE_MESSAGE,
          details: { file: INVALID_FILE_MESSAGE },
        },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!matchesImageSignature(bytes, file.type)) {
      return NextResponse.json(
        {
          error: INVALID_FILE_MESSAGE,
          details: { file: INVALID_FILE_MESSAGE },
        },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, image: true },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "Profil pengguna tidak ditemukan." },
        { status: 404 },
      );
    }

    const objectPath = `${session.user.id}/${Date.now()}-${randomUUID()}.${extension}`;

    const { publicUrl, objectPath: uploadedPath } =
      await uploadToSupabaseStorage({
        bucket: AVATAR_BUCKET,
        objectPath,
        buffer: Buffer.from(bytes),
        contentType: file.type,
      });

    let updatedUser;
    try {
      updatedUser = await prisma.user.update({
        where: { id: session.user.id },
        data: { image: publicUrl },
        select: PROFIL_SELECT,
      });
    } catch (dbErr) {
      // Cegah orphan file bila update database gagal
      try {
        await deleteFromSupabaseStorage({
          bucket: AVATAR_BUCKET,
          objectPath: uploadedPath,
        });
      } catch (cleanupErr) {
        console.warn(
          "[POST /api/profil/foto] Gagal cleanup file baru:",
          cleanupErr,
        );
      }
      throw dbErr;
    }

    // Hapus foto lama di bucket avatar (lewati bila URL eksternal seperti Google OAuth)
    const oldObjectPath = extractSupabaseObjectPath(
      existingUser.image,
      AVATAR_BUCKET,
    );
    if (oldObjectPath && oldObjectPath !== uploadedPath) {
      try {
        await deleteFromSupabaseStorage({
          bucket: AVATAR_BUCKET,
          objectPath: oldObjectPath,
        });
      } catch (deleteOldErr) {
        console.warn(
          "[POST /api/profil/foto] Gagal menghapus foto lama:",
          deleteOldErr,
        );
      }
    }

    return NextResponse.json(
      {
        data: updatedUser,
        message: "Foto profil berhasil diperbarui.",
      },
      { status: 200 },
    );
  } catch (err) {
    console.error("[POST /api/profil/foto]", err);
    return NextResponse.json(
      {
        error:
          "Foto profil belum dapat diunggah saat ini. Silakan coba lagi beberapa saat.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const existingUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: PROFIL_SELECT,
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "Profil pengguna tidak ditemukan." },
        { status: 404 },
      );
    }

    if (!existingUser.image) {
      return NextResponse.json(
        {
          data: existingUser,
          message: "Foto profil sudah dihapus.",
        },
        { status: 200 },
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: { image: null },
      select: PROFIL_SELECT,
    });

    const oldObjectPath = extractSupabaseObjectPath(
      existingUser.image,
      AVATAR_BUCKET,
    );
    if (oldObjectPath) {
      try {
        await deleteFromSupabaseStorage({
          bucket: AVATAR_BUCKET,
          objectPath: oldObjectPath,
        });
      } catch (deleteErr) {
        console.warn(
          "[DELETE /api/profil/foto] Gagal menghapus file di storage:",
          deleteErr,
        );
      }
    }

    return NextResponse.json(
      {
        data: updatedUser,
        message: "Foto profil berhasil dihapus.",
      },
      { status: 200 },
    );
  } catch (err) {
    console.error("[DELETE /api/profil/foto]", err);
    return NextResponse.json(
      {
        error:
          "Foto profil belum dapat dihapus saat ini. Silakan coba lagi beberapa saat.",
      },
      { status: 500 },
    );
  }
}
