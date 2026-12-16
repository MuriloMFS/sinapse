import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  try {
    await destroyCurrentSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth/logout]", err);
    return NextResponse.json({ ok: true });
  }
}
