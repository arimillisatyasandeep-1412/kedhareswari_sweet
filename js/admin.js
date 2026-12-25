// ==========================================================================
// KEDHARESWARI SWEET SHOP - ADMIN DASHBOARD LOGIC
// Reads direct orders stored by index.html in localStorage & syncs in real time
// ==========================================================================

const ORDERS_STORAGE_KEY = "kedhareswari_orders_v1";
const ORDERS_CHANNEL_NAME = "kedhareswari_orders_channel";
const ADMIN_SESSION_KEY = "kedhareswari_admin_session_v1";

// Default Admin Login Credentials (SHA-256 hash of password)
// To change password, update passwordHash with the SHA-256 hex digest of your new password.
const ADMIN_AUTH_CONFIG = {
  username: "admin",
  passwordHash: "53a6a5446c523cf1b0e3ae6ec3d3e3256c655edcce07d4afe9340fe4633906ca"
};

const STATUS_OPTIONS = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled"
];

let isAuthenticated = false;
let dashboardInitialized = false;
let orders = [];
let activeStatusFilter = "all";
let searchTerm = "";
let fulfilmentFilter = "all";
let selectedOrderId = null;

// SHA-256 helper (uses Web Crypto API when available, falls back for file://)
async function sha256Hex(message) {
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    const data = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return sha256PureJs(message);
}

