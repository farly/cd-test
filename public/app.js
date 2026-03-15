const state = {
  page: 1,
  limit: 25,
  search: ""
};

const apiBaseUrl = globalThis.APP_CONFIG?.apiBaseUrl ?? "http://localhost:3000";

const elements = {
  filters: document.getElementById("filters"),
  search: document.getElementById("search"),
  limit: document.getElementById("limit"),
  status: document.getElementById("status"),
  customers: document.getElementById("customers"),
  previousPage: document.getElementById("previousPage"),
  nextPage: document.getElementById("nextPage"),
  pageLabel: document.getElementById("pageLabel")
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderRows(customers) {
  elements.customers.innerHTML = "";

  if (customers.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML =
      '<td colspan="6" class="px-4 py-12 text-center text-sm text-slate-400">No customers found.</td>';
    elements.customers.appendChild(row);
    return;
  }

  for (const customer of customers) {
    const row = document.createElement("tr");
    row.className = "hover:bg-white/5";
    row.innerHTML = `
      <td class="table-cell text-slate-400">${escapeHtml(customer.id)}</td>
      <td class="table-cell">
        <div class="font-medium text-white">${escapeHtml(customer.firstName)} ${escapeHtml(customer.lastName)}</div>
        <div class="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">${escapeHtml(customer.gender)}</div>
      </td>
      <td class="table-cell">
        <a class="text-brand-100 hover:text-white" href="mailto:${escapeHtml(customer.email)}">${escapeHtml(customer.email)}</a>
      </td>
      <td class="table-cell text-slate-200">${escapeHtml(customer.company)}</td>
      <td class="table-cell text-slate-300">${escapeHtml(customer.city)}</td>
      <td class="table-cell text-slate-300">${escapeHtml(customer.title)}</td>
    `;
    elements.customers.appendChild(row);
  }
}

function updatePagination(pagination) {
  const totalPages = pagination.totalPages || 1;
  elements.pageLabel.textContent = `Page ${pagination.page} of ${totalPages}`;
  elements.previousPage.disabled = !pagination.hasPreviousPage;
  elements.nextPage.disabled = !pagination.hasNextPage;
}

async function fetchCustomers() {
  elements.status.textContent = "Loading customers...";

  const params = new URLSearchParams({
    page: String(state.page),
    limit: String(state.limit)
  });

  if (state.search) {
    params.set("search", state.search);
  }

  try {
    const response = await fetch(`${apiBaseUrl}/api/customers?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const payload = await response.json();
    renderRows(payload.data);
    updatePagination(payload.pagination);

    elements.status.textContent =
      payload.pagination.totalItems === 0
        ? "No customers matched your filters."
        : `Showing ${payload.data.length} of ${payload.pagination.totalItems} customers.`;
  } catch (error) {
    elements.customers.innerHTML =
      '<tr><td colspan="6" class="px-4 py-12 text-center text-sm text-rose-300">Unable to load customers right now.</td></tr>';
    elements.status.textContent =
      error instanceof Error ? error.message : "Unable to load customers.";
  }
}

elements.filters.addEventListener("submit", (event) => {
  event.preventDefault();
  state.page = 1;
  state.search = elements.search.value.trim();
  state.limit = Number(elements.limit.value);
  void fetchCustomers();
});

elements.previousPage.addEventListener("click", () => {
  state.page = Math.max(1, state.page - 1);
  void fetchCustomers();
});

elements.nextPage.addEventListener("click", () => {
  state.page += 1;
  void fetchCustomers();
});

void fetchCustomers();
