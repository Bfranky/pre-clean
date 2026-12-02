"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { BUSINESS_CONFIG } from "@/lib/config";
import {
  CleaningTypeOption,
  DirtLevelOption,
  INITIAL_FORM_DATA,
  PropertyTypeOption,
  QuoteFormData,
  ValidationErrors,
  validateQuoteForm,
} from "@/lib/quote-schema";

interface PhotoPreview {
  id: string;
  file: File;
  previewUrl: string;
}

const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const PROPERTY_OPTIONS: PropertyTypeOption[] = [
  "Flat",
  "Self-contained duplex",
  "Office",
  "Apartment with more rooms",
];

const CLEANING_OPTIONS: CleaningTypeOption[] = [
  "Regular",
  "Deep clean",
  "Move-in / move-out",
  "Post-construction",
];

const DIRT_OPTIONS: DirtLevelOption[] = ["Light", "Normal", "Heavy"];

const WATER_SOURCES = ["Borehole", "Well", "Neither / other"];
const FLOOR_SURFACES = ["Tiles", "Wood", "Marble", "Carpet / rugs"];
const PROBLEM_AREAS = [
  "Kitchen grease",
  "Bathroom stains",
  "Mould",
  "Paint / cement stains",
  "Pet hair",
];
const APPLIANCES = [
  "Fridge",
  "Oven",
  "Microwave",
  "Washing machine",
  "AC filters",
];
const EXTRAS = ["Windows", "Balcony", "Compound", "Laundry", "Fridge", "Oven"];

