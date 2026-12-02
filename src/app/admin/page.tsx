"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { BUSINESS_CONFIG } from "@/lib/config";
import type { QuoteSubmissionRow } from "@/lib/db";

const STATUS_OPTIONS = ["New", "Quoted", "Booked", "Completed", "Cancelled"] as const;

function toWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminDashboardPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [savedPassword, setSavedPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [quotes, setQuotes] = useState<QuoteSubmissionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadQuotes = useCallback(async (pass: string) => {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/quotes", {
        headers: { "x-admin-password": pass },
      });
      const json = (await res.json()) as {
        ok: boolean;
        quotes?: QuoteSubmissionRow[];
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setAuthError(json.message || "Invalid password or failed to load.");
        setSavedPassword("");
        sessionStorage.removeItem("pg_admin_pass");
        return;
      }
      setQuotes(json.quotes ?? []);
      setSavedPassword(pass);
      sessionStorage.setItem("pg_admin_pass", pass);
    } catch {
      setAuthError("Network error while connecting to the database.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = sessionStorage.getItem("pg_admin_pass");
    if (stored) {
      setPassword(stored);
      void loadQuotes(stored);
    }
  }, [loadQuotes]);

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!password.trim()) {
      setAuthError("Please enter the admin password.");
      return;
    }
    void loadQuotes(password.trim());
  }

  async function handleStatusChange(referenceId: string, nextStatus: string) {
    setUpdatingId(referenceId);
    try {
      const res = await fetch("/api/admin/quotes", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": savedPassword,
        },
        body: JSON.stringify({ referenceId, status: nextStatus }),
      });
      if (res.ok) {
        setQuotes((prev) =>
          prev.map((q) =>
            q.reference_id === referenceId ? { ...q, status: nextStatus } : q
          )
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredQuotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotes.filter((q) => {
      if (statusFilter !== "All" && q.status !== statusFilter) return false;
      if (!term) return true;
      return (
        q.reference_id.toLowerCase().includes(term) ||
        q.full_name.toLowerCase().includes(term) ||
        q.phone.toLowerCase().includes(term) ||
        (q.email || "").toLowerCase().includes(term) ||
        q.location.toLowerCase().includes(term) ||
        q.cleaning_type.toLowerCase().includes(term)
      );
    });
  }, [quotes, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: quotes.length,
      newCount: quotes.filter((q) => q.status === "New").length,
      activeCount: quotes.filter(
        (q) => q.status === "Quoted" || q.status === "Booked"
      ).length,
      completedCount: quotes.filter((q) => q.status === "Completed").length,
    };
  }, [quotes]);

  function handleExportCsv() {
    const headers = [
      "Reference ID",
      "Submitted At",
      "Status",
      "Full Name",
      "Phone",
      "Email",
      "Preferred Contact",
      "Customer Type",
      "Location",
      "Property Type",
      "Cleaning Type",
      "Dirt Level",
      "Preferred Date",
      "Preferred Time",
      "Extras",
      "Notes",
    ];
    const rows = filteredQuotes.map((q) => [
      q.reference_id,
      new Date(q.submitted_at).toLocaleString(),
      q.status,
      q.full_name,
      q.phone,
      q.email || "",
      q.preferred_contact || "",
      q.customer_type || "",
      q.location,
      q.property_type,
      q.cleaning_type,
      q.dirt_level,
      q.preferred_date || "",
      q.preferred_time || "",
      Array.isArray(q.extras) ? q.extras.join("; ") : "",
      q.notes || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `primeglow-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-base text-brand dark:bg-brand dark:text-base">
      <Header />

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12">
        {!savedPassword ? (
          <div className="mx-auto max-w-[440px] rounded-card border border-brand/25 p-6 dark:border-base/25 sm:p-8">
            <span className="inline-block rounded-full border border-accent/60 bg-accent/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              {BUSINESS_CONFIG.name}
            </span>
            <h1 className="mt-3 text-2xl font-bold">Admin Lead Sheet</h1>
            <p className="mt-1 text-sm opacity-80">
              Enter your admin password to view and manage customer quote requests.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-pass" className="mb-1.5 block text-sm font-bold">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-pass"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="min-h-[44px] w-full rounded-control border border-brand/35 bg-base py-2.5 pl-3.5 pr-11 text-brand dark:border-base/40 dark:bg-brand dark:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control opacity-75 transition-opacity hover:opacity-100"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <p role="alert" className="text-sm font-bold">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-[44px] w-full rounded-control bg-brand px-5 py-2.5 font-bold text-base transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-base dark:text-brand"
              >
                {loading ? "Checking..." : "Open Lead Sheet"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Customer Quote Sheet
                </h1>
                <p className="text-sm opacity-80">
                  Live PostgreSQL submissions for {BUSINESS_CONFIG.name}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadQuotes(savedPassword)}
                  disabled={loading}
                  className="min-h-[44px] rounded-control border border-brand/30 px-4 text-sm font-bold hover:bg-brand/5 dark:border-base/30 dark:hover:bg-base/10"
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="min-h-[44px] rounded-control bg-accent px-4 text-sm font-bold text-brand transition-opacity hover:opacity-90"
                >
                  Export CSV Sheet
                </button>
                <Link
                  href="/"
                  className="inline-flex min-h-[44px] items-center rounded-control border border-brand/30 px-4 text-sm font-bold hover:bg-brand/5 dark:border-base/30 dark:hover:bg-base/10"
                >
                  View Site
                </Link>
              </div>
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-card border border-brand/20 p-4 dark:border-base/20">
                <p className="text-xs font-bold uppercase opacity-75">Total Leads</p>
                <p className="mt-1 text-2xl font-bold">{stats.total}</p>
              </div>
              <div className="rounded-card border border-accent/50 bg-accent/10 p-4">
                <p className="text-xs font-bold uppercase opacity-75">New</p>
                <p className="mt-1 text-2xl font-bold">{stats.newCount}</p>
              </div>
              <div className="rounded-card border border-brand/20 p-4 dark:border-base/20">
                <p className="text-xs font-bold uppercase opacity-75">Quoted / Booked</p>
                <p className="mt-1 text-2xl font-bold">{stats.activeCount}</p>
              </div>
              <div className="rounded-card border border-brand/20 p-4 dark:border-base/20">
                <p className="text-xs font-bold uppercase opacity-75">Completed</p>
                <p className="mt-1 text-2xl font-bold">{stats.completedCount}</p>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, phone, area, or ref..."
                className="min-h-[44px] w-full rounded-control border border-brand/30 bg-base px-3.5 text-sm text-brand dark:border-base/30 dark:bg-brand dark:text-base sm:max-w-[340px]"
              />
              <div className="flex flex-wrap gap-2">
                {(["All", ...STATUS_OPTIONS] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`min-h-[38px] rounded-control border px-3 text-xs font-bold transition-colors ${
                      statusFilter === status
                        ? "border-brand bg-brand text-base dark:border-base dark:bg-base dark:text-brand"
                        : "border-brand/25 hover:bg-brand/5 dark:border-base/25 dark:hover:bg-base/10"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Spreadsheet Table */}
            <div className="overflow-x-auto rounded-card border border-brand/25 dark:border-base/25">
              <table className="w-full min-w-[980px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand/20 bg-brand text-base dark:border-base/20 dark:bg-base dark:text-brand">
                    <th className="px-3.5 py-3 font-bold">Ref</th>
                    <th className="px-3.5 py-3 font-bold">Date</th>
                    <th className="px-3.5 py-3 font-bold">Customer</th>
                    <th className="px-3.5 py-3 font-bold">Contact</th>
                    <th className="px-3.5 py-3 font-bold">Location</th>
                    <th className="px-3.5 py-3 font-bold">Service Details</th>
                    <th className="px-3.5 py-3 font-bold">Schedule</th>
                    <th className="px-3.5 py-3 font-bold">Extras / Notes</th>
                    <th className="px-3.5 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand/15 dark:divide-base/15">
                  {filteredQuotes.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center opacity-75">
                        {quotes.length === 0
                          ? "No quote requests have been submitted yet."
                          : "No submissions match your search or filter."}
                      </td>
                    </tr>
                  ) : (
                    filteredQuotes.map((q) => (
                      <tr
                        key={q.reference_id}
                        className="align-top transition-colors hover:bg-brand/[0.03] dark:hover:bg-base/[0.05]"
                      >
                        <td className="whitespace-nowrap px-3.5 py-3 font-bold">
                          {q.reference_id}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-xs opacity-80">
                          {new Date(q.submitted_at).toLocaleString()}
                        </td>
                        <td className="px-3.5 py-3">
                          <p className="font-bold">{q.full_name}</p>
                          {q.customer_type && (
                            <p className="text-xs opacity-75">{q.customer_type}</p>
                          )}
                        </td>
                        <td className="px-3.5 py-3">
                          <a
                            href={`https://wa.me/${toWhatsAppPhone(q.phone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block font-bold underline underline-offset-2 hover:opacity-80"
                          >
                            {q.phone}
                          </a>
                          {q.email && (
                            <a
                              href={`mailto:${q.email}`}
                              className="block text-xs opacity-80 underline"
                            >
                              {q.email}
                            </a>
                          )}
                          {q.preferred_contact && (
                            <span className="mt-0.5 inline-block text-[11px] opacity-70">
                              Prefers: {q.preferred_contact}
                            </span>
                          )}
                        </td>
                        <td className="max-w-[200px] px-3.5 py-3">{q.location}</td>
                        <td className="px-3.5 py-3">
                          <p className="font-bold">{q.cleaning_type}</p>
                          <p className="text-xs opacity-80">
                            {q.property_type} · {q.dirt_level} dirt
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-xs">
                          <p>{q.preferred_date || "Flexible date"}</p>
                          <p className="opacity-75">
                            {q.preferred_time || "Any time"}
                          </p>
                        </td>
                        <td className="max-w-[220px] px-3.5 py-3 text-xs">
                          {Array.isArray(q.extras) && q.extras.length > 0 && (
                            <p className="font-bold">{q.extras.join(", ")}</p>
                          )}
                          {q.notes && <p className="mt-0.5 opacity-80">{q.notes}</p>}
                          {q.photo_count > 0 && (
                            <p className="mt-0.5 opacity-70">
                              {q.photo_count} photo(s) attached
                            </p>
                          )}
                        </td>
                        <td className="px-3.5 py-3">
                          <select
                            aria-label={`Status for ${q.full_name}`}
                            value={q.status}
                            disabled={updatingId === q.reference_id}
                            onChange={(e) =>
                              void handleStatusChange(q.reference_id, e.target.value)
                            }
                            className="min-h-[36px] rounded-control border border-brand/30 bg-base px-2 text-xs font-bold text-brand dark:border-base/30 dark:bg-brand dark:text-base"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