// Compact pure-JS SHA-256 fallback (for non-secure file:// contexts)
function sha256PureJs(ascii) {
  const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
  const maxWord = Math.pow(2, 32);
  let result = "";
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = sha256PureJs.h || [];
  const k = sha256PureJs.k || [];
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  sha256PureJs.h = hash.slice(0, 8);
  sha256PureJs.k = k;
  const h = sha256PureJs.h.slice();
  ascii += "\x80";
  while ((ascii.length % 64) - 56) ascii += "\x00";
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    if (j >> 8) return "";
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, (j += 16));
    const oldHash = h.slice();
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = h[0], e = h[4];
      const temp1 = h[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & h[5]) ^ (~e & h[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
      h.unshift((temp1 + temp2) | 0);
      h[4] = (h[4] + temp1) | 0;
      h.pop();
    }
    for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (h[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

const ordersChannel = typeof BroadcastChannel !== "undefined"
  ? new BroadcastChannel(ORDERS_CHANNEL_NAME)
  : null;

function formatMoney(amount) {
  return "₹" + Math.round(amount || 0).toLocaleString("en-IN");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function formatDateTime(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatWeight(weightKg) {
  const w = parseFloat(weightKg) || 0;
  return w >= 1 ? `${w} kg` : `${Math.round(w * 1000)}g`;
}

function statusClass(status) {
  return "status-" + String(status || "Pending").replace(/\s+/g, "-");
}

// ==========================================================================
// STORAGE & LIVE SYNC
// ==========================================================================
function loadOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders() {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  if (ordersChannel) {
    ordersChannel.postMessage({ type: "orders_updated", at: Date.now() });
  }
}

function syncFromStorage(notifyIfNew = false) {
  if (!isAuthenticated) return;
  const prevIds = new Set(orders.map(o => o.id));
  const latest = loadOrders();
  const newOnes = latest.filter(o => !prevIds.has(o.id));
  orders = latest;
  renderAll();

  if (notifyIfNew && newOnes.length > 0) {
    const newest = newOnes[0];
    showToast(`New order received: ${newest.id} from ${newest.customer?.name || "Customer"} (${formatMoney(newest.grandTotal)})`);
  }
}

window.addEventListener("storage", (e) => {
  if (e.key === ORDERS_STORAGE_KEY && isAuthenticated) {
    syncFromStorage(true);
  }
});

if (ordersChannel) {
  ordersChannel.addEventListener("message", () => {
    if (isAuthenticated) {
      syncFromStorage(true);
    }
  });
}

// ==========================================================================
// AUTH GATE & INIT
// ==========================================================================
function showLoginScreen() {
  isAuthenticated = false;
  orders = [];
  selectedOrderId = null;
  document.getElementById("ordersTableBody").innerHTML = "";
  document.getElementById("printSlipContainer").innerHTML = "";
  document.getElementById("orderDetailModal")?.classList.remove("open");
  document.getElementById("adminApp").style.display = "none";
  document.getElementById("adminLoginScreen").style.display = "flex";
}

function showDashboard() {
  isAuthenticated = true;
  document.getElementById("adminLoginScreen").style.display = "none";
  document.getElementById("adminApp").style.display = "block";
  if (!dashboardInitialized) {
    setupListeners();
    dashboardInitialized = true;
  }
  orders = loadOrders();
  renderAll();
}

function setupAuthListeners() {
  const form = document.getElementById("adminLoginForm");
  const usernameInput = document.getElementById("adminUsername");
  const passwordInput = document.getElementById("adminPassword");
  const errorBox = document.getElementById("loginError");
  const loginCard = document.getElementById("loginCard");
  const toggleBtn = document.getElementById("togglePasswordBtn");

  toggleBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    toggleBtn.textContent = isPassword ? "🙈" : "👁️";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const enteredUser = usernameInput.value.trim().toLowerCase();
    const enteredPass = passwordInput.value;
    const enteredHash = await sha256Hex(enteredPass);

    if (enteredUser === ADMIN_AUTH_CONFIG.username.toLowerCase() && enteredHash === ADMIN_AUTH_CONFIG.passwordHash) {
      errorBox.style.display = "none";
      passwordInput.value = "";
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      showDashboard();
      showToast("Welcome back, Admin!");
    } else {
      errorBox.textContent = "Invalid admin username or password. Access denied.";
      errorBox.style.display = "block";
      loginCard.classList.remove("shake");
      void loginCard.offsetWidth;
      loginCard.classList.add("shake");
      passwordInput.value = "";
      passwordInput.focus();
    }
  });

  document.getElementById("adminLogoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    showLoginScreen();
    usernameInput.focus();
    showToast("Signed out of Admin Dashboard.");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupAuthListeners();
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
    showDashboard();
  } else {
    showLoginScreen();
  }
});

function setupListeners() {
  // Refresh button
  document.getElementById("refreshOrdersBtn").addEventListener("click", () => {
    syncFromStorage(true);
    showToast("Orders refreshed.");
  });

  // Search
  const searchInput = document.getElementById("adminSearch");
  const clearBtn = document.getElementById("clearAdminSearch");
  searchInput.addEventListener("input", (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    clearBtn.style.display = searchTerm ? "block" : "none";
    renderTable();
  });
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchTerm = "";
    clearBtn.style.display = "none";
    renderTable();
  });

  // Fulfilment filter
  document.getElementById("fulfilmentFilter").addEventListener("change", (e) => {
    fulfilmentFilter = e.target.value;
    renderTable();
  });

  // Status filter pills
  document.querySelectorAll(".status-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".status-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      activeStatusFilter = pill.dataset.status;
      renderTable();
    });
  });

  // Export CSV
  document.getElementById("exportCsvBtn").addEventListener("click", exportOrdersCsv);

  // Clear all orders
  document.getElementById("clearAllOrdersBtn").addEventListener("click", () => {
    if (orders.length === 0) {
      showToast("No orders to clear.");
      return;
    }
    if (confirm(`Delete all ${orders.length} order(s) from the Admin Dashboard? This cannot be undone.`)) {
      orders = [];
      saveOrders();
      renderAll();
      showToast("All orders cleared.");
    }
  });

  // Add sample demo order
  document.getElementById("addSampleOrderBtn").addEventListener("click", addSampleOrder);

  // Detail modal close & actions
  const modal = document.getElementById("orderDetailModal");
  document.getElementById("closeDetailModalBtn").addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  document.getElementById("detailDeleteBtn").addEventListener("click", () => {
    if (!selectedOrderId) return;
    deleteOrder(selectedOrderId, true);
  });

  document.getElementById("detailPrintBtn").addEventListener("click", () => {
    const order = orders.find(o => o.id === selectedOrderId);
    if (order) printOrderSlip(order);
  });

  document.getElementById("detailWhatsAppBtn").addEventListener("click", () => {
    const order = orders.find(o => o.id === selectedOrderId);
    if (order) openWhatsAppCustomer(order);
  });
}

// ==========================================================================
// RENDERING
// ==========================================================================
function renderAll() {
  renderKpisAndCounts();
  renderTable();
}

