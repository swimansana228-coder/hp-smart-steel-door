import type { ProjectFilterKey, ServiceCategoryKey } from "@/types";

export const SELECT_PROJECT_CATEGORY_EVENT = "hp:select-project-category";
export const SELECT_ENQUIRY_SERVICE_EVENT = "hp:select-enquiry-service";

/**
 * Dispatches a lightweight browser event to synchronize category selection
 * when navigating from a Service showcase to the Projects gallery.
 */
export function dispatchProjectCategorySelect(category: ProjectFilterKey): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ProjectFilterKey>(SELECT_PROJECT_CATEGORY_EVENT, {
      detail: category,
    })
  );
}

/**
 * Dispatches a lightweight browser event to pre-select a manufacturing division
 * in the Contact enquiry form when clicking an enquiry CTA.
 */
export function dispatchEnquiryServiceSelect(service: ServiceCategoryKey): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ServiceCategoryKey>(SELECT_ENQUIRY_SERVICE_EVENT, {
      detail: service,
    })
  );
}
