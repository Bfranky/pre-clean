import { promises as fs } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import {
  formatQuoteSummaryText,
  QuoteFormData,
  validateQuoteForm,
} from "@/lib/quote-schema";
import { buildWhatsAppUrl, BUSINESS_CONFIG } from "@/lib/config";
import { insertQuoteSubmission } from "@/lib/db";

// Simple in-memory rate limiter (5 requests per minute per IP)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count += 1;
  return false;
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES = 10;

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many requests. Please wait a minute and try again.",
      },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid form submission." },
      { status: 400 }
    );
  }

  const rawPayload = formData.get("payload");
  if (typeof rawPayload !== "string") {
    return NextResponse.json(
      { ok: false, message: "Missing booking details." },
      { status: 400 }
    );
  }

  let data: QuoteFormData;
  try {
    data = JSON.parse(rawPayload) as QuoteFormData;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not read booking details." },
      { status: 400 }
    );
  }

  // Honeypot check: silently accept to avoid tipping off bots
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      referenceId: `BF-${Date.now().toString().slice(-6)}`,
      message: `Thanks, ${data.fullName || "friend"}. We will contact you within ${BUSINESS_CONFIG.responseTimeframe} with your quote.`,
    });
  }

  const errors = validateQuoteForm(data);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted fields and try again.",
        errors,
      },
      { status: 400 }
    );
  }

  // Validate uploaded photos
  const photos = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (photos.length > MAX_FILES) {
    return NextResponse.json(
      {
        ok: false,
        message: `You can upload up to ${MAX_FILES} photos at a time.`,
      },
      { status: 400 }
    );
  }

  for (const photo of photos) {
    if (!ALLOWED_IMAGE_TYPES.has(photo.type)) {
      return NextResponse.json(
        {
          ok: false,
          message: `Unsupported file type (${photo.name}). Only JPG, PNG, and WebP images are allowed.`,
        },
        { status: 400 }
      );
    }
    if (photo.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          message: `${photo.name} is over 5 MB. Please choose a smaller image.`,
        },
        { status: 400 }
      );
    }
  }

  const referenceId = `PG-${Date.now().toString(36).toUpperCase()}`;
  const summaryText = formatQuoteSummaryText(data, photos.length);
  const whatsappUrl = buildWhatsAppUrl(
    `Hello ${BUSINESS_CONFIG.name}, my reference is ${referenceId}.\n\n${summaryText}`
  );
  const mailtoSubject = encodeURIComponent(
    `New Cleaning Quote Request (${referenceId}) - ${data.fullName.trim()}`
  );
  const mailtoBody = encodeURIComponent(
    `Reference: ${referenceId}\n\n${summaryText}`
  );
  const mailtoUrl = `mailto:${BUSINESS_CONFIG.email}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const record = {
    referenceId,
    submittedAt: new Date().toISOString(),
    notifyWhatsApp: BUSINESS_CONFIG.whatsappNumber,
    notifyEmail: BUSINESS_CONFIG.email,
    photoCount: photos.length,
    photoNames: photos.map((p) => p.name),
    ...data,
  };

  // Persist to Neon PostgreSQL when DATABASE_URL is configured
  if (process.env.DATABASE_URL) {
    try {
      await insertQuoteSubmission({
        referenceId,
        data,
        photoNames: photos.map((p) => p.name),
      });
    } catch (dbErr) {
      console.error("[Quote DB Insert Error]", dbErr);
    }
  }

  // Also persist quote request to data/quotes.json (falling back to /tmp on read-only serverless hosts)
  const candidatePaths = [
    path.join(process.cwd(), "data", "quotes.json"),
    path.join("/tmp", "quotes.json"),
  ];
  for (const filePath of candidatePaths) {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      let existing: unknown[] = [];
      try {
        const raw = await fs.readFile(filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        // File does not exist yet
      }
      existing.push(record);
      await fs.writeFile(filePath, JSON.stringify(existing, null, 2), "utf8");
      break;
    } catch {
      // Try next writable location
    }
  }

  console.info(`[Quote Request ${referenceId}]`, {
    fullName: data.fullName,
    phone: data.phone,
    location: data.location,
    propertyType: data.propertyType,
    cleaningType: data.cleaningType,
    dirtLevel: data.dirtLevel,
    photoCount: photos.length,
    notifyWhatsApp: BUSINESS_CONFIG.whatsappNumber,
    notifyEmail: BUSINESS_CONFIG.email,
  });

  return NextResponse.json({
    ok: true,
    referenceId,
    message: `Thanks, ${data.fullName.trim()}. We will contact you within ${BUSINESS_CONFIG.responseTimeframe} with your quote.`,
    whatsappUrl,
    mailtoUrl,
  });
}
