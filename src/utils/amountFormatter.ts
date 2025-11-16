import type { Invoice } from "../types/invoice";

export function formatAmount(amount: number, currency: string): string {
  return `${(amount / 100).toFixed(2)} ${currency}`;
}

export function formatInvoiceAmount(invoice: Invoice): string {
  return formatAmount(invoice.amount, invoice.currency);
}