function renderKpisAndCounts() {
  const counts = {
    all: orders.length,
    Pending: 0,
    Confirmed: 0,
    Preparing: 0,
    "Out for Delivery": 0,
    Delivered: 0,
    Cancelled: 0
  };
  let activeValue = 0;

  orders.forEach(order => {
    const st = order.status || "Pending";
    if (counts[st] !== undefined) counts[st] += 1;
    if (st !== "Cancelled") activeValue += Number(order.grandTotal) || 0;
  });

  document.getElementById("kpiTotalOrders").textContent = counts.all;
  document.getElementById("kpiPendingOrders").textContent = counts.Pending;
  document.getElementById("kpiActiveOrders").textContent = counts.Confirmed + counts.Preparing + counts["Out for Delivery"];
  document.getElementById("kpiDeliveredOrders").textContent = counts.Delivered;
  document.getElementById("kpiTotalValue").textContent = formatMoney(activeValue);

  document.getElementById("countStatusAll").textContent = counts.all;
  document.getElementById("countStatusPending").textContent = counts.Pending;
  document.getElementById("countStatusConfirmed").textContent = counts.Confirmed;
  document.getElementById("countStatusPreparing").textContent = counts.Preparing;
  document.getElementById("countStatusOut").textContent = counts["Out for Delivery"];
  document.getElementById("countStatusDelivered").textContent = counts.Delivered;
  document.getElementById("countStatusCancelled").textContent = counts.Cancelled;
}

function getFilteredOrders() {
  return orders.filter(order => {
    if (activeStatusFilter !== "all" && (order.status || "Pending") !== activeStatusFilter) {
      return false;
    }
    if (fulfilmentFilter !== "all" && order.fulfilment !== fulfilmentFilter) {
      return false;
    }
    if (searchTerm) {
      const itemNames = (order.items || []).map(i => `${i.name} ${i.nameTe}`).join(" ");
      const haystack = [
        order.id,
        order.customer?.name,
        order.customer?.phone,
        order.deliveryAddress,
        order.occasion,
        itemNames
      ].join(" ").toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });
}

function renderTable() {
  const filtered = getFilteredOrders();
  const tbody = document.getElementById("ordersTableBody");
  const tableWrap = document.getElementById("ordersTableWrap");
  const emptyState = document.getElementById("emptyOrdersState");
  const showingText = document.getElementById("ordersShowingText");

  showingText.textContent = `Showing ${filtered.length} of ${orders.length} order${orders.length !== 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    tableWrap.style.display = "none";
    emptyState.style.display = "block";
    document.getElementById("emptyStateMessage").textContent = orders.length === 0
      ? "When customers place an order on the website, the order details will appear here automatically."
      : "No orders match your current search or filter.";
    tbody.innerHTML = "";
    return;
  }

  tableWrap.style.display = "block";
  emptyState.style.display = "none";

  tbody.innerHTML = filtered.map(order => {
    const isDelivery = order.fulfilment === "delivery";
    const items = order.items || [];
    const topItems = items.slice(0, 2).map(i => `${escapeHtml(i.name)} (${formatWeight(i.weightKg)})`).join(", ");
    const moreText = items.length > 2 ? ` +${items.length - 2} more` : "";
    const status = order.status || "Pending";

    const statusOptionsHtml = STATUS_OPTIONS.map(opt =>
      `<option value="${opt}" ${opt === status ? "selected" : ""}>${opt}</option>`
    ).join("");

    return `
      <tr>
        <td data-label="Order ID" class="order-id-cell">
          <div>
            <b>${escapeHtml(order.id)}</b>
            <small>${escapeHtml(formatDateTime(order.createdAt))}</small>
          </div>
        </td>
        <td data-label="Customer" class="customer-cell">
          <div>
            <b>${escapeHtml(order.customer?.name || "Customer")}</b>
            <a href="tel:${escapeHtml(order.customer?.phone || "")}">📞 ${escapeHtml(order.customer?.phone || "-")}</a>
          </div>
        </td>
        <td data-label="Fulfilment">
          <div>
            <span class="fulfil-badge ${isDelivery ? "fulfil-delivery" : "fulfil-pickup"}">
              ${isDelivery ? `🛵 Delivery (${order.distance || 0} km)` : "🏪 Self Pickup"}
            </span>
            <span class="cell-sub">${escapeHtml(order.eventDate || "-")} • ${escapeHtml(order.timeSlot || "")}</span>
          </div>
        </td>
        <td data-label="Items">
          <div class="items-preview">
            <b>${items.length} item${items.length !== 1 ? "s" : ""}:</b> ${topItems}${moreText}
          </div>
        </td>
        <td data-label="Total" class="total-cell">${formatMoney(order.grandTotal)}</td>
        <td data-label="Status">
          <select class="status-select ${statusClass(status)}" data-status-id="${escapeHtml(order.id)}" aria-label="Change status for ${escapeHtml(order.id)}">
            ${statusOptionsHtml}
          </select>
        </td>
        <td data-label="Actions">
          <div class="row-actions">
            <button type="button" class="icon-btn" data-view-id="${escapeHtml(order.id)}">View</button>
            <button type="button" class="icon-btn" data-print-id="${escapeHtml(order.id)}" title="Print Order Slip">🖨️</button>
            <button type="button" class="icon-btn danger" data-delete-id="${escapeHtml(order.id)}" title="Delete Order">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  // Attach listeners
  tbody.querySelectorAll("[data-status-id]").forEach(sel => {
    sel.addEventListener("change", (e) => {
      updateOrderStatus(sel.dataset.statusId, e.target.value);
    });
  });

  tbody.querySelectorAll("[data-view-id]").forEach(btn => {
    btn.addEventListener("click", () => openOrderDetail(btn.dataset.viewId));
  });

  tbody.querySelectorAll("[data-print-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const order = orders.find(o => o.id === btn.dataset.printId);
      if (order) printOrderSlip(order);
    });
  });

  tbody.querySelectorAll("[data-delete-id]").forEach(btn => {
    btn.addEventListener("click", () => deleteOrder(btn.dataset.deleteId));
  });
}

