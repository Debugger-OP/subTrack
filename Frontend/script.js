const API = "http://localhost:8081/subscriptions";

// Category emoji map
const CATEGORY_ICONS = {
  Entertainment: "🎬",
  Music:         "🎵",
  Productivity:  "💼",
  Cloud:         "☁️",
  Gaming:        "🎮",
  Health:        "🏃",
  News:          "📰",
  Other:         "📦",
};

// Days until next payment
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0,0,0,0);
  const next = new Date(dateStr);
  next.setHours(0,0,0,0);
  return Math.round((next - today) / (1000 * 60 * 60 * 24));
}

function daysBadge(days) {
  if (days === null) return "";
  if (days < 0) return `<span class="days-badge days-soon">Overdue</span>`;
  if (days === 0) return `<span class="days-badge days-soon">Due today</span>`;
  if (days <= 5) return `<span class="days-badge days-soon">${days}d left</span>`;
  if (days <= 14) return `<span class="days-badge days-close">${days}d left</span>`;
  return `<span class="days-badge days-ok">${days}d left</span>`;
}

// Load subscriptions
async function loadSubscriptions() {
  try {
    const res = await fetch(API);
    const data = await res.json();

    const list = document.getElementById("list");
    const countBadge = document.getElementById("sub-count");
    let total = 0;

    // Remove empty state if there's data
    const empty = document.getElementById("empty-state");

    if (!data.length) {
      list.innerHTML = "";
      if (!document.getElementById("empty-state")) {
        list.innerHTML = `
          <div class="empty-state" id="empty-state">
            <div class="empty-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/></svg>
            </div>
            <p>No subscriptions yet.<br/>Add one to get started.</p>
          </div>
        `;
      }
      document.getElementById("total").textContent = "₹0.00";
      countBadge.textContent = "0 active";
      return;
    }

    list.innerHTML = "";

    data.forEach((sub, i) => {
      const monthly = sub.billingCycle.toLowerCase() === "monthly"
        ? Number(sub.price)
        : Number(sub.price) / 12;
      total += monthly;

      const icon = CATEGORY_ICONS[sub.category] || "📦";
      const days = daysUntil(sub.nextPaymentDate);
      const badge = daysBadge(days);

      const formatted = sub.nextPaymentDate
        ? new Date(sub.nextPaymentDate).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })
        : "—";

      const card = document.createElement("div");
      card.className = "card";
      card.style.animationDelay = `${i * 0.06}s`;
      card.innerHTML = `
        <div class="card-emoji">${icon}</div>
        <div class="card-info">
          <div class="card-name">${sub.name}</div>
          <div class="card-meta">
            <span class="card-price">₹${Number(sub.price).toLocaleString("en-IN")}</span>
            <span class="card-cycle">${sub.billingCycle}</span>
            ${badge}
          </div>
          <div class="card-date">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            ${formatted}
          </div>
        </div>
        <div class="card-right">
          <span class="card-category">${sub.category || "Other"}</span>
          <button class="delete-btn" onclick="deleteSub('${sub.id}')" title="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      `;

      list.appendChild(card);
    });

    document.getElementById("total").textContent = "₹" + total.toFixed(2);
    countBadge.textContent = `${data.length} active`;

  } catch (err) {
    console.error("Failed to load subscriptions:", err);
  }
}

// Add subscription
async function addSubscription() {
  const sub = {
    name:            document.getElementById("name").value.trim(),
    price:           document.getElementById("price").value,
    billingCycle:    document.getElementById("billingCycle").value,
    nextPaymentDate: document.getElementById("nextPaymentDate").value,
    category:        document.getElementById("category").value,
  };

  if (!sub.name || !sub.price || !sub.billingCycle) {
    // Simple shake animation on missing fields
    ["name", "price", "billingCycle"].forEach(id => {
      const el = document.getElementById(id);
      if (!el.value.trim()) {
        el.style.borderColor = "rgba(239,68,68,0.6)";
        el.style.boxShadow = "0 0 0 3px rgba(239,68,68,0.15)";
        setTimeout(() => {
          el.style.borderColor = "";
          el.style.boxShadow = "";
        }, 1800);
      }
    });
    return;
  }

  const btn = document.querySelector(".add-btn");
  btn.disabled = true;
  btn.style.opacity = "0.7";

  try {
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sub),
    });

    // Reset form
    ["name", "price", "nextPaymentDate"].forEach(id => document.getElementById(id).value = "");
    document.getElementById("billingCycle").value = "";
    document.getElementById("category").value = "";

    await loadSubscriptions();
  } catch (err) {
    console.error("Failed to add subscription:", err);
  } finally {
    btn.disabled = false;
    btn.style.opacity = "";
  }
}

// Delete subscription
async function deleteSub(id) {
  try {
    await fetch(API + "/" + id, { method: "DELETE" });
    await loadSubscriptions();
  } catch (err) {
    console.error("Failed to delete subscription:", err);
  }
}

// Initial load
loadSubscriptions();
