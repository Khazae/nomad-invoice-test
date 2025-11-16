<template>
  <div class="invoices-container">
    <div class="invoices-header">
      <h2>Invoices</h2>

      <div class="controls">
        <div class="search-container">
          <input
            v-model="searchQuery"
            placeholder="Search by invoice number..."
            class="search-input"
            type="text"
          />
        </div>

        <button
          @click="loadInvoices"
          :disabled="isLoading"
          class="reload-button"
        >
          {{ isLoading ? "Loading..." : "Reload" }}
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="loading-state">Loading...</div>

    <div v-else-if="error" class="error-state">
      {{ error }}
      <button @click="loadInvoices" class="retry-button">Try Again</button>
    </div>

    <div v-else-if="filteredInvoices.length === 0" class="empty-state">
      {{ searchQuery ? "No invoices" : "No invoices available." }}
    </div>

    <div v-else class="table-container">
      <table class="invoices-table">
        <thead>
          <tr>
            <th
              @click="sortBy('number')"
              :class="{ sorted: sortByField === 'number' }"
              class="sortable-header"
            >
              Number {{ sortIcon("number") }}
            </th>
            <th
              @click="sortBy('customer')"
              :class="{ sorted: sortByField === 'customer' }"
              class="sortable-header"
            >
              Customer {{ sortIcon("customer") }}
            </th>
            <th
              @click="sortBy('amount')"
              :class="{ sorted: sortByField === 'amount' }"
              class="sortable-header"
            >
              Amount {{ sortIcon("amount") }}
            </th>
            <th
              @click="sortBy('status')"
              :class="{ sorted: sortByField === 'status' }"
              class="sortable-header"
            >
              Status {{ sortIcon("status") }}
            </th>
            <th
              @click="sortBy('created_at')"
              :class="{ sorted: sortByField === 'created_at' }"
              class="sortable-header"
            >
              Date {{ sortIcon("created_at") }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="invoice in sortedInvoices"
            :key="invoice.id"
            class="invoice-row"
          >
            <td class="invoice-number">{{ invoice.number }}</td>
            <td class="customer-name">{{ invoice.customer }}</td>
            <td class="amount">{{ formatInvoiceAmount(invoice) }}</td>
            <td>
              <span :class="`status status-${invoice.status}`">
                {{ invoice.status }}
              </span>
            </td>
            <td class="date">{{ formatDate(invoice.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!isLoading && !error" class="summary">
      {{ filteredInvoices.length }} {{ invoices.length }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import type { Invoice } from "../types/invoice";
import { invoicesService } from "../services/invoices";
import { formatInvoiceAmount } from "../utils/amountFormatter";

const invoices = ref<Invoice[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);
const searchQuery = ref("");
const sortByField = ref<keyof Invoice>("created_at");
const sortDirection = ref<"asc" | "desc">("desc");

const filteredInvoices = computed(() => {
  if (!searchQuery.value.trim()) {
    return invoices.value;
  }

  const query = searchQuery.value.toLowerCase();
  return invoices.value.filter(
    (invoice) =>
      invoice.number.toLowerCase().includes(query) ||
      invoice.customer.toLowerCase().includes(query)
  );
});

const sortedInvoices = computed(() => {
  return [...filteredInvoices.value].sort((a, b) => {
    let aValue = a[sortByField.value];
    let bValue = b[sortByField.value];

    if (sortByField.value === "amount") {
      aValue = Number(aValue);
      bValue = Number(bValue);
    }

    if (sortByField.value === "created_at") {
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    }

    if (aValue < bValue) {
      return sortDirection.value === "asc" ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortDirection.value === "asc" ? 1 : -1;
    }
    return 0;
  });
});

const loadInvoices = async (): Promise<void> => {
  isLoading.value = true;
  error.value = null;

  try {
    invoices.value = await invoicesService.fetchInvoices();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Error";
  } finally {
    isLoading.value = false;
  }
};

const sortBy = (field: keyof Invoice): void => {
  if (sortByField.value === field) {
    sortDirection.value = sortDirection.value === "asc" ? "desc" : "asc";
  } else {
    sortByField.value = field;
    sortDirection.value = "asc";
  }
};

const sortIcon = (field: keyof Invoice): string => {
  if (sortByField.value !== field) return "";
  return sortDirection.value === "asc" ? "↑" : "↓";
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString();
};

onMounted(() => {
  loadInvoices();
});
</script>

<style scoped>
.invoices-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.invoices-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.controls {
  display: flex;
  gap: 15px;
  align-items: center;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 250px;
}

.reload-button,
.retry-button {
  padding: 8px 16px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.reload-button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.loading-state,
.error-state,
.empty-state {
  padding: 40px;
  text-align: center;
  border-radius: 4px;
}

.loading-state {
  background-color: #f8f9fa;
  color: #6c757d;
}

.error-state {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.empty-state {
  background-color: #e9ecef;
  color: #495057;
}

.table-container {
  overflow-x: auto;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.invoices-table {
  width: 100%;
  border-collapse: collapse;
}

.invoices-table th,
.invoices-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #dee2e6;
}

.sortable-header {
  cursor: pointer;
  user-select: none;
  background-color: #f8f9fa;
}

.sortable-header:hover {
  background-color: #e9ecef;
}

.sorted {
  background-color: #e3f2fd;
}

.invoice-row:hover {
  background-color: #f8f9fa;
}

.status {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.875em;
  font-weight: 500;
}

.status-paid {
  background-color: #d4edda;
  color: #155724;
}

.status-unpaid {
  background-color: #fff3cd;
  color: #856404;
}

.status-overdue {
  background-color: #f8d7da;
  color: #721c24;
}

.amount {
  font-family: "Courier New", monospace;
  font-weight: 600;
}

.summary {
  margin-top: 15px;
  text-align: center;
  color: #6c757d;
  font-size: 0.875em;
}

@media (max-width: 768px) {
  .invoices-header {
    flex-direction: column;
    align-items: stretch;
  }

  .controls {
    flex-direction: column;
  }

  .search-input {
    min-width: auto;
  }
}
</style>
