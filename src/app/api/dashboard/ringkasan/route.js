import { NextResponse } from "next/server";
import { getRingkasanDashboard } from "@/lib/dashboard-ringkasan";
import { requireAdmin } from "@/lib/session";

export async function GET(request) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    const data = await getRingkasanDashboard();

    return NextResponse.json({
      data,
      message: "Ringkasan dashboard berhasil dimuat",
    });
  } catch (error) {
    console.error("GET /api/dashboard/ringkasan:", error);
    return NextResponse.json(
      { error: "Ringkasan dashboard gagal dimuat. Silakan coba lagi." },
      { status: 500 },
    );
  }
}