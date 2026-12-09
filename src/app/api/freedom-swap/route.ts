import { NextResponse } from "next/server";

const FREEDOM_BASE = "https://www.freedomdollar.com";

export async function GET() {
  try {
    const [statusRes, ratesRes] = await Promise.allSettled([
      fetch(`${FREEDOM_BASE}/api/freedom-swap/status`, { cache: "no-store" }),
      fetch(`${FREEDOM_BASE}/rates`, { cache: "no-store" }),
    ]);

    const status =
      statusRes.status === "fulfilled" && statusRes.value.ok
        ? await statusRes.value.json().catch(() => null)
        : null;

    const rates =
      ratesRes.status === "fulfilled" && ratesRes.value.ok
        ? await ratesRes.value.json().catch(() => null)
        : null;

    return NextResponse.json({
      live: Boolean(status || rates),
      status,
      rates,
    });
  } catch {
    return NextResponse.json({ live: false, status: null, rates: null });
  }
}
