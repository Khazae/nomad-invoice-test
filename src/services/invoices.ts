import type { Invoice } from "../types/invoice";

export class InvoicesService {
  private readonly baseUrl = "/data/invoices.json";

  async fetchInvoices(): Promise<Invoice[]> {
    try {
      const response = await fetch(this.baseUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const invoices: Invoice[] = await response.json();
      return invoices;
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? `Failed to load invoices: ${error.message}`
          : "Failed to load invoices: Unknown error"
      );
    }
  }
}

export const invoicesService = new InvoicesService();