// ==========================================================================
// ORDER ACTIONS
// ==========================================================================
function updateOrderStatus(orderId, newStatus) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  order.status = newStatus;
  order.updatedAt = new Date().toISOString();
  saveOrders();
  renderAll();
  showToast(`Order ${orderId} updated to "${newStatus}".`);
}

function deleteOrder(orderId, closeModal = false) {
  if (!confirm(`Delete order ${orderId}?`)) return;
  orders = orders.filter(o => o.id !== orderId);
  saveOrders();
  if (closeModal) {
    document.getElementById("orderDetailModal").classList.remove("open");
    selectedOrderId = null;
  }
  renderAll();
  showToast(`Order ${orderId} deleted.`);
}

function openOrderDetail(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  selectedOrderId = orderId;

  const isDelivery = order.fulfilment === "delivery";
  document.getElementById("detailOrderId").textContent = order.id;
  document.getElementById("detailCreatedAt").textContent = `Placed on ${formatDateTime(order.createdAt)}`;
  document.getElementById("detailCallBtn").href = `tel:${order.customer?.phone || ""}`;

  const itemRows = (order.items || []).map(item => `
    <tr>
      <td><b>${escapeHtml(item.name)}</b><br><small style="color:#6b5c5e">${escapeHtml(item.nameTe || "")}</small></td>
      <td>${formatWeight(item.weightKg)}</td>
      <td>${formatMoney(item.pricePerKg)}/kg</td>
      <td><b>${formatMoney(item.lineTotal)}</b></td>
    </tr>
  `).join("");

  const statusOptionsHtml = STATUS_OPTIONS.map(opt =>
    `<option value="${opt}" ${opt === (order.status || "Pending") ? "selected" : ""}>${opt}</option>`
  ).join("");

  document.getElementById("detailModalBody").innerHTML = `
    <div class="detail-section">
      <h4>Order Status</h4>
      <select class="status-select ${statusClass(order.status)}" id="detailStatusSelect">
        ${statusOptionsHtml}
      </select>
    </div>

    <div class="detail-section">
      <h4>Customer & Delivery Details</h4>
      <div class="detail-grid">
        <div class="detail-field"><span>Customer Name</span><b>${escapeHtml(order.customer?.name || "-")}</b></div>
        <div class="detail-field"><span>Mobile Number</span><b>+91 ${escapeHtml(order.customer?.phone || "-")}</b></div>
        <div class="detail-field"><span>Order / Delivery Date</span><b>${escapeHtml(order.eventDate || "-")}</b></div>
        <div class="detail-field"><span>Time Slot</span><b>${escapeHtml(order.timeSlot || "-")}</b></div>
        <div class="detail-field"><span>Occasion</span><b>${escapeHtml(order.occasion || "-")}</b></div>
        <div class="detail-field"><span>Fulfilment Mode</span><b>${isDelivery ? `Door Delivery (${order.distance || 0} km)` : "Self Pickup (Vetlapalem Shop)"}</b></div>
        <div class="detail-field full"><span>Address</span><b>${escapeHtml(order.deliveryAddress || "-")}</b></div>
        ${order.specialInstructions ? `<div class="detail-field full"><span>Customer Notes</span><b>${escapeHtml(order.specialInstructions)}</b></div>` : ""}
      </div>
    </div>

    <div class="detail-section">
      <h4>Ordered Items</h4>
      <table class="detail-items-table">
        <thead>
          <tr><th>Item</th><th>Weight</th><th>Rate</th><th>Total</th></tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
      <div class="detail-totals">
        <div><span>Items Subtotal</span><b>${formatMoney(order.subtotal)}</b></div>
        <div><span>Delivery / Travelling Charge</span><b>${isDelivery ? (order.travelCharge > 0 ? formatMoney(order.travelCharge) : "₹0 (Free)") : "₹0 (Pickup)"}</b></div>
        <div><span>Packaging (${escapeHtml(order.packagingLabel || "Standard Box")})</span><b>${order.packagingCost > 0 ? formatMoney(order.packagingCost) : "₹0 (Free)"}</b></div>
        <div class="grand"><span>Grand Total</span><b>${formatMoney(order.grandTotal)}</b></div>
      </div>
    </div>

    <div class="detail-section">
      <h4>Admin Notes (Internal)</h4>
      <textarea class="detail-notes-textarea" id="detailAdminNotes" placeholder="Add preparation notes, delivery boy name, confirmation call note...">${escapeHtml(order.adminNotes || "")}</textarea>
    </div>
  `;

  const statusSel = document.getElementById("detailStatusSelect");
  statusSel.addEventListener("change", (e) => {
    const newStatus = e.target.value;
    statusSel.className = `status-select ${statusClass(newStatus)}`;
    updateOrderStatus(order.id, newStatus);
  });

  document.getElementById("detailAdminNotes").addEventListener("input", (e) => {
    order.adminNotes = e.target.value;
    saveOrders();
  });

  document.getElementById("orderDetailModal").classList.add("open");
}

