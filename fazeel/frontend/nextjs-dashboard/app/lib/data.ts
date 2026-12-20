// Next.js Learn Course: Data Fetching layer (async Server Component helpers)
// In production, replace these in-memory arrays with SQL / ORM queries or fetch() calls.
import type { Customer, DashboardSummary, Invoice } from "@/app/lib/definitions";

const customers: Customer[] = [
  {
    id: "cust-1",
    name: "Acme Corp",
    email: "procurement@acmecorp.example",
    organization: "Acme Infrastructure Ltd.",
  },
  {
    id: "cust-2",
    name: "Global Tech",
    email: "bids@globaltech.example",
    organization: "Global Tech Solutions",
  },
  {
    id: "cust-3",
    name: "Civic Works",
    email: "tenders@civicworks.example",
    organization: "Civic Works Department",
  },
  {
    id: "cust-4",
    name: "Nova Health",
    email: "supply@novahealth.example",
    organization: "Nova Healthcare Group",
  },
];

const invoices: Invoice[] = [
  {
    id: "INV-001",
    customerId: "cust-1",
    customerName: "Acme Corp",
    amount: 120000,
    status: "paid",
    date: "2026-11-18",
    description: "Campus network cabling and switch installation.",
  },
  {
    id: "INV-002",
    customerId: "cust-2",
    customerName: "Global Tech",
    amount: 85000,
    status: "pending",
    date: "2026-12-02",
    description: "Cloud hosting and API gateway setup.",
  },
  {
    id: "INV-003",
    customerId: "cust-3",
    customerName: "Civic Works",
    amount: 240000,
    status: "paid",
    date: "2026-12-05",
    description: "Road signage and lighting tender phase 1.",
  },
  {
    id: "INV-004",
    customerId: "cust-4",
    customerName: "Nova Health",
    amount: 165000,
    status: "pending",
    date: "2026-12-12",
    description: "Medical lab equipment calibration service.",
  },
  {
    id: "INV-005",
    customerId: "cust-1",
    customerName: "Acme Corp",
    amount: 64000,
    status: "paid",
    date: "2026-12-15",
    description: "Quarterly security audit and maintenance.",
  },
];

export function formatCurrency(amountInCents: number): string {
  return (amountInCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export async function fetchInvoices(): Promise<Invoice[]> {
  return [...invoices].sort((a, b) => b.date.localeCompare(a.date));
}

export async function fetchInvoiceById(id: string): Promise<Invoice | undefined> {
  return invoices.find((invoice) => invoice.id === id);
}

export async function fetchInvoicesByCustomer(customerId: string): Promise<Invoice[]> {
  return invoices
    .filter((invoice) => invoice.customerId === customerId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function fetchCustomers(): Promise<Customer[]> {
  return [...customers];
}

export async function fetchCustomerById(id: string): Promise<Customer | undefined> {
  return customers.find((customer) => customer.id === id);
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const [invoiceList, customerList] = await Promise.all([
    fetchInvoices(),
    fetchCustomers(),
  ]);

  let totalPaid = 0;
  let totalPending = 0;

  for (const invoice of invoiceList) {
    if (invoice.status === "paid") {
      totalPaid += invoice.amount;
    } else {
      totalPending += invoice.amount;
    }
  }

  return {
    totalInvoices: invoiceList.length,
    totalCustomers: customerList.length,
    totalPaid,
    totalPending,
  };
}