export function BookingForm() {
  const [formData, setFormData] = useState<QuoteFormData>(INITIAL_FORM_DATA);
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [photoError, setPhotoError] = useState<string>("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    message: string;
    referenceId: string;
    whatsappUrl?: string;
    mailtoUrl?: string;
  } | null>(null);

  const hasStartedRef = useRef(false);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [photos]);

  function markStarted() {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      trackEvent("form_start");
    }
  }

  function updateField<K extends keyof QuoteFormData>(
    key: K,
    value: QuoteFormData[K]
  ) {
    markStarted();
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function toggleArrayField(
    key: "waterSource" | "floorSurfaces" | "problemAreas" | "appliances" | "extras",
    value: string
  ) {
    markStarted();
    setFormData((prev) => {
      const current = prev[key];
      const exists = current.includes(value);
      const updated = exists
        ? current.filter((item) => item !== value)
        : [...current, value];

      const next: QuoteFormData = { ...prev, [key]: updated };
      if (key === "extras" && value === "Compound" && exists) {
        next.compoundSize = "";
      }
      return next;
    });

    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    markStarted();
    setPhotoError("");
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const incoming = Array.from(fileList);
    if (photos.length + incoming.length > MAX_PHOTOS) {
      setPhotoError(
        `You can upload up to ${MAX_PHOTOS} photos in total. Remove one before adding more.`
      );
      e.target.value = "";
      return;
    }

    const validPreviews: PhotoPreview[] = [];
    for (const file of incoming) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        setPhotoError(
          `${file.name} is not a supported image. Please upload JPG, PNG, or WebP files only.`
        );
        e.target.value = "";
        return;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        setPhotoError(
          `${file.name} is larger than 5 MB. Please choose a smaller photo.`
        );
        e.target.value = "";
        return;
      }
      validPreviews.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setPhotos((prev) => [...prev, ...validPreviews]);
    e.target.value = "";
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setPhotoError("");
  }

  function scrollToFirstError(validationErrors: ValidationErrors) {
    const order: (keyof QuoteFormData)[] = [
      "fullName",
      "phone",
      "location",
      "propertyType",
      "flatBedrooms",
      "officeRooms",
      "apartmentRooms",
      "waterSource",
      "dirtLevel",
      "cleaningType",
      "consent",
    ];
    const firstKey = order.find((k) => Boolean(validationErrors[k]));
    if (!firstKey) return;

    const el = document.getElementById(`field-${firstKey}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const focusable = el.querySelector<HTMLElement>(
        "input, select, textarea, button"
      );
      focusable?.focus({ preventScroll: true });
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError("");

    const validationErrors = validateQuoteForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      scrollToFirstError(validationErrors);
      return;
    }

    setShowPreview(true);
  }

  async function confirmAndSubmit() {
    setSubmitError("");
    setIsSubmitting(true);
    try {
      const body = new FormData();
      body.append("payload", JSON.stringify(formData));
      photos.forEach((p) => body.append("photos", p.file));

      const response = await fetch("/api/quote", {
        method: "POST",
        body,
      });

      const result = (await response.json()) as {
        ok: boolean;
        message: string;
        referenceId?: string;
        whatsappUrl?: string;
        mailtoUrl?: string;
        errors?: ValidationErrors;
      };

      if (!response.ok || !result.ok) {
        setShowPreview(false);
        if (result.errors) {
          setErrors(result.errors);
          scrollToFirstError(result.errors);
        }
        setSubmitError(
          result.message || "Could not send your request. Please try again."
        );
        return;
      }

      trackEvent("form_submit", {
        propertyType: formData.propertyType,
        cleaningType: formData.cleaningType,
        photoCount: photos.length,
      });

      setShowPreview(false);
      setConfirmation({
        message: result.message,
        referenceId: result.referenceId ?? "",
        whatsappUrl: result.whatsappUrl,
        mailtoUrl: result.mailtoUrl,
      });

      if (result.whatsappUrl) {
        window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setShowPreview(false);
      setSubmitError(
        "Network error while sending your request. Your answers are still here — please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded-control border border-brand/35 bg-base px-3.5 py-2.5 text-brand placeholder:text-brand/50 dark:border-base/40 dark:bg-brand dark:text-base dark:placeholder:text-base/50";

  const pillClass = (selected: boolean) =>
    `flex min-h-[44px] cursor-pointer items-center justify-center rounded-control border px-4 py-2.5 text-center text-sm font-bold transition-colors sm:text-[16px] ${
      selected
        ? "border-brand bg-brand text-base dark:border-base dark:bg-base dark:text-brand"
        : "border-brand/30 bg-base text-brand hover:bg-brand/5 dark:border-base/30 dark:bg-brand dark:text-base dark:hover:bg-base/10"
    }`;

  if (confirmation) {
    return (
      <section
        id="booking-form"
        className="mx-auto max-w-[780px] px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="rounded-card border-2 border-brand p-6 text-center dark:border-base sm:p-10">
          <p className="text-sm font-bold uppercase tracking-wider opacity-75">
            Quote Request Received · {confirmation.referenceId}
          </p>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            {confirmation.message}
          </h2>
          <p className="mt-3 opacity-85">
            Want to send your details or extra photos straight away? Tap below
            to open WhatsApp with your request summary.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {confirmation.whatsappUrl && (
              <a
                href={confirmation.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { source: "confirmation" })}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-control bg-brand px-6 font-bold text-base transition-opacity hover:opacity-90 dark:bg-base dark:text-brand sm:w-auto"
              >
                Send summary on WhatsApp
              </a>
            )}
            {confirmation.mailtoUrl && (
              <a
                href={confirmation.mailtoUrl}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-control border border-brand/35 px-6 font-bold transition-colors hover:bg-brand/5 dark:border-base/35 dark:hover:bg-base/10 sm:w-auto"
              >
                Send via Email
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setFormData(INITIAL_FORM_DATA);
                photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
                setPhotos([]);
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-control border border-brand/35 px-6 font-bold dark:border-base/35 sm:w-auto"
            >
              Submit another request
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="booking-form"
      className="mx-auto max-w-[780px] px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="text-center">
        <span className="inline-block rounded-full border border-accent/60 bg-accent/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
          2-Minute Quote
        </span>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
          Request your free quote
        </h2>
        <p className="mt-2 text-sm opacity-80 sm:text-base">
          Fields marked <span className="font-bold">*</span> are required.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 space-y-6"
        aria-label="Cleaning booking request form"
      >
        {/* Honeypot anti-spam field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Leave this empty</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website}
            onChange={(e) => updateField("website", e.target.value)}
          />
        </div>

        {/* BLOCK 1: CONTACT */}
        <fieldset className="space-y-5 rounded-card border border-brand/25 p-5 dark:border-base/25 sm:p-7">
          <legend className="px-2 text-lg font-bold sm:text-xl">
            1. Contact
          </legend>

          <div id="field-fullName">
            <label htmlFor="fullName" className="mb-1.5 block font-bold">
              Full name <span aria-hidden="true">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="e.g. Chinedu Okafor"
              value={formData.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              className={inputClass}
            />
            {errors.fullName && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.fullName}
              </p>
            )}
          </div>

          <div id="field-phone">
            <label htmlFor="phone" className="mb-1.5 block font-bold">
              Phone number (WhatsApp preferred) <span aria-hidden="true">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="e.g. 0801 234 5678 or +234 801 234 5678"
              value={formData.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className={inputClass}
            />
            {errors.phone && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="mb-1.5 block font-bold">
                Email address (optional)
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <span className="mb-1.5 block font-bold">
                Preferred contact method
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["WhatsApp", "Call", "Email"] as const).map((method) => (
                  <label
                    key={method}
                    className={pillClass(formData.preferredContact === method)}
                  >
                    <input
                      type="radio"
                      name="preferredContact"
                      value={method}
                      checked={formData.preferredContact === method}
                      onChange={() => updateField("preferredContact", method)}
                      className="sr-only"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Customer type (optional)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["Owner", "Tenant", "Landlord", "Company / Agent"] as const).map(
                (type) => (
                  <label
                    key={type}
                    className={pillClass(formData.customerType === type)}
                  >
                    <input
                      type="radio"
                      name="customerType"
                      value={type}
                      checked={formData.customerType === type}
                      onChange={() => updateField("customerType", type)}
                      className="sr-only"
                    />
                    <span>{type}</span>
                  </label>
                )
              )}
            </div>
          </div>

          {formData.propertyType === "Office" && (
            <div>
              <label htmlFor="companyName" className="mb-1.5 block font-bold">
                Company name (optional)
              </label>
              <input
                id="companyName"
                type="text"
                placeholder="Your company or office name"
                value={formData.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
                className={inputClass}
              />
            </div>
          )}
        </fieldset>

        {/* BLOCK 2: PROPERTY */}
        <fieldset className="space-y-5 rounded-card border border-brand/25 p-5 dark:border-base/25 sm:p-7">
          <legend className="px-2 text-lg font-bold sm:text-xl">
            2. Property
          </legend>

          <div id="field-location">
            <label htmlFor="location" className="mb-1.5 block font-bold">
              Location / address <span aria-hidden="true">*</span>
            </label>
            <input
              id="location"
              type="text"
              required
              placeholder="Area, street, and a nearby landmark (e.g. Lekki Phase 1, Admiralty Way)"
              value={formData.location}
              onChange={(e) => updateField("location", e.target.value)}
              className={inputClass}
            />
            {errors.location && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.location}
              </p>
            )}
          </div>

          <div id="field-propertyType">
            <span className="mb-1.5 block font-bold">
              Type of property <span aria-hidden="true">*</span>
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PROPERTY_OPTIONS.map((option) => (
                <label
                  key={option}
                  className={pillClass(formData.propertyType === option)}
                >
                  <input
                    type="radio"
                    name="propertyType"
                    value={option}
                    checked={formData.propertyType === option}
                    onChange={() => updateField("propertyType", option)}
                    className="sr-only"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {errors.propertyType && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.propertyType}
              </p>
            )}
          </div>

          {/* Conditional follow-ups per section 4.2 & 4.3 */}
          {formData.propertyType === "Flat" && (
            <div id="field-flatBedrooms" className="rounded-control border border-brand/20 p-4 dark:border-base/20">
              <span className="mb-2 block font-bold">
                Number of bedrooms <span aria-hidden="true">*</span>
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["1", "2", "3"] as const).map((num) => (
                  <label
                    key={num}
                    className={pillClass(formData.flatBedrooms === num)}
                  >
                    <input
                      type="radio"
                      name="flatBedrooms"
                      value={num}
                      checked={formData.flatBedrooms === num}
                      onChange={() => updateField("flatBedrooms", num)}
                      className="sr-only"
                    />
                    <span>{num}</span>
                  </label>
                ))}
              </div>
              {errors.flatBedrooms && (
                <p role="alert" className="mt-1.5 text-sm font-bold">
                  {errors.flatBedrooms}
                </p>
              )}
            </div>
          )}

          {formData.propertyType === "Self-contained duplex" && (
            <div className="rounded-control border border-brand/20 p-4 dark:border-base/20">
              <label htmlFor="duplexFloors" className="mb-1.5 block font-bold">
                Floors / levels (optional)
              </label>
              <select
                id="duplexFloors"
                value={formData.duplexFloors}
                onChange={(e) =>
                  updateField(
                    "duplexFloors",
                    e.target.value as QuoteFormData["duplexFloors"]
                  )
                }
                className={inputClass}
              >
                <option value="">Select floors</option>
                <option value="1">1 floor</option>
                <option value="2">2 floors</option>
                <option value="3+">3+ floors</option>
              </select>
            </div>
          )}

          {formData.propertyType === "Office" && (
            <div id="field-officeRooms" className="rounded-control border border-brand/20 p-4 dark:border-base/20">
              <label htmlFor="officeRooms" className="mb-1.5 block font-bold">
                How many rooms? <span aria-hidden="true">*</span>
              </label>
              <input
                id="officeRooms"
                type="number"
                min={1}
                step={1}
                placeholder="e.g. 5"
                value={formData.officeRooms}
                onChange={(e) => updateField("officeRooms", e.target.value)}
                className={inputClass}
              />
              {errors.officeRooms && (
                <p role="alert" className="mt-1.5 text-sm font-bold">
                  {errors.officeRooms}
                </p>
              )}
            </div>
          )}

          {formData.propertyType === "Apartment with more rooms" && (
            <div id="field-apartmentRooms" className="rounded-control border border-brand/20 p-4 dark:border-base/20">
              <label htmlFor="apartmentRooms" className="mb-1.5 block font-bold">
                How many rooms? (4 or more) <span aria-hidden="true">*</span>
              </label>
              <input
                id="apartmentRooms"
                type="number"
                min={4}
                step={1}
                placeholder="e.g. 4"
                value={formData.apartmentRooms}
                onChange={(e) => updateField("apartmentRooms", e.target.value)}
                className={inputClass}
              />
              {errors.apartmentRooms && (
                <p role="alert" className="mt-1.5 text-sm font-bold">
                  {errors.apartmentRooms}
                </p>
              )}
            </div>
          )}

          <div id="field-waterSource">
            <span className="mb-1.5 block font-bold">
              Water source <span aria-hidden="true">*</span>
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {WATER_SOURCES.map((source) => (
                <label
                  key={source}
                  className={pillClass(formData.waterSource.includes(source))}
                >
                  <input
                    type="checkbox"
                    checked={formData.waterSource.includes(source)}
                    onChange={() => toggleArrayField("waterSource", source)}
                    className="sr-only"
                  />
                  <span>{source}</span>
                </label>
              ))}
            </div>
            {errors.waterSource && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.waterSource}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bathroomsCount" className="mb-1.5 block font-bold">
                Number of bathrooms / toilets (optional)
              </label>
              <input
                id="bathroomsCount"
                type="number"
                min={0}
                step={1}
                placeholder="e.g. 2"
                value={formData.bathroomsCount}
                onChange={(e) => updateField("bathroomsCount", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="approximateSize" className="mb-1.5 block font-bold">
                Approximate size (optional)
              </label>
              <select
                id="approximateSize"
                value={formData.approximateSize}
                onChange={(e) =>
                  updateField(
                    "approximateSize",
                    e.target.value as QuoteFormData["approximateSize"]
                  )
                }
                className={inputClass}
              >
                <option value="">Select size</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Furnished or empty (optional)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(["Furnished", "Empty"] as const).map((status) => (
                <label
                  key={status}
                  className={pillClass(formData.furnishedStatus === status)}
                >
                  <input
                    type="radio"
                    name="furnishedStatus"
                    value={status}
                    checked={formData.furnishedStatus === status}
                    onChange={() => updateField("furnishedStatus", status)}
                    className="sr-only"
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Floor surfaces (optional)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FLOOR_SURFACES.map((surface) => (
                <label
                  key={surface}
                  className={pillClass(formData.floorSurfaces.includes(surface))}
                >
                  <input
                    type="checkbox"
                    checked={formData.floorSurfaces.includes(surface)}
                    onChange={() => toggleArrayField("floorSurfaces", surface)}
                    className="sr-only"
                  />
                  <span>{surface}</span>
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        {/* BLOCK 3: CONDITION */}
        <fieldset className="space-y-5 rounded-card border border-brand/25 p-5 dark:border-base/25 sm:p-7">
          <legend className="px-2 text-lg font-bold sm:text-xl">
            3. Condition
          </legend>

          <div id="field-dirtLevel">
            <span className="mb-1.5 block font-bold">
              Level of dirt <span aria-hidden="true">*</span>
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DIRT_OPTIONS.map((level) => (
                <label
                  key={level}
                  className={pillClass(formData.dirtLevel === level)}
                >
                  <input
                    type="radio"
                    name="dirtLevel"
                    value={level}
                    checked={formData.dirtLevel === level}
                    onChange={() => updateField("dirtLevel", level)}
                    className="sr-only"
                  />
                  <span>{level}</span>
                </label>
              ))}
            </div>
            {errors.dirtLevel && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.dirtLevel}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="lastCleaned" className="mb-1.5 block font-bold">
              When last professionally cleaned (optional)
            </label>
            <select
              id="lastCleaned"
              value={formData.lastCleaned}
              onChange={(e) =>
                updateField(
                  "lastCleaned",
                  e.target.value as QuoteFormData["lastCleaned"]
                )
              }
              className={inputClass}
            >
              <option value="">Select an option</option>
              <option value="Under 1 month">Under 1 month</option>
              <option value="1–3 months">1–3 months</option>
              <option value="Over 3 months">Over 3 months</option>
              <option value="Never / new build">Never / new build</option>
            </select>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Problem areas (optional)
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PROBLEM_AREAS.map((area) => (
                <label
                  key={area}
                  className={pillClass(formData.problemAreas.includes(area))}
                >
                  <input
                    type="checkbox"
                    checked={formData.problemAreas.includes(area)}
                    onChange={() => toggleArrayField("problemAreas", area)}
                    className="sr-only"
                  />
                  <span>{area}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Appliances to clean (optional)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {APPLIANCES.map((appliance) => (
                <label
                  key={appliance}
                  className={pillClass(formData.appliances.includes(appliance))}
                >
                  <input
                    type="checkbox"
                    checked={formData.appliances.includes(appliance)}
                    onChange={() => toggleArrayField("appliances", appliance)}
                    className="sr-only"
                  />
                  <span>{appliance}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="photos" className="mb-1.5 block font-bold">
              Photos of the place (optional, but helps us quote faster)
            </label>
            <p className="mb-2 text-sm opacity-80">
              Up to 10 photos (JPG, PNG, or WebP, max 5 MB each).
            </p>
            <input
              id="photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handlePhotoChange}
              className="block min-h-[44px] w-full cursor-pointer rounded-control border border-dashed border-brand/40 p-3 text-sm dark:border-base/40"
            />
            {photoError && (
              <p role="alert" className="mt-2 text-sm font-bold">
                {photoError}
              </p>
            )}

            {photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative overflow-hidden rounded-control border border-brand/25 dark:border-base/25"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.previewUrl}
                      alt={photo.file.name}
                      className="h-20 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      aria-label={`Remove ${photo.file.name}`}
                      className="w-full border-t border-brand/20 py-1 text-xs font-bold dark:border-base/20"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </fieldset>

        {/* BLOCK 4: SERVICE */}
        <fieldset className="space-y-5 rounded-card border border-brand/25 p-5 dark:border-base/25 sm:p-7">
          <legend className="px-2 text-lg font-bold sm:text-xl">
            4. Service
          </legend>

          <div id="field-cleaningType">
            <span className="mb-1.5 block font-bold">
              Type of cleaning <span aria-hidden="true">*</span>
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CLEANING_OPTIONS.map((option) => (
                <label
                  key={option}
                  className={pillClass(formData.cleaningType === option)}
                >
                  <input
                    type="radio"
                    name="cleaningType"
                    value={option}
                    checked={formData.cleaningType === option}
                    onChange={() => updateField("cleaningType", option)}
                    className="sr-only"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {errors.cleaningType && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.cleaningType}
              </p>
            )}
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Extras wanted (optional)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {EXTRAS.map((extra) => (
                <label
                  key={extra}
                  className={pillClass(formData.extras.includes(extra))}
                >
                  <input
                    type="checkbox"
                    checked={formData.extras.includes(extra)}
                    onChange={() => toggleArrayField("extras", extra)}
                    className="sr-only"
                  />
                  <span>{extra}</span>
                </label>
              ))}
            </div>
          </div>

          {formData.extras.includes("Compound") && (
            <div className="rounded-control border border-brand/20 p-4 dark:border-base/20">
              <span className="mb-2 block font-bold">
                Compound / outdoor area size (optional)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["None", "Small", "Large"] as const).map((size) => (
                  <label
                    key={size}
                    className={pillClass(formData.compoundSize === size)}
                  >
                    <input
                      type="radio"
                      name="compoundSize"
                      value={size}
                      checked={formData.compoundSize === size}
                      onChange={() => updateField("compoundSize", size)}
                      className="sr-only"
                    />
                    <span>{size}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="mb-1.5 block font-bold">
              One-off or recurring (optional)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["One-off", "Weekly", "Bi-weekly", "Monthly"] as const).map(
                (freq) => (
                  <label
                    key={freq}
                    className={pillClass(formData.frequency === freq)}
                  >
                    <input
                      type="radio"
                      name="frequency"
                      value={freq}
                      checked={formData.frequency === freq}
                      onChange={() => updateField("frequency", freq)}
                      className="sr-only"
                    />
                    <span>{freq}</span>
                  </label>
                )
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="preferredDate" className="mb-1.5 block font-bold">
                Preferred date (optional)
              </label>
              <input
                id="preferredDate"
                type="date"
                value={formData.preferredDate}
                onChange={(e) => updateField("preferredDate", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="preferredTime" className="mb-1.5 block font-bold">
                Preferred time (optional)
              </label>
              <select
                id="preferredTime"
                value={formData.preferredTime}
                onChange={(e) =>
                  updateField(
                    "preferredTime",
                    e.target.value as QuoteFormData["preferredTime"]
                  )
                }
                className={inputClass}
              >
                <option value="">Select time</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">Urgency (optional)</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                ["Flexible", "Within a week", "As soon as possible"] as const
              ).map((urg) => (
                <label key={urg} className={pillClass(formData.urgency === urg)}>
                  <input
                    type="radio"
                    name="urgency"
                    value={urg}
                    checked={formData.urgency === urg}
                    onChange={() => updateField("urgency", urg)}
                    className="sr-only"
                  />
                  <span>{urg}</span>
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        {/* BLOCK 5: ACCESS & FINAL */}
        <fieldset className="space-y-5 rounded-card border border-brand/25 p-5 dark:border-base/25 sm:p-7">
          <legend className="px-2 text-lg font-bold sm:text-xl">
            5. Access &amp; Final Details
          </legend>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block font-bold">
                Water available during cleaning (optional)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["Yes", "Sometimes", "No"] as const).map((val) => (
                  <label
                    key={val}
                    className={pillClass(formData.waterAvailable === val)}
                  >
                    <input
                      type="radio"
                      name="waterAvailable"
                      value={val}
                      checked={formData.waterAvailable === val}
                      onChange={() => updateField("waterAvailable", val)}
                      className="sr-only"
                    />
                    <span>{val}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block font-bold">
                Power supply available (optional)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["Yes", "Generator only", "No"] as const).map((val) => (
                  <label
                    key={val}
                    className={pillClass(formData.powerAvailable === val)}
                  >
                    <input
                      type="radio"
                      name="powerAvailable"
                      value={val}
                      checked={formData.powerAvailable === val}
                      onChange={() => updateField("powerAvailable", val)}
                      className="sr-only"
                    />
                    <span>{val}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="gateDetails" className="mb-1.5 block font-bold">
                Gate / security details (optional)
              </label>
              <input
                id="gateDetails"
                type="text"
                placeholder="Estate rules, entry code, or ID needed"
                value={formData.gateDetails}
                onChange={(e) => updateField("gateDetails", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <span className="mb-1.5 block font-bold">Parking (optional)</span>
              <div className="grid grid-cols-3 gap-2">
                {(["Available", "Street only", "None"] as const).map((val) => (
                  <label
                    key={val}
                    className={pillClass(formData.parking === val)}
                  >
                    <input
                      type="radio"
                      name="parking"
                      value={val}
                      checked={formData.parking === val}
                      onChange={() => updateField("parking", val)}
                      className="sr-only"
                    />
                    <span>{val}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-bold">
              Who will be present (optional)
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  "Customer present",
                  "Key with security / neighbour",
                  "Key to be collected",
                ] as const
              ).map((val) => (
                <label
                  key={val}
                  className={pillClass(formData.whoPresent === val)}
                >
                  <input
                    type="radio"
                    name="whoPresent"
                    value={val}
                    checked={formData.whoPresent === val}
                    onChange={() => updateField("whoPresent", val)}
                    className="sr-only"
                  />
                  <span>{val}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block font-bold">
                Pets in the property (optional)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {(["None", "Dog", "Cat", "Other"] as const).map((val) => (
                  <label key={val} className={pillClass(formData.pets === val)}>
                    <input
                      type="radio"
                      name="pets"
                      value={val}
                      checked={formData.pets === val}
                      onChange={() => updateField("pets", val)}
                      className="sr-only"
                    />
                    <span>{val}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block font-bold">
                Cleaning products (optional)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["We bring them", "I will provide"] as const).map((val) => (
                  <label
                    key={val}
                    className={pillClass(formData.productSupplier === val)}
                  >
                    <input
                      type="radio"
                      name="productSupplier"
                      value={val}
                      checked={formData.productSupplier === val}
                      onChange={() => updateField("productSupplier", val)}
                      className="sr-only"
                    />
                    <span>{val}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="mb-1.5 block font-bold">
              Anything else we should know (optional)
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Allergies, fragile items, or special instructions"
              value={formData.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="hearAboutUs" className="mb-1.5 block font-bold">
              How did you hear about us? (optional)
            </label>
            <select
              id="hearAboutUs"
              value={formData.hearAboutUs}
              onChange={(e) => updateField("hearAboutUs", e.target.value)}
              className={inputClass}
            >
              <option value="">Select an option</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
              <option value="Referral">Referral</option>
              <option value="Google">Google</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div id="field-consent" className="pt-2">
            <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={formData.consent}
                onChange={(e) => updateField("consent", e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0"
              />
              <span className="font-bold">
                I agree to be contacted and for my photos to be used to prepare
                a quote. <span aria-hidden="true">*</span>
              </span>
            </label>
            {errors.consent && (
              <p role="alert" className="mt-1.5 text-sm font-bold">
                {errors.consent}
              </p>
            )}
          </div>
        </fieldset>

        {submitError && (
          <div
            role="alert"
            className="rounded-control border-2 border-brand p-4 font-bold dark:border-base"
          >
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[52px] w-full rounded-control bg-brand px-6 py-3.5 text-lg font-bold text-base shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-base dark:text-brand"
        >
          Review &amp; Submit
        </button>

        <p className="text-center text-xs opacity-75 sm:text-sm">
          You will preview your details before sending.
        </p>
      </form>

      {/* Preview & Confirmation Popup Modal */}
      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-brand/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-t-card border border-brand/20 bg-base p-6 text-brand shadow-2xl dark:border-base/20 dark:bg-brand dark:text-base sm:rounded-card sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-brand/15 pb-4 dark:border-base/15">
              <div>
                <span className="inline-block rounded-full border border-accent/60 bg-accent/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                  Confirm Details
                </span>
                <h3
                  id="preview-modal-title"
                  className="mt-2 text-xl font-bold sm:text-2xl"
                >
                  Review your booking
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                aria-label="Close preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-brand/25 text-lg font-bold hover:bg-brand/5 dark:border-base/25 dark:hover:bg-base/10"
              >
                ×
              </button>
            </div>

            <dl className="mt-4 divide-y divide-brand/10 text-sm dark:divide-base/10">
              <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                <dt className="font-bold opacity-75">Name</dt>
                <dd className="font-bold sm:text-right">{formData.fullName.trim()}</dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                <dt className="font-bold opacity-75">Phone</dt>
                <dd className="font-bold sm:text-right">
                  {formData.phone.trim()}
                  {formData.email.trim() ? ` · ${formData.email.trim()}` : ""}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                <dt className="font-bold opacity-75">Location</dt>
                <dd className="font-bold sm:text-right">{formData.location.trim()}</dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                <dt className="font-bold opacity-75">Service</dt>
                <dd className="font-bold sm:text-right">
                  {formData.cleaningType} · {formData.propertyType} ({formData.dirtLevel} dirt)
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                <dt className="font-bold opacity-75">Schedule</dt>
                <dd className="font-bold sm:text-right">
                  {formData.preferredDate || "Flexible date"} ·{" "}
                  {formData.preferredTime || "Any time"}
                </dd>
              </div>
              {formData.extras.length > 0 && (
                <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                  <dt className="font-bold opacity-75">Extras</dt>
                  <dd className="font-bold sm:text-right">{formData.extras.join(", ")}</dd>
                </div>
              )}
              {photos.length > 0 && (
                <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                  <dt className="font-bold opacity-75">Photos</dt>
                  <dd className="font-bold sm:text-right">{photos.length} attached</dd>
                </div>
              )}
              {formData.notes.trim() && (
                <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
                  <dt className="font-bold opacity-75">Notes</dt>
                  <dd className="font-bold sm:text-right">{formData.notes.trim()}</dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void confirmAndSubmit()}
                className="min-h-[48px] w-full rounded-control bg-brand px-5 py-3 font-bold text-base transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-base dark:text-brand"
              >
                {isSubmitting ? "Sending..." : "Confirm & Send"}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowPreview(false)}
                className="min-h-[48px] w-full rounded-control border border-brand/30 px-5 py-3 font-bold hover:bg-brand/5 dark:border-base/30 dark:hover:bg-base/10"
              >
                Edit details
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