function openWhatsAppCustomer(order) {
  const phone = String(order.customer?.phone || "").replace(/\D/g, "");
  if (phone.length < 10) {
    showToast("Customer phone number is missing or invalid.");
    return;
  }
  const waPhone = phone.length === 10 ? `91${phone}` : phone;
  const msg =
`Namaskaram ${order.customer?.name || ""}! 🙏
This is *Kedhareswari Sweet Shop (Vetlapalem)*.

Update for your order *${order.id}*:
• Status: *${order.status || "Pending"}*
• Date: ${order.eventDate || "-"} (${order.timeSlot || ""})
• Mode: ${order.fulfilment === "delivery" ? "Door Delivery" : "Self Pickup"}
• Total Amount: *${formatMoney(order.grandTotal)}*

Thank you for ordering with us! 🍬`;

  window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, "_blank");
}

function printOrderSlip(order) {
  const isDelivery = order.fulfilment === "delivery";
  const itemsHtml = (order.items || []).map(i => `
    <div class="slip-row">
      <span>${escapeHtml(i.name)} (${formatWeight(i.weightKg)})</span>
      <b>${formatMoney(i.lineTotal)}</b>
    </div>
  `).join("");

  document.getElementById("printSlipContainer").innerHTML = `
    <div class="slip-paper">
      <div class="slip-center">
        <div style="font-size:18px;font-weight:bold;">కేదారేశ్వరి స్వీట్ షాప్</div>
        <div style="font-weight:bold;">KEDHARESWARI SWEET SHOP</div>
        <div style="font-size:11px;">Vetlapalem - 533434, Kakinada Dist.<br>Phone: 9154799444 / 7386132183</div>
      </div>
      <div class="slip-divider"></div>
      <div><b>Order ID:</b> ${escapeHtml(order.id)}</div>
      <div><b>Placed:</b> ${escapeHtml(formatDateTime(order.createdAt))}</div>
      <div><b>Status:</b> ${escapeHtml(order.status || "Pending")}</div>
      <div><b>Customer:</b> ${escapeHtml(order.customer?.name || "-")}</div>
      <div><b>Phone:</b> ${escapeHtml(order.customer?.phone || "-")}</div>
      <div><b>Date/Slot:</b> ${escapeHtml(order.eventDate || "-")} | ${escapeHtml(order.timeSlot || "")}</div>
      <div><b>Mode:</b> ${isDelivery ? `Door Delivery (${order.distance || 0} km)` : "Self Pickup"}</div>
      ${isDelivery ? `<div><b>Address:</b> ${escapeHtml(order.deliveryAddress || "-")}</div>` : ""}
      ${order.specialInstructions ? `<div><b>Notes:</b> ${escapeHtml(order.specialInstructions)}</div>` : ""}
      <div class="slip-divider"></div>
      ${itemsHtml}
      <div class="slip-divider"></div>
      <div class="slip-row"><span>Items Subtotal:</span><b>${formatMoney(order.subtotal)}</b></div>
      <div class="slip-row"><span>Delivery Charge:</span><b>${isDelivery ? (order.travelCharge > 0 ? formatMoney(order.travelCharge) : "Free") : "Free"}</b></div>
      <div class="slip-row"><span>Packaging:</span><b>${order.packagingCost > 0 ? formatMoney(order.packagingCost) : "Free"}</b></div>
      <div class="slip-row" style="font-size:15px;margin-top:6px;"><span><b>GRAND TOTAL:</b></span><b>${formatMoney(order.grandTotal)}</b></div>
      <div class="slip-divider"></div>
      <div class="slip-center" style="font-size:11px;">Thank you for choosing Kedhareswari Sweet Shop!</div>
    </div>
  `;
  window.print();
}

