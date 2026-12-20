export type InvoiceStatus = "paid" | "pending";

export interface Customer {
  id: string;
  name: string;
  email: string;
  organization: string;
}

export interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  amount: number; // stored in cents, matching the Next.js Learn course
  status: InvoiceStatus;
  date: string;
  description: string;
}

export interface DashboardSummary {
  totalInvoices: number;
  totalCustomers: number;
  totalPaid: number;
  totalPending: number;
}

// Matches TenderNoticeResponse in fazeel/backend/tender_notices_api.py
export interface TenderNotice {
  id: number;
  reference_no: string;
  title: string;
  organization: string;
  description: string | null;
  category: string | null;
  estimated_budget: number | null;
  published_date: string | null;
  submission_deadline: string;
  status: string;
  created_at: string;
}

export interface TenderSearchFilters {
  q?: string;
  category?: string;
  organization?: string;
  status_filter?: string;
  limit?: number;
}
