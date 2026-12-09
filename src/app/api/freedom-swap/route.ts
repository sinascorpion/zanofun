import { NextRequest, NextResponse } from "next/server";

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const res = await fetch(`${FREEDOM_BASE}/initiate-swap-route`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: data?.message || data?.error || `Freedom Swap API returned HTTP ${res.status}`,
          data,
        },
        { status: res.status }
      );
    }

    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to reach Freedom Swap API",
      },
      { status: 502 }
    );
  }
}
