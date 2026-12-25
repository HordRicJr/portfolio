import { NextResponse } from "next/server";
import { destroyAdminSession, createAdminSession, verifyAdminPassword } from "@/lib/auth";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";

const isLimited = createRateLimiter(10, 15 * 60 * 1000);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";

  if (isLimited(clientIp(request))) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  try {
    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    await createAdminSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth] login is not configured", err);
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }
}

export async function DELETE() {
  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}