function exportOrdersCsv() {
  if (orders.length === 0) {
    showToast("No orders to export.");
    return;
  }
  const headers = [
    "Order ID", "Placed At", "Status", "Customer Name", "Phone",
    "Event Date", "Time Slot", "Occasion", "Fulfilment", "Distance (km)",
    "Address", "Items", "Subtotal", "Delivery Charge", "Packaging", "Grand Total", "Notes"
  ];
  const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const rows = orders.map(o => {
    const itemsStr = (o.items || []).map(i => `${i.name} (${formatWeight(i.weightKg)})`).join("; ");
    return [
      o.id,
      formatDateTime(o.createdAt),
      o.status || "Pending",
      o.customer?.name || "",
      o.customer?.phone || "",
      o.eventDate || "",
      o.timeSlot || "",
      o.occasion || "",
      o.fulfilment || "",
      o.distance || 0,
      o.deliveryAddress || "",
      itemsStr,
      o.subtotal || 0,
      o.travelCharge || 0,
      o.packagingCost || 0,
      o.grandTotal || 0,
      o.specialInstructions || ""
    ].map(csvEscape).join(",");
  });

  const csvContent = [headers.map(csvEscape).join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kedhareswari-orders-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${orders.length} order(s) to CSV.`);
}

function addSampleOrder() {
  const sample = {
    id: `KSS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
    status: "Pending",
    customer: {
      name: "Ramesh Varma (Sample)",
      phone: "9876543210"
    },
    eventDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    timeSlot: "Evening (4 PM - 9 PM)",
    occasion: "Festival Celebration",
    fulfilment: "delivery",
    distance: 8,
    deliveryAddress: "Main Road, Peddapuram - 533437",
    specialInstructions: "Pack sweets in separate 500g boxes.",
    items: [
      { id: 2, name: "Cashew Acchu", nameTe: "జీడిపప్పు అచ్చు", pricePerKg: 850, weightKg: 0.5, lineTotal: 425 },
      { id: 16, name: "Sunnundalu", nameTe: "సున్నుండలు", pricePerKg: 400, weightKg: 1, lineTotal: 400 },
      { id: 23, name: "Special Mixture", nameTe: "మిక్చర్", pricePerKg: 250, weightKg: 0.5, lineTotal: 125 }
    ],
    subtotal: 950,
    travelCharge: 0,
    packagingCost: 50,
    packagingLabel: "Premium Gift Box",
    grandTotal: 1000,
    adminNotes: ""
  };
  orders.unshift(sample);
  saveOrders();
  renderAll();
  showToast(`Sample order ${sample.id} added.`);
}

// ==========================================================================
// TOAST
// ==========================================================================
function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
