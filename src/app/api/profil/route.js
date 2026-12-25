// src/app/api/profil/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";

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

const ALLOWED_UPDATE_FIELDS = new Set(["name", "phone"]);
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;
const INDONESIA_PHONE_REGEX = /^(?:\+62|62|0)8\d{8,13}$/;

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateProfilPayload(body) {
  if (!isPlainObject(body)) {
    return {
      error: "Format data permintaan tidak valid.",
      details: null,
      updateData: null,
    };
  }

  const keys = Object.keys(body);

  if (keys.length === 0) {
    return {
      error:
        "Minimal satu data (nama atau nomor HP) harus dikirim untuk diperbarui.",
      details: null,
      updateData: null,
    };
  }

  // Anti-overposting (Opsi 2 — Strict Allowlist): tolak key di luar name & phone
  const disallowedKeys = keys.filter((key) => !ALLOWED_UPDATE_FIELDS.has(key));
  if (disallowedKeys.length > 0) {
    const details = {};
    for (const key of disallowedKeys) {
      details[key] = `Data "${key}" tidak dapat diubah melalui profil.`;
    }
    return {
      error: "Permintaan memuat data yang tidak diizinkan untuk diubah.",
      details,
      updateData: null,
    };
  }

  const details = {};
  const updateData = {};

  if (Object.hasOwn(body, "name")) {
    if (typeof body.name !== "string") {
      details.name = "Nama harus berupa teks.";
    } else {
      const trimmedName = body.name.trim();
      if (trimmedName.length === 0) {
        details.name = "Nama tidak boleh kosong.";
      } else if (trimmedName.length < NAME_MIN_LENGTH) {
        details.name = `Nama minimal terdiri dari ${NAME_MIN_LENGTH} karakter.`;
      } else if (trimmedName.length > NAME_MAX_LENGTH) {
        details.name = `Nama maksimal ${NAME_MAX_LENGTH} karakter.`;
      } else {
        updateData.name = trimmedName;
      }
    }
  }

  if (Object.hasOwn(body, "phone")) {
    if (body.phone === null) {
      updateData.phone = null;
    } else if (typeof body.phone !== "string") {
      details.phone = "Nomor HP harus berupa teks atau dikosongkan.";
    } else {
      const trimmedPhone = body.phone.trim();
      if (trimmedPhone.length === 0) {
        updateData.phone = null;
      } else {
        const normalizedPhone = trimmedPhone.replace(/[\s-]+/g, "");
        if (!INDONESIA_PHONE_REGEX.test(normalizedPhone)) {
          details.phone =
            "Format nomor HP tidak valid. Gunakan nomor Indonesia berawalan 08, 628, atau +628.";
        } else {
          updateData.phone = normalizedPhone;
        }
      }
    }
  }

  if (Object.keys(details).length > 0) {
    return {
      error: "Data profil tidak valid.",
      details,
      updateData: null,
    };
  }

  return { error: null, details: null, updateData };
}

export async function GET(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: PROFIL_SELECT,
    });

    if (!user) {
      return NextResponse.json(
        { error: "Profil pengguna tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: user }, { status: 200 });
  } catch (err) {
    console.error("[GET /api/profil]", err);
    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan pada server. Silakan coba lagi beberapa saat.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format data permintaan tidak valid." },
        { status: 400 },
      );
    }

    const {
      error: validationError,
      details,
      updateData,
    } = validateProfilPayload(body);

    if (validationError) {
      const responseBody = details
        ? { error: validationError, details }
        : { error: validationError };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: PROFIL_SELECT,
    });

    return NextResponse.json(
      {
        data: updatedUser,
        message: "Profil berhasil diperbarui.",
      },
      { status: 200 },
    );
  } catch (err) {
    if (err?.code === "P2025") {
      return NextResponse.json(
        { error: "Profil pengguna tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("[PATCH /api/profil]", err);
    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan pada server. Silakan coba lagi beberapa saat.",
      },
      { status: 500 },
    );
  }
}
