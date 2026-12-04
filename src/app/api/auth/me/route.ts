import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCurrencyContextForUser } from "@/lib/exchangeRate";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  const currency = await getCurrencyContextForUser(user);
  return NextResponse.json(
    { user, currency },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
