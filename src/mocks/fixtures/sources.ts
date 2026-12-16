import type { Source } from "@/api/types";

/**
 * SAMPLE knowledge sources. Every SOP number, owner, date, value and excerpt is
 * invented for the demo and labeled "(sample)". None of it is real policy.
 */
export const sources = {
  "SRC-TE-001": {
    id: "SRC-TE-001",
    sopId: "SOP-TE-001 (sample)",
    title: "Travel & Expense Policy: Meals and Incidentals (sample)",
    owner: "T&E Policy Owner (sample)",
    reviewDate: "2026-10-02",
    nextReviewDate: "2027-10-02",
    certificationStatus: "certified",
    service: "travel",
    excerpt:
      "**4.2 Meals during business travel (sample)**\n\nMeals are reimbursed at actual cost up to the daily limit of **$75 (sample value)**, including tax and tip.\n\n- An itemized receipt is required for any single meal of **$25 (sample value)** or more.\n- Alcohol is not reimbursable unless it is pre-approved for a client event.",
  },
  "SRC-TE-002": {
    id: "SRC-TE-002",
    sopId: "SOP-TE-004 (sample)",
    title: "Expense Report Submission Guide (sample)",
    owner: "T&E Policy Owner (sample)",
    reviewDate: "2026-08-18",
    nextReviewDate: "2027-08-18",
    certificationStatus: "certified",
    service: "travel",
    excerpt:
      "**2.1 Submission deadline (sample)**\n\nSubmit expenses within **30 days** of the trip end date. Reports submitted later need manager approval before they are processed.",
  },
  "SRC-INV-001": {
    id: "SRC-INV-001",
    sopId: "SOP-INV-002 (sample)",
    title: "Invoice Payment Status and Terms (sample)",
    owner: "Accounts Payable Process Owner (sample)",
    reviewDate: "2026-01-10",
    nextReviewDate: "2027-01-10",
    certificationStatus: "review_due",
    service: "invoice",
    excerpt:
      "**3.1 Payment timing (sample)**\n\nApproved invoices are paid on the vendor's contracted payment terms, counted from the **invoice receipt date**.\n\n**3.2 Status values (sample)**\n\n- *Received*: logged, not yet routed\n- *In approval*: waiting for the business approver\n- *Scheduled*: approved, payment date assigned\n- *Paid*: payment released",
  },
  "SRC-VEN-001": {
    id: "SRC-VEN-001",
    sopId: "SOP-VEN-001 (sample)",
    title: "Vendor Onboarding Checklist (sample)",
    owner: "Vendor Management Process Owner (sample)",
    reviewDate: "2025-03-14",
    nextReviewDate: "2026-03-14",
    certificationStatus: "expired",
    service: "vendor",
    excerpt:
      "This content passed its review date and has not been re-certified. The excerpt is withheld so that it is not mistaken for current guidance.",
  },
  "SRC-NSPR-001": {
    id: "SRC-NSPR-001",
    sopId: "SOP-NSPR-001 (sample)",
    title: "Non-Standard Payment Request Procedure (sample)",
    owner: "MSC Process Owner (sample)",
    reviewDate: "2026-09-21",
    nextReviewDate: "2027-09-21",
    certificationStatus: "certified",
    service: "nspr",
    excerpt:
      "**1.1 When to use an NSPR (sample)**\n\nUse a Non-Standard Payment Request when a payment cannot follow the standard purchase order process, for example a one-time payment or an urgent settlement.\n\n**1.3 Review (sample)**\n\nEvery NSPR is reviewed by MSC. Approval and payment release are decided by people, not by the assistant.",
  },
  "SRC-NSPR-002": {
    id: "SRC-NSPR-002",
    sopId: "SOP-NSPR-003 (sample)",
    title: "NSPR Supporting Documents (sample)",
    owner: "MSC Process Owner (sample)",
    reviewDate: "2026-09-21",
    nextReviewDate: "2027-09-21",
    certificationStatus: "certified",
    service: "nspr",
    excerpt:
      "**2.1 Required information (sample)**\n\n- Vendor name and contract status\n- Vendor W-9 on file\n- Amount and cost center\n- Business justification for not using a purchase order",
  },
  "SRC-PO-001": {
    id: "SRC-PO-001",
    sopId: "SOP-PO-001 (sample)",
    title: "Purchase Order Creation Procedure (sample)",
    owner: "Procurement Process Owner (sample)",
    reviewDate: "2026-11-05",
    nextReviewDate: "2027-11-05",
    certificationStatus: "certified",
    service: "po",
    excerpt:
      "**1.1 Principle (sample)**\n\nA purchase order is required before goods or services are ordered from an approved vendor.\n\n**2.1 Request details (sample)**\n\n- Approved vendor\n- Description of goods or services\n- Estimated total amount\n- Cost center\n- Required delivery date",
  },
  "SRC-MSC-001": {
    id: "SRC-MSC-001",
    sopId: "SOP-MSC-001 (sample)",
    title: "MSC Service Catalog and Routing Guide (sample)",
    owner: "MSC Process Owner (sample)",
    reviewDate: "2026-07-30",
    nextReviewDate: "2027-07-30",
    certificationStatus: "certified",
    service: "routing",
    excerpt:
      "**Service routing (sample)**\n\n- Payments without a purchase order: NSPR\n- New purchases from approved vendors: PO creation\n- New vendors: Vendor onboarding\n- Trips and expenses: Travel & Expense\n- Invoice and payment status: Accounts Payable",
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;

export function getSourceById(id: string): Source | undefined {
  return (sources as Record<string, Source>)[id];
}
