import type { OfficialCategoryKey } from "@/types";

export const ENQUIRY_CATEGORIES = [
  "steel-lorry-bodies",
  "aluminium-lorry-bodies",
  "bathroom-doors",
  "general",
] as const;

export type EnquiryCategory = OfficialCategoryKey | "general";

export const ENQUIRY_CATEGORY_LABELS: Record<EnquiryCategory, string> = {
  "steel-lorry-bodies": "Steel Lorry Bodies",
  "aluminium-lorry-bodies": "Aluminium Lorry Bodies",
  "bathroom-doors": "Bathroom Doors",
  general: "Multiple / General Enquiry",
};

export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "quoted",
  "closed",
  "spam",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
  spam: "Spam",
};

export type EmailNotificationStatus = "sent" | "failed" | "not_configured";

export interface CustomerEnquiryRecord {
  readonly id: string;
  readonly referenceCode: string;
  readonly category: EnquiryCategory;
  readonly customerName: string;
  readonly phone: string;
  readonly email: string | null;
  readonly location: string | null;
  readonly message: string;
  readonly sourcePath: string;
  readonly status: EnquiryStatus;
  readonly staffNotes: string | null;
  readonly emailNotificationStatus: EmailNotificationStatus;
  readonly emailNotificationError: string | null;
  readonly storageBackend: "table" | "audit_fallback";
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface EnquirySubmissionResponse {
  readonly ok: boolean;
  readonly referenceCode?: string;
  readonly emailNotified?: boolean;
  readonly duplicate?: boolean;
  readonly message?: string;
  readonly error?: string;
  readonly fieldErrors?: Partial<Record<string, string>>;
}
