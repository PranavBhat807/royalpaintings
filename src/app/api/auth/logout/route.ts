import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    await clearSessionCookie();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Logout error:", err);
    return NextResponse.json(
      { error: "Unable to log out right now." },
      { status: 500 }
    );
  }
}
