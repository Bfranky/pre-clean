import { neon } from "@neondatabase/serverless";
import type { QuoteFormData } from "@/lib/quote-schema";

export interface QuoteSubmissionRow {
  id: number;
  reference_id: string;
  submitted_at: string;
  status: string;
  full_name: string;
  phone: string;
  email: string | null;
  preferred_contact: string | null;
  customer_type: string | null;
  company_name: string | null;
  location: string;
  property_type: string;
  cleaning_type: string;
  dirt_level: string;
  preferred_date: string | null;
  preferred_time: string | null;
  extras: string[];
  notes: string | null;
  photo_count: number;
  payload: QuoteFormData & { photoNames?: string[] };
}

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

let tableReady = false;

export async function ensureQuotesTable() {
  if (tableReady) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS quote_submissions (
      id SERIAL PRIMARY KEY,
      reference_id TEXT UNIQUE NOT NULL,
      submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL DEFAULT 'New',
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      preferred_contact TEXT,
      customer_type TEXT,
      company_name TEXT,
      location TEXT NOT NULL,
      property_type TEXT NOT NULL,
      cleaning_type TEXT NOT NULL,
      dirt_level TEXT NOT NULL,
      preferred_date TEXT,
      preferred_time TEXT,
      extras JSONB NOT NULL DEFAULT '[]'::jsonb,
      notes TEXT,
      photo_count INTEGER NOT NULL DEFAULT 0,
      payload JSONB NOT NULL
    )
  `;
  tableReady = true;
}

export async function insertQuoteSubmission(params: {
  referenceId: string;
  data: QuoteFormData;
  photoNames: string[];
}) {
  await ensureQuotesTable();
  const sql = getSql();
  const { referenceId, data, photoNames } = params;
  const payload = { ...data, photoNames };

  await sql`
    INSERT INTO quote_submissions (
      reference_id,
      status,
      full_name,
      phone,
      email,
      preferred_contact,
      customer_type,
      company_name,
      location,
      property_type,
      cleaning_type,
      dirt_level,
      preferred_date,
      preferred_time,
      extras,
      notes,
      photo_count,
      payload
    ) VALUES (
      ${referenceId},
      'New',
      ${data.fullName.trim()},
      ${data.phone.trim()},
      ${data.email?.trim() || null},
      ${data.preferredContact || null},
      ${data.customerType || null},
      ${data.companyName?.trim() || null},
      ${data.location.trim()},
      ${data.propertyType},
      ${data.cleaningType},
      ${data.dirtLevel},
      ${data.preferredDate || null},
      ${data.preferredTime || null},
      ${JSON.stringify(data.extras ?? [])}::jsonb,
      ${data.notes?.trim() || null},
      ${photoNames.length},
      ${JSON.stringify(payload)}::jsonb
    )
    ON CONFLICT (reference_id) DO NOTHING
  `;
}

export async function listQuoteSubmissions(): Promise<QuoteSubmissionRow[]> {
  await ensureQuotesTable();
  const sql = getSql();
  const rows = await sql`
    SELECT
      id,
      reference_id,
      submitted_at,
      status,
      full_name,
      phone,
      email,
      preferred_contact,
      customer_type,
      company_name,
      location,
      property_type,
      cleaning_type,
      dirt_level,
      preferred_date,
      preferred_time,
      extras,
      notes,
      photo_count,
      payload
    FROM quote_submissions
    ORDER BY submitted_at DESC
    LIMIT 500
  `;
  return rows as QuoteSubmissionRow[];
}

export async function updateQuoteStatus(referenceId: string, status: string) {
  await ensureQuotesTable();
  const sql = getSql();
  await sql`
    UPDATE quote_submissions
    SET status = ${status}
    WHERE reference_id = ${referenceId}
  `;
}
