"use server";

import { revalidatePath } from "next/cache";
import { authorize } from "@/lib/cms/dal";
import { actionError, actionOk, type ActionResult } from "@/lib/cms/types";
import { cleanText } from "@/lib/cms/validation";
import { updateAdminEnquiry } from "@/lib/enquiries/store";
import { parseEnquiryStatus } from "@/lib/enquiries/validation";

export async function updateEnquiryAction(input: {
  readonly referenceCode: string;
  readonly storageBackend: "table" | "audit_fallback";
  readonly status: string;
  readonly staffNotes: string;
}): Promise<ActionResult<null>> {
  const auth = await authorize("enquiries.manage");
  if (!auth.ok) return actionError(auth.error);

  const ref = cleanText(input.referenceCode, {
    label: "Reference code",
    max: 40,
    required: true,
  });
  if (!ref.ok || !ref.value) return actionError("Invalid enquiry reference.");

  const status = parseEnquiryStatus(input.status);
  if (!status) return actionError("Invalid enquiry status.");

  const notes = cleanText(input.staffNotes, {
    label: "Staff notes",
    max: 2000,
    required: false,
  });
  if (!notes.ok) return actionError(notes.error);

  const backend =
    input.storageBackend === "table" ? "table" : "audit_fallback";

  const result = await updateAdminEnquiry(auth.session, {
    referenceCode: ref.value,
    storageBackend: backend,
    status,
    staffNotes: notes.value,
  });

  if (!result.ok) {
    return actionError(result.error);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  return actionOk(null);
}
