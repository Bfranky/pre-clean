import { NextRequest, NextResponse } from "next/server";
import { listQuoteSubmissions, updateQuoteStatus } from "@/lib/db";

const VALID_STATUSES = new Set(["New", "Quoted", "Booked", "Completed", "Cancelled"]);

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSWORD || "primeglow2026";
  const provided = request.headers.get("x-admin-password") || "";
  return provided === expected;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized. Check your admin password." },
      { status: 401 }
    );
  }

  try {
    const quotes = await listQuoteSubmissions();
    return NextResponse.json({ ok: true, quotes });
  } catch (err) {
    console.error("[Admin Quotes GET Error]", err);
    const detail = err instanceof Error ? err.message : "Unknown database error";
    return NextResponse.json(
      {
        ok: false,
        message: detail.includes("DATABASE_URL")
          ? "Database not connected: add DATABASE_URL in Vercel Environment Variables and redeploy."
          : `Failed to load submissions from database (${detail}).`,
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      referenceId?: string;
      status?: string;
    };

    if (!body.referenceId || !body.status || !VALID_STATUSES.has(body.status)) {
      return NextResponse.json(
        { ok: false, message: "Invalid referenceId or status." },
        { status: 400 }
      );
    }

    await updateQuoteStatus(body.referenceId, body.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Admin Quotes PATCH Error]", err);
    return NextResponse.json(
      { ok: false, message: "Failed to update status." },
      { status: 500 }
    );
  }
}
