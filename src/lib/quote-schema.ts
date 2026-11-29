export type PropertyTypeOption =
  | "Flat"
  | "Self-contained duplex"
  | "Office"
  | "Apartment with more rooms";

export type CleaningTypeOption =
  | "Regular"
  | "Deep clean"
  | "Move-in / move-out"
  | "Post-construction";

export type DirtLevelOption = "Light" | "Normal" | "Heavy";

export interface QuoteFormData {
  // Contact
  fullName: string;
  phone: string;
  email: string;
  preferredContact: "Call" | "WhatsApp" | "Email" | "";
  customerType: "Owner" | "Tenant" | "Landlord" | "Company / Agent" | "";
  companyName: string;

  // Property
  location: string;
  propertyType: PropertyTypeOption | "";
  flatBedrooms: "1" | "2" | "3" | "";
  duplexFloors: "1" | "2" | "3+" | "";
  officeRooms: string;
  apartmentRooms: string;
  waterSource: string[];
  bathroomsCount: string;
  approximateSize: "Small" | "Medium" | "Large" | "";
  furnishedStatus: "Furnished" | "Empty" | "";
  floorSurfaces: string[];

  // Condition
  dirtLevel: DirtLevelOption | "";
  lastCleaned:
    | "Under 1 month"
    | "1–3 months"
    | "Over 3 months"
    | "Never / new build"
    | "";
  problemAreas: string[];
  appliances: string[];

  // Service
  cleaningType: CleaningTypeOption | "";
  extras: string[];
  compoundSize: "None" | "Small" | "Large" | "";
  frequency: "One-off" | "Weekly" | "Bi-weekly" | "Monthly" | "";
  preferredDate: string;
  preferredTime: "Morning" | "Afternoon" | "Flexible" | "";
  urgency: "Flexible" | "Within a week" | "As soon as possible" | "";

  // Access & Final
  waterAvailable: "Yes" | "Sometimes" | "No" | "";
  powerAvailable: "Yes" | "Generator only" | "No" | "";
  gateDetails: string;
  parking: "Available" | "Street only" | "None" | "";
  whoPresent:
    | "Customer present"
    | "Key with security / neighbour"
    | "Key to be collected"
    | "";
  pets: "None" | "Dog" | "Cat" | "Other" | "";
  productSupplier: "We bring them" | "I will provide" | "";
  notes: string;
  hearAboutUs: string;
  consent: boolean;

  // Honeypot
  website: string;
}

export const INITIAL_FORM_DATA: QuoteFormData = {
  fullName: "",
  phone: "",
  email: "",
  preferredContact: "WhatsApp",
  customerType: "",
  companyName: "",

  location: "",
  propertyType: "",
  flatBedrooms: "",
  duplexFloors: "",
  officeRooms: "",
  apartmentRooms: "",
  waterSource: [],
  bathroomsCount: "",
  approximateSize: "",
  furnishedStatus: "",
  floorSurfaces: [],

  dirtLevel: "",
  lastCleaned: "",
  problemAreas: [],
  appliances: [],

  cleaningType: "",
  extras: [],
  compoundSize: "",
  frequency: "One-off",
  preferredDate: "",
  preferredTime: "",
  urgency: "",

  waterAvailable: "",
  powerAvailable: "",
  gateDetails: "",
  parking: "",
  whoPresent: "",
  pets: "",
  productSupplier: "We bring them",
  notes: "",
  hearAboutUs: "",
  consent: false,
  website: "",
};

export type ValidationErrors = Partial<Record<keyof QuoteFormData | "photos", string>>;

/**
 * Strips spaces and symbols, then checks for 10-14 digits (accepts 0801..., +234..., etc.).
 */
export function isValidNigerianPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 14;
}

export function isWholeNumberAtLeast(raw: string, min: number): boolean {
  if (!/^\d+$/.test(raw.trim())) return false;
  return Number.parseInt(raw.trim(), 10) >= min;
}

export function validateQuoteForm(data: QuoteFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.fullName.trim()) {
    errors.fullName = "Please enter your full name.";
  }

  if (!data.phone.trim()) {
    errors.phone = "Please enter your phone or WhatsApp number.";
  } else if (!isValidNigerianPhone(data.phone)) {
    errors.phone =
      "Enter a valid phone number with 10 to 14 digits (for example 0801 234 5678 or +234 801 234 5678).";
  }

  if (!data.location.trim()) {
    errors.location = "Please enter your area, street, and a nearby landmark.";
  }

  if (!data.propertyType) {
    errors.propertyType = "Please choose the type of property.";
  } else if (data.propertyType === "Flat" && !data.flatBedrooms) {
    errors.flatBedrooms = "Please select the number of bedrooms (1, 2, or 3).";
  } else if (
    data.propertyType === "Office" &&
    !isWholeNumberAtLeast(data.officeRooms, 1)
  ) {
    errors.officeRooms = "Please enter a whole number of rooms (1 or more).";
  } else if (
    data.propertyType === "Apartment with more rooms" &&
    !isWholeNumberAtLeast(data.apartmentRooms, 4)
  ) {
    errors.apartmentRooms = "Please enter a whole number of rooms (4 or more).";
  }

  if (data.waterSource.length === 0) {
    errors.waterSource = "Please select at least one water source option.";
  }

  if (!data.dirtLevel) {
    errors.dirtLevel = "Please select the current level of dirt.";
  }

  if (!data.cleaningType) {
    errors.cleaningType = "Please choose the type of cleaning you need.";
  }

  if (!data.consent) {
    errors.consent =
      "Please tick the consent box so we can contact you and prepare your quote.";
  }

  return errors;
}

export function formatQuoteSummaryText(
  data: QuoteFormData,
  photoCount: number
): string {
  const lines: string[] = [
    `New Cleaning Quote Request`,
    `Name: ${data.fullName}`,
    `Phone: ${data.phone}`,
    `Location: ${data.location}`,
    `Property: ${data.propertyType}`,
  ];

  if (data.propertyType === "Flat" && data.flatBedrooms) {
    lines.push(`Bedrooms: ${data.flatBedrooms}`);
  }
  if (data.propertyType === "Self-contained duplex" && data.duplexFloors) {
    lines.push(`Floors: ${data.duplexFloors}`);
  }
  if (data.propertyType === "Office" && data.officeRooms) {
    lines.push(`Office rooms: ${data.officeRooms}`);
    if (data.companyName) lines.push(`Company: ${data.companyName}`);
  }
  if (data.propertyType === "Apartment with more rooms" && data.apartmentRooms) {
    lines.push(`Rooms: ${data.apartmentRooms}`);
  }

  lines.push(`Water source: ${data.waterSource.join(", ")}`);
  lines.push(`Cleaning type: ${data.cleaningType}`);
  lines.push(`Dirt level: ${data.dirtLevel}`);

  if (data.extras.length > 0) {
    lines.push(`Extras: ${data.extras.join(", ")}`);
  }
  if (data.extras.includes("Compound") && data.compoundSize) {
    lines.push(`Compound size: ${data.compoundSize}`);
  }
  if (data.preferredDate) {
    lines.push(`Preferred date: ${data.preferredDate}`);
  }
  if (photoCount > 0) {
    lines.push(`Photos attached: ${photoCount}`);
  }
  if (data.notes.trim()) {
    lines.push(`Notes: ${data.notes.trim()}`);
  }

  return lines.join("\n");
}
