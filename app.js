(() => {
  "use strict";

  const STORAGE_KEY = "energy_saving_checklist_v1";

  const CURRENCIES = {
    INR: { symbol: "₹", defaultRate: 7.5, defaultCo2: 0.71, decimals: 0 },
    USD: { symbol: "$", defaultRate: 0.16, defaultCo2: 0.38, decimals: 2 },
    EUR: { symbol: "€", defaultRate: 0.28, defaultCo2: 0.25, decimals: 2 },
    GBP: { symbol: "£", defaultRate: 0.26, defaultCo2: 0.2, decimals: 2 },
  };

  const CATEGORY_META = {
    lights: {
      label: "Lights",
      shortLabel: "Lights",
      desc: "Turn off lights when leaving empty rooms",
      color: "#c48d16",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>`,
    },
    fans: {
      label: "Fans",
      shortLabel: "Fans",
      desc: "Switch off fans in unoccupied rooms (highest wattage win)",
      color: "#2d6f89",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"/><circle cx="12" cy="12" r="1"/></svg>`,
    },
    standby: {
      label: "Chargers & Standby",
      shortLabel: "Standby",
      desc: "Unplug idle chargers and cut phantom standby draw at the wall",
      color: "#c96a28",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>`,
    },
    custom: {
      label: "Custom Appliances",
      shortLabel: "Custom",
      desc: "Additional devices you added to track",
      color: "#5d5c8f",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
    },
  };

  const CATEGORY_ORDER = ["lights", "fans", "standby", "custom"];

  function getDefaultItems() {
    return [
      // Lights
      {
        id: "led-bulb",
        name: "LED Bulb",
        category: "lights",
        watts: 9,
        qty: 4,
        hours: 3,
        checked: true,
        tip: "Standard 9W warm/cool bulb in bedrooms & hallway",
        isDefault: true,
      },
      {
        id: "led-tube",
        name: "LED Tube Light",
        category: "lights",
        watts: 20,
        qty: 2,
        hours: 2.5,
        checked: true,
        tip: "Living room or kitchen batten light",
        isDefault: true,
      },
      {
        id: "cfl-halogen",
        name: "CFL / Older Halogen Bulb",
        category: "lights",
        watts: 25,
        qty: 1,
        hours: 2,
        checked: false,
        tip: "Older bulbs use 2–3× more power than LEDs",
        isDefault: true,
      },
      {
        id: "night-lamp",
        name: "Decorative / Night Lamp",
        category: "lights",
        watts: 5,
        qty: 2,
        hours: 6,
        checked: true,
        tip: "Switch off at dawn or use a simple plug timer",
        isDefault: true,
      },
      // Fans
      {
        id: "ceiling-fan",
        name: "Standard Ceiling Fan",
        category: "fans",
        watts: 75,
        qty: 2,
        hours: 3.5,
        checked: true,
        tip: "Biggest quick win — fans cool people, not empty rooms",
        isDefault: true,
      },
      {
        id: "bldc-fan",
        name: "BLDC Ceiling Fan",
        category: "fans",
        watts: 28,
        qty: 1,
        hours: 3,
        checked: false,
        tip: "Energy-efficient brushless fan (~60% lower draw)",
        isDefault: true,
      },
      {
        id: "exhaust-fan",
        name: "Exhaust Fan (Bath / Kitchen)",
        category: "fans",
        watts: 40,
        qty: 1,
        hours: 1.5,
        checked: true,
        tip: "Often forgotten on after showers or cooking",
        isDefault: true,
      },
      {
        id: "table-fan",
        name: "Table / Pedestal Fan",
        category: "fans",
        watts: 55,
        qty: 1,
        hours: 2,
        checked: false,
        tip: "Easy to leave spinning at a desk",
        isDefault: true,
      },
      // Chargers & Standby
      {
        id: "phone-charger",
        name: "Phone Charger on Standby",
        category: "standby",
        watts: 0.5,
        qty: 3,
        hours: 14,
        checked: true,
        tip: "Typical idle draw is ~0.2–0.5W (adds up slowly, safer unplugged)",
        isDefault: true,
      },
      {
        id: "laptop-charger",
        name: "Laptop Charger Plugged In",
        category: "standby",
        watts: 1.5,
        qty: 1,
        hours: 12,
        checked: true,
        tip: "Brick stays warm at ~1–2W even without a laptop connected",
        isDefault: true,
      },
      {
        id: "tv-stb-standby",
        name: "TV & Set-Top Box Standby",
        category: "standby",
        watts: 12,
        qty: 1,
        hours: 16,
        checked: true,
        tip: "Set-top boxes often stay warm & draw 8–15W on standby",
        isDefault: true,
      },
      {
        id: "wifi-speaker",
        name: "Wi-Fi Router / Smart Speaker",
        category: "standby",
        watts: 6,
        qty: 1,
        hours: 8,
        checked: false,
        tip: "Switching off secondary routers or speakers overnight",
        isDefault: true,
      },
      {
        id: "microwave-display",
        name: "Microwave / Appliance Clock",
        category: "standby",
        watts: 3,
        qty: 1,
        hours: 20,
        checked: false,
        tip: "Flip the wall switch off when not cooking",
        isDefault: true,
      },
      {
        id: "pc-sleep",
        name: "Desktop PC & Monitor Sleep",
        category: "standby",
        watts: 8,
        qty: 1,
        hours: 10,
        checked: false,
        tip: "Full shutdown cuts sleep-mode power from the wall strip",
        isDefault: true,
      },
    ];
  }

  const PRESETS = {
    hostel: {
      "led-bulb": { qty: 1, hours: 3, checked: true },
      "led-tube": { qty: 1, hours: 2.5, checked: true },
      "cfl-halogen": { qty: 0, hours: 0, checked: false },
      "night-lamp": { qty: 1, hours: 6, checked: true },
      "ceiling-fan": { qty: 1, hours: 3.5, checked: true },
      "bldc-fan": { qty: 0, hours: 0, checked: false },
      "exhaust-fan": { qty: 0, hours: 0, checked: false },
      "table-fan": { qty: 1, hours: 2, checked: true },
      "phone-charger": { qty: 2, hours: 15, checked: true },
      "laptop-charger": { qty: 1, hours: 14, checked: true },
      "tv-stb-standby": { qty: 0, hours: 0, checked: false },
      "wifi-speaker": { qty: 1, hours: 7, checked: false },
      "microwave-display": { qty: 0, hours: 0, checked: false },
      "pc-sleep": { qty: 0, hours: 0, checked: false },
    },
    studio: {
      "led-bulb": { qty: 4, hours: 3, checked: true },
      "led-tube": { qty: 2, hours: 2.5, checked: true },
      "cfl-halogen": { qty: 1, hours: 2, checked: false },
      "night-lamp": { qty: 2, hours: 6, checked: true },
      "ceiling-fan": { qty: 2, hours: 3.5, checked: true },
      "bldc-fan": { qty: 1, hours: 3, checked: false },
      "exhaust-fan": { qty: 1, hours: 1.5, checked: true },
      "table-fan": { qty: 1, hours: 2, checked: false },
      "phone-charger": { qty: 3, hours: 14, checked: true },
      "laptop-charger": { qty: 1, hours: 12, checked: true },
      "tv-stb-standby": { qty: 1, hours: 16, checked: true },
      "wifi-speaker": { qty: 1, hours: 8, checked: false },
      "microwave-display": { qty: 1, hours: 20, checked: false },
      "pc-sleep": { qty: 1, hours: 10, checked: false },
    },
    family: {
      "led-bulb": { qty: 8, hours: 3.5, checked: true },
      "led-tube": { qty: 4, hours: 3, checked: true },
      "cfl-halogen": { qty: 2, hours: 2.5, checked: true },
      "night-lamp": { qty: 3, hours: 7, checked: true },
      "ceiling-fan": { qty: 4, hours: 4, checked: true },
      "bldc-fan": { qty: 2, hours: 3, checked: true },
      "exhaust-fan": { qty: 3, hours: 1.5, checked: true },
      "table-fan": { qty: 1, hours: 2, checked: false },
      "phone-charger": { qty: 5, hours: 16, checked: true },
      "laptop-charger": { qty: 2, hours: 14, checked: true },
      "tv-stb-standby": { qty: 2, hours: 16, checked: true },
      "wifi-speaker": { qty: 2, hours: 8, checked: false },
      "microwave-display": { qty: 1, hours: 22, checked: true },
      "pc-sleep": { qty: 1, hours: 12, checked: false },
    },
  };

  function getInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
          return {
            currency: CURRENCIES[parsed.currency] ? parsed.currency : "INR",
            rate: Number.isFinite(parsed.rate) && parsed.rate > 0 ? parsed.rate : CURRENCIES.INR.defaultRate,
            days: [22, 30, 31].includes(parsed.days) ? parsed.days : 30,
            co2Factor:
              Number.isFinite(parsed.co2Factor) && parsed.co2Factor > 0
                ? parsed.co2Factor
                : CURRENCIES.INR.defaultCo2,
            activeFilter: parsed.activeFilter || "all",
            activePreset: parsed.activePreset || "studio",
            items: parsed.items,
          };
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return {
      currency: "INR",
      rate: CURRENCIES.INR.defaultRate,
      days: 30,
      co2Factor: CURRENCIES.INR.defaultCo2,
      activeFilter: "all",
      activePreset: "studio",
      items: getDefaultItems(),
    };
  }

  let state = getInitialState();
  let editingWattId = null;
  let toastTimer = null;

  // DOM References
  const el = {
    currencySelect: document.getElementById("currencySelect"),
    ratePrefix: document.getElementById("ratePrefix"),
    rateInput: document.getElementById("rateInput"),
    daysSelect: document.getElementById("daysSelect"),
    co2Input: document.getElementById("co2Input"),
    presetBtns: document.querySelectorAll(".pill-btn[data-preset]"),
    filterTabs: document.querySelectorAll(".filter-tab[data-filter]"),
    customTabBtn: document.getElementById("customTabBtn"),
    checklistContainer: document.getElementById("checklistContainer"),

    openAddItemBtn: document.getElementById("openAddItemBtn"),
    closeAddItemBtn: document.getElementById("closeAddItemBtn"),
    cancelAddItemBtn: document.getElementById("cancelAddItemBtn"),
    addItemForm: document.getElementById("addItemForm"),
    newItemName: document.getElementById("newItemName"),
    newItemCategory: document.getElementById("newItemCategory"),
    newItemWatts: document.getElementById("newItemWatts"),
    newItemQty: document.getElementById("newItemQty"),
    newItemHours: document.getElementById("newItemHours"),
    newItemPreview: document.getElementById("newItemPreview"),

    copySummaryBtn: document.getElementById("copySummaryBtn"),
    printBtn: document.getElementById("printBtn"),
    resetBtn: document.getElementById("resetBtn"),

    checkedCountBadge: document.getElementById("checkedCountBadge"),
    totalMonthlySavings: document.getElementById("totalMonthlySavings"),
    totalYearlySavings: document.getElementById("totalYearlySavings"),
    capturePercentText: document.getElementById("capturePercentText"),
    captureProgressBar: document.getElementById("captureProgressBar"),
    captureProgressFill: document.getElementById("captureProgressFill"),
    totalKwhSaved: document.getElementById("totalKwhSaved"),
    totalCo2Saved: document.getElementById("totalCo2Saved"),
    co2EquivText: document.getElementById("co2EquivText"),
    unclaimedTile: document.getElementById("unclaimedTile"),
    unclaimedHint: document.getElementById("unclaimedHint"),
    unclaimedAmount: document.getElementById("unclaimedAmount"),
    quickWinLabel: document.getElementById("quickWinLabel"),
    quickWinText: document.getElementById("quickWinText"),

    donutSvg: document.getElementById("donutSvg"),
    donutCenterKwh: document.getElementById("donutCenterKwh"),
    breakdownLegend: document.getElementById("breakdownLegend"),
    projectionSvg: document.getElementById("projectionSvg"),
    yearEndTag: document.getElementById("yearEndTag"),

    mobileTotalSavings: document.getElementById("mobileTotalSavings"),
    mobileMetaText: document.getElementById("mobileMetaText"),
    toast: document.getElementById("toast"),
  };

  // Helpers
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function calcItemKwh(item) {
    return (Number(item.watts) * Number(item.qty) * Number(item.hours) * Number(state.days)) / 1000;
  }

  function calcItemMoney(item) {
    return calcItemKwh(item) * Number(state.rate);
  }

  function formatMoney(amount, forceDecimals = null) {
    const cfg = CURRENCIES[state.currency];
    const decimals =
      forceDecimals !== null
        ? forceDecimals
        : cfg.decimals === 0 && Math.abs(amount) < 10 && amount !== 0
          ? 1
          : cfg.decimals;
    const formatted = amount.toLocaleString(state.currency === "INR" ? "en-IN" : "en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${cfg.symbol}${formatted}`;
  }

  function formatKwh(kwh) {
    if (kwh === 0) return "0.0 kWh";
    if (kwh < 1) return `${kwh.toFixed(2)} kWh`;
    return `${kwh.toFixed(1)} kWh`;
  }

  function formatWatts(w) {
    return Number.isInteger(w) ? `${w}W` : `${Number(w).toFixed(1)}W`;
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2200);
  }

  // Controls sync
  function syncControlsFromState() {
    const cfg = CURRENCIES[state.currency];
    el.currencySelect.value = state.currency;
    el.ratePrefix.textContent = cfg.symbol;
    el.rateInput.value = Number(state.rate).toFixed(2);
    el.daysSelect.value = String(state.days);
    el.co2Input.value = Number(state.co2Factor).toFixed(2);

    el.presetBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === state.activePreset);
    });

    const hasCustom = state.items.some((i) => i.category === "custom");
    el.customTabBtn.hidden = !hasCustom;
    if (!hasCustom && state.activeFilter === "custom") {
      state.activeFilter = "all";
    }

    el.filterTabs.forEach((tab) => {
      const active = tab.dataset.filter === state.activeFilter;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    updateTabCounts();
    updateAddItemPreview();
  }

  function updateTabCounts() {
    const allCount = state.items.filter((i) => i.qty > 0).length;
    document.getElementById("count-all").textContent = String(allCount);
    CATEGORY_ORDER.forEach((cat) => {
      const node = document.getElementById(`count-${cat}`);
      if (node) {
        node.textContent = String(state.items.filter((i) => i.category === cat && i.qty > 0).length);
      }
    });
  }

  function updateAddItemPreview() {
    const w = parseFloat(el.newItemWatts.value) || 0;
    const q = parseInt(el.newItemQty.value, 10) || 0;
    const h = parseFloat(el.newItemHours.value) || 0;
    const kwh = (w * q * h * state.days) / 1000;
    const money = kwh * state.rate;
    el.newItemPreview.textContent = `Est. savings: ${formatMoney(money)} / mo (${formatKwh(kwh)})`;
  }

  // Checklist rendering
  function renderChecklist() {
    const visibleCategories =
      state.activeFilter === "all" ? CATEGORY_ORDER : [state.activeFilter];

    const htmlParts = [];

    visibleCategories.forEach((cat) => {
      const items = state.items.filter((i) => i.category === cat);
      if (items.length === 0 && cat === "custom" && state.activeFilter === "all") {
        return;
      }

      const meta = CATEGORY_META[cat];
      const checkedItems = items.filter((i) => i.checked && i.qty > 0);
      const catMoney = checkedItems.reduce((sum, i) => sum + calcItemMoney(i), 0);
      const allChecked = items.length > 0 && items.every((i) => i.checked);

      const rowsHtml =
        items.length === 0
          ? `<div class="empty-state">No appliances in this category yet. Click <strong>Add appliance</strong> above to create one.</div>`
          : items
              .map((item) => {
                const kwh = calcItemKwh(item);
                const money = kwh * state.rate;
                const isEditingWatt = editingWattId === item.id;

                const wattControl = isEditingWatt
                  ? `<input type="number" class="watt-edit-input" data-watt-input="${escapeHtml(item.id)}" value="${item.watts}" min="0.1" max="5000" step="0.1" aria-label="Edit watts for ${escapeHtml(item.name)}" />`
                  : `<button type="button" class="watt-badge" data-edit-watt="${escapeHtml(item.id)}" title="Click to customize wattage">${formatWatts(item.watts)} ✎</button>`;

                const deleteBtn = !item.isDefault
                  ? `<button type="button" class="icon-btn danger" data-delete-item="${escapeHtml(item.id)}" title="Remove custom item" aria-label="Remove ${escapeHtml(item.name)}">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                    </button>`
                  : "";

                return `
                  <div class="item-row ${item.checked && item.qty > 0 ? "" : "unchecked"}" data-row-id="${escapeHtml(item.id)}">
                    <label class="check-wrap" title="Include in monthly savings">
                      <input type="checkbox" data-toggle-item="${escapeHtml(item.id)}" ${item.checked ? "checked" : ""} aria-label="Toggle ${escapeHtml(item.name)}" />
                      <span class="check-box">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </span>
                    </label>

                    <div class="item-main">
                      <div class="item-title-line">
                        <span class="item-name">${escapeHtml(item.name)}</span>
                        ${wattControl}
                      </div>
                      ${item.tip ? `<p class="item-tip">${escapeHtml(item.tip)}</p>` : ""}
                      <div class="item-controls-inline">
                        <div class="qty-stepper" aria-label="Quantity">
                          <button type="button" class="qty-btn" data-qty-delta="-1" data-item-id="${escapeHtml(item.id)}" aria-label="Decrease quantity">−</button>
                          <span class="qty-val" data-qty-display="${escapeHtml(item.id)}">${item.qty}</span>
                          <button type="button" class="qty-btn" data-qty-delta="1" data-item-id="${escapeHtml(item.id)}" aria-label="Increase quantity">+</button>
                        </div>

                        <div class="hours-control">
                          <span class="ctrl-label">Off</span>
                          <input
                            type="range"
                            class="hours-slider"
                            min="0"
                            max="24"
                            step="0.5"
                            value="${item.hours}"
                            data-hours-slider="${escapeHtml(item.id)}"
                            aria-label="Hours saved per day for ${escapeHtml(item.name)}"
                          />
                          <span class="hours-readout" data-hours-display="${escapeHtml(item.id)}">${item.hours} h/d</span>
                        </div>
                      </div>
                    </div>

                    <div class="item-savings-col">
                      <span class="item-money" data-money-display="${escapeHtml(item.id)}">${formatMoney(money)}/mo</span>
                      <span class="item-kwh" data-kwh-display="${escapeHtml(item.id)}">${formatKwh(kwh)}</span>
                      <div class="item-row-actions no-print">${deleteBtn}</div>
                    </div>
                  </div>
                `;
              })
              .join("");

      htmlParts.push(`
        <article class="category-card" data-cat="${cat}">
          <div class="category-header">
            <div class="category-title-group">
              <div class="category-icon" aria-hidden="true">${meta.icon}</div>
              <div>
                <h2 class="category-title">${meta.label}</h2>
                <p class="category-desc">${meta.desc}</p>
              </div>
            </div>
            <div class="category-meta">
              <span class="category-subtotal" data-cat-subtotal="${cat}">${formatMoney(catMoney)}/mo</span>
              ${
                items.length > 0
                  ? `<button type="button" class="text-action-btn no-print" data-toggle-category="${cat}">${allChecked ? "Clear all" : "Check all"}</button>`
                  : ""
              }
            </div>
          </div>
          <div class="items-list">${rowsHtml}</div>
        </article>
      `);
    });

    el.checklistContainer.innerHTML = htmlParts.join("");

    if (editingWattId) {
      const input = el.checklistContainer.querySelector(`[data-watt-input="${CSS.escape(editingWattId)}"]`);
      if (input) {
        input.focus();
        input.select();
      }
    }

    updateSummary();
  }

  // Fast DOM update while dragging sliders or changing rates (preserves focus)
  function updateLiveReadouts() {
    state.items.forEach((item) => {
      const kwh = calcItemKwh(item);
      const money = kwh * state.rate;
      const moneyEl = document.querySelector(`[data-money-display="${CSS.escape(item.id)}"]`);
      const kwhEl = document.querySelector(`[data-kwh-display="${CSS.escape(item.id)}"]`);
      const hrsEl = document.querySelector(`[data-hours-display="${CSS.escape(item.id)}"]`);
      const qtyEl = document.querySelector(`[data-qty-display="${CSS.escape(item.id)}"]`);
      const rowEl = document.querySelector(`[data-row-id="${CSS.escape(item.id)}"]`);

      if (moneyEl) moneyEl.textContent = `${formatMoney(money)}/mo`;
      if (kwhEl) kwhEl.textContent = formatKwh(kwh);
      if (hrsEl) hrsEl.textContent = `${item.hours} h/d`;
      if (qtyEl) qtyEl.textContent = String(item.qty);
      if (rowEl) rowEl.classList.toggle("unchecked", !(item.checked && item.qty > 0));
    });

    CATEGORY_ORDER.forEach((cat) => {
      const subEl = document.querySelector(`[data-cat-subtotal="${cat}"]`);
      if (subEl) {
        const catMoney = state.items
          .filter((i) => i.category === cat && i.checked && i.qty > 0)
          .reduce((sum, i) => sum + calcItemMoney(i), 0);
        subEl.textContent = `${formatMoney(catMoney)}/mo`;
      }
    });

    updateTabCounts();
    updateAddItemPreview();
    updateSummary();
  }

  // Summary Dashboard & SVG Charts
  function updateSummary() {
    const activeItems = state.items.filter((i) => i.qty > 0);
    const checkedItems = activeItems.filter((i) => i.checked);
    const uncheckedItems = activeItems.filter((i) => !i.checked);

    const totalKwh = checkedItems.reduce((sum, i) => sum + calcItemKwh(i), 0);
    const totalMoney = totalKwh * state.rate;
    const yearlyMoney = totalMoney * 12;

    const potentialMoney = activeItems.reduce((sum, i) => sum + calcItemMoney(i), 0);
    const unclaimedMoney = Math.max(0, potentialMoney - totalMoney);
    const capturePct = potentialMoney > 0 ? Math.round((totalMoney / potentialMoney) * 100) : 0;

    const co2Kg = totalKwh * state.co2Factor;
    // Avg passenger car emits roughly 0.17 kg CO2 per km
    const drivingKm = co2Kg / 0.17;

    el.checkedCountBadge.textContent = `${checkedItems.length} / ${activeItems.length} checked`;
    el.totalMonthlySavings.textContent = formatMoney(totalMoney);
    el.totalYearlySavings.textContent = formatMoney(yearlyMoney);
    el.capturePercentText.textContent = `${capturePct}% of ${formatMoney(potentialMoney)} possible`;
    el.captureProgressFill.style.width = `${capturePct}%`;
    el.captureProgressBar.setAttribute("aria-valuenow", String(capturePct));

    el.totalKwhSaved.textContent = formatKwh(totalKwh);
    el.totalCo2Saved.textContent = `${co2Kg.toFixed(1)} kg`;
    el.co2EquivText.textContent =
      drivingKm >= 1
        ? `≈ ${Math.round(drivingKm).toLocaleString()} km car travel`
        : "≈ <1 km car travel";

    el.unclaimedAmount.textContent = formatMoney(unclaimedMoney);
    el.unclaimedHint.textContent =
      uncheckedItems.length > 0
        ? `${uncheckedItems.length} unchecked ${uncheckedItems.length === 1 ? "item" : "items"} could add extra savings`
        : "You've checked every active item on your list!";

    // Top Quick Win Callout
    const topUnchecked = [...uncheckedItems].sort((a, b) => calcItemMoney(b) - calcItemMoney(a))[0];
    const topChecked = [...checkedItems].sort((a, b) => calcItemMoney(b) - calcItemMoney(a))[0];

    if (topUnchecked && calcItemMoney(topUnchecked) > 0) {
      el.quickWinLabel.textContent = "Biggest untapped win";
      el.quickWinText.textContent = `Check "${topUnchecked.name}" (${topUnchecked.qty}×, ${topUnchecked.hours} h/d) to save an extra ${formatMoney(calcItemMoney(topUnchecked))}/mo.`;
    } else if (topChecked && calcItemMoney(topChecked) > 0) {
      el.quickWinLabel.textContent = "Top saver on your list";
      el.quickWinText.textContent = `"${topChecked.name}" (${topChecked.qty}×, ${topChecked.hours} h/d) drives ${formatMoney(calcItemMoney(topChecked))}/mo of your savings.`;
    } else {
      el.quickWinLabel.textContent = "Top impact item";
      el.quickWinText.textContent = "Check items on the left to calculate your biggest monthly saver.";
    }

    // Mobile bar
    el.mobileTotalSavings.textContent = `${formatMoney(totalMoney)}/mo`;
    el.mobileMetaText.textContent = `${formatKwh(totalKwh)} • ${checkedItems.length}/${activeItems.length}`;

    // Category Breakdown Donut & Legend
    const catTotals = CATEGORY_ORDER.map((cat) => {
      const kwh = checkedItems
        .filter((i) => i.category === cat)
        .reduce((sum, i) => sum + calcItemKwh(i), 0);
      return {
        cat,
        meta: CATEGORY_META[cat],
        kwh,
        money: kwh * state.rate,
      };
    }).filter((entry) => entry.cat !== "custom" || state.items.some((i) => i.category === "custom"));

    renderDonutChart(catTotals, totalMoney, totalKwh);
    renderProjectionChart(totalMoney);
  }

  function renderDonutChart(catTotals, totalMoney, totalKwh) {
    const r = 52;
    const cx = 70;
    const cy = 70;
    const circumference = 2 * Math.PI * r;

    el.donutCenterKwh.textContent = totalKwh < 10 ? totalKwh.toFixed(1) : Math.round(totalKwh).toString();

    let svgParts = [
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#efede6" stroke-width="18" />`,
    ];

    if (totalMoney > 0) {
      let offset = 0;
      catTotals.forEach((entry) => {
        if (entry.money <= 0) return;
        const fraction = entry.money / totalMoney;
        const dash = fraction * circumference;
        svgParts.push(`
          <circle
            cx="${cx}"
            cy="${cy}"
            r="${r}"
            fill="none"
            stroke="${entry.meta.color}"
            stroke-width="18"
            stroke-dasharray="${dash} ${circumference - dash}"
            stroke-dashoffset="${-offset}"
          >
            <title>${entry.meta.label}: ${formatMoney(entry.money)}/mo (${Math.round(fraction * 100)}%)</title>
          </circle>
        `);
        offset += dash;
      });
    }

    el.donutSvg.innerHTML = svgParts.join("");

    el.breakdownLegend.innerHTML = catTotals
      .map((entry) => {
        const pct = totalMoney > 0 ? Math.round((entry.money / totalMoney) * 100) : 0;
        return `
          <div class="legend-row">
            <div class="legend-top">
              <span class="legend-name">
                <span class="legend-dot" style="background:${entry.meta.color}"></span>
                ${entry.meta.shortLabel}
              </span>
              <span class="legend-amount">${formatMoney(entry.money)} (${pct}%)</span>
            </div>
            <div class="legend-bar-track">
              <div class="legend-bar-fill" style="width:${pct}%; background:${entry.meta.color}"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderProjectionChart(monthlyMoney) {
    const yearly = monthlyMoney * 12;
    el.yearEndTag.textContent = `${formatMoney(yearly)} total`;

    const width = 320;
    const height = 118;
    const padLeft = 6;
    const padRight = 6;
    const padTop = 18;
    const padBottom = 22;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;
    const step = chartW / 12;
    const barW = step * 0.62;
    const months = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12"];

    const bars = months
      .map((label, idx) => {
        const val = monthlyMoney * (idx + 1);
        const h = yearly > 0 ? Math.max(4, (val / yearly) * chartH) : 3;
        const x = padLeft + idx * step + (step - barW) / 2;
        const y = padTop + (chartH - h);
        const isQuarter = (idx + 1) % 3 === 0;
        const fill = idx === 11 ? "#186a49" : isQuarter ? "#459473" : "#b8dac9";
        const topLabel =
          idx === 11 && yearly > 0
            ? `<text x="${width - padRight}" y="${y - 5}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#186a49">${escapeHtml(formatMoney(yearly, 0))}</text>`
            : "";

        return `
          <g>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${fill}">
              <title>Month ${idx + 1}: ${escapeHtml(formatMoney(val))} cumulative</title>
            </rect>
            ${topLabel}
            <text x="${(x + barW / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="${isQuarter ? "700" : "500"}" fill="${isQuarter ? "#536059" : "#89948d"}">${idx + 1}</text>
          </g>
        `;
      })
      .join("");

    el.projectionSvg.innerHTML = `
      <line x1="${padLeft}" y1="${padTop + chartH}" x2="${width - padRight}" y2="${padTop + chartH}" stroke="#e4e0d5" stroke-width="1" />
      ${bars}
    `;
  }

  // Event Handlers
  el.currencySelect.addEventListener("change", () => {
    const next = el.currencySelect.value;
    state.currency = next;
    state.rate = CURRENCIES[next].defaultRate;
    state.co2Factor = CURRENCIES[next].defaultCo2;
    saveState();
    syncControlsFromState();
    updateLiveReadouts();
    showToast(`Switched to ${next} defaults (${CURRENCIES[next].symbol}${state.rate}/kWh)`);
  });

  el.rateInput.addEventListener("input", () => {
    const val = parseFloat(el.rateInput.value);
    if (Number.isFinite(val) && val >= 0) {
      state.rate = val;
      saveState();
      updateLiveReadouts();
    }
  });

  el.daysSelect.addEventListener("change", () => {
    state.days = parseInt(el.daysSelect.value, 10) || 30;
    saveState();
    updateLiveReadouts();
  });

  el.co2Input.addEventListener("input", () => {
    const val = parseFloat(el.co2Input.value);
    if (Number.isFinite(val) && val >= 0) {
      state.co2Factor = val;
      saveState();
      updateSummary();
    }
  });

  // Household Presets
  el.presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const presetKey = btn.dataset.preset;
      const presetMap = PRESETS[presetKey];
      if (!presetMap) return;

      state.activePreset = presetKey;
      state.items = state.items.map((item) => {
        if (presetMap[item.id]) {
          return { ...item, ...presetMap[item.id] };
        }
        return item;
      });
      saveState();
      syncControlsFromState();
      renderChecklist();
      showToast(`Applied "${btn.textContent}" preset`);
    });
  });

  // Filter Tabs
  el.filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeFilter = tab.dataset.filter;
      saveState();
      syncControlsFromState();
      renderChecklist();
    });
  });

  // Add Custom Appliance Drawer
  function toggleAddDrawer(open) {
    el.addItemForm.hidden = !open;
    if (open) {
      updateAddItemPreview();
      el.newItemName.focus();
    }
  }

  el.openAddItemBtn.addEventListener("click", () => toggleAddDrawer(el.addItemForm.hidden));
  el.closeAddItemBtn.addEventListener("click", () => toggleAddDrawer(false));
  el.cancelAddItemBtn.addEventListener("click", () => toggleAddDrawer(false));

  [el.newItemWatts, el.newItemQty, el.newItemHours].forEach((input) => {
    input.addEventListener("input", updateAddItemPreview);
  });

  el.addItemForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el.newItemName.value.trim();
    const category = el.newItemCategory.value;
    const watts = parseFloat(el.newItemWatts.value);
    const qty = parseInt(el.newItemQty.value, 10);
    const hours = parseFloat(el.newItemHours.value);

    if (!name || !Number.isFinite(watts) || watts <= 0 || !Number.isFinite(qty) || qty < 1) {
      return;
    }

    const newItem = {
      id: `custom-${Date.now()}`,
      name,
      category,
      watts,
      qty,
      hours: Number.isFinite(hours) ? Math.min(24, Math.max(0.5, hours)) : 4,
      checked: true,
      tip: "Custom item added by you",
      isDefault: false,
    };

    state.items.push(newItem);
    state.activePreset = "";
    saveState();
    el.addItemForm.reset();
    el.newItemCategory.value = "custom";
    el.newItemWatts.value = "10";
    el.newItemQty.value = "1";
    el.newItemHours.value = "6";
    toggleAddDrawer(false);
    syncControlsFromState();
    renderChecklist();
    showToast(`Added "${name}"`);
  });

  // Delegated Checklist Interactions
  el.checklistContainer.addEventListener("change", (e) => {
    const toggleId = e.target.dataset.toggleItem;
    if (toggleId) {
      const item = state.items.find((i) => i.id === toggleId);
      if (item) {
        item.checked = e.target.checked;
        // If user checks an item that had qty 0, bump to 1 for convenience
        if (item.checked && item.qty === 0) {
          item.qty = 1;
        }
        state.activePreset = "";
        saveState();
        syncControlsFromState();
        updateLiveReadouts();
        // Update category "Check all / Clear all" label cleanly
        const cat = item.category;
        const catItems = state.items.filter((i) => i.category === cat);
        const btn = el.checklistContainer.querySelector(`[data-toggle-category="${cat}"]`);
        if (btn) {
          btn.textContent = catItems.every((i) => i.checked) ? "Clear all" : "Check all";
        }
      }
    }
  });

  el.checklistContainer.addEventListener("input", (e) => {
    const sliderId = e.target.dataset.hoursSlider;
    if (sliderId) {
      const item = state.items.find((i) => i.id === sliderId);
      if (item) {
        item.hours = parseFloat(e.target.value);
        state.activePreset = "";
        saveState();
        updateLiveReadouts();
      }
    }
  });

  function commitWattEdit(inputEl) {
    const id = inputEl.dataset.wattInput;
    if (!editingWattId || editingWattId !== id) return;
    const val = parseFloat(inputEl.value);
    const item = state.items.find((i) => i.id === id);
    if (item && Number.isFinite(val) && val > 0) {
      item.watts = Math.min(5000, Math.round(val * 10) / 10);
      saveState();
    }
    editingWattId = null;
    renderChecklist();
  }

  el.checklistContainer.addEventListener("click", (e) => {
    const qtyBtn = e.target.closest("[data-qty-delta]");
    if (qtyBtn) {
      const id = qtyBtn.dataset.itemId;
      const delta = parseInt(qtyBtn.dataset.qtyDelta, 10);
      const item = state.items.find((i) => i.id === id);
      if (item) {
        item.qty = Math.max(0, Math.min(50, item.qty + delta));
        state.activePreset = "";
        saveState();
        updateLiveReadouts();
      }
      return;
    }

    const editWattBtn = e.target.closest("[data-edit-watt]");
    if (editWattBtn) {
      editingWattId = editWattBtn.dataset.editWatt;
      renderChecklist();
      return;
    }

    const deleteBtn = e.target.closest("[data-delete-item]");
    if (deleteBtn) {
      const id = deleteBtn.dataset.deleteItem;
      const target = state.items.find((i) => i.id === id);
      state.items = state.items.filter((i) => i.id !== id);
      saveState();
      syncControlsFromState();
      renderChecklist();
      if (target) showToast(`Removed "${target.name}"`);
      return;
    }

    const toggleCatBtn = e.target.closest("[data-toggle-category]");
    if (toggleCatBtn) {
      const cat = toggleCatBtn.dataset.toggleCategory;
      const catItems = state.items.filter((i) => i.category === cat);
      const shouldCheck = !catItems.every((i) => i.checked);
      catItems.forEach((i) => {
        i.checked = shouldCheck;
        if (shouldCheck && i.qty === 0) i.qty = 1;
      });
      state.activePreset = "";
      saveState();
      renderChecklist();
    }
  });

  el.checklistContainer.addEventListener("keydown", (e) => {
    if (e.target.dataset.wattInput) {
      if (e.key === "Enter") {
        e.preventDefault();
        commitWattEdit(e.target);
      } else if (e.key === "Escape") {
        editingWattId = null;
        renderChecklist();
      }
    }
  });

  el.checklistContainer.addEventListener(
    "blur",
    (e) => {
      if (e.target.dataset && e.target.dataset.wattInput) {
        commitWattEdit(e.target);
      }
    },
    true
  );

  // Copy Summary
  el.copySummaryBtn.addEventListener("click", async () => {
    const checkedItems = state.items.filter((i) => i.checked && i.qty > 0);
    const totalKwh = checkedItems.reduce((sum, i) => sum + calcItemKwh(i), 0);
    const totalMoney = totalKwh * state.rate;
    const co2Kg = totalKwh * state.co2Factor;
    const cfg = CURRENCIES[state.currency];

    const lines = [
      "Energy Saving Checklist — Rough Monthly Estimate",
      `Rate: ${cfg.symbol}${Number(state.rate).toFixed(2)}/kWh | Days: ${state.days}/mo`,
      "",
      ...checkedItems.map(
        (i) =>
          `[x] ${i.name} (${i.qty}×, ${formatWatts(i.watts)}, ${i.hours} h/d) — ${formatMoney(calcItemMoney(i))}/mo (${formatKwh(calcItemKwh(i))})`
      ),
      "",
      `Estimated Monthly Savings: ${formatMoney(totalMoney)}/mo (${formatKwh(totalKwh)})`,
      `Projected Annual Savings: ${formatMoney(totalMoney * 12)}/yr`,
      `Estimated CO₂ Avoided: ${co2Kg.toFixed(1)} kg/mo`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showToast("Summary copied to clipboard");
    } catch {
      showToast("Could not copy automatically");
    }
  });

  // Print Checklist
  el.printBtn.addEventListener("click", () => window.print());

  // Reset Defaults
  el.resetBtn.addEventListener("click", () => {
    state = {
      currency: "INR",
      rate: CURRENCIES.INR.defaultRate,
      days: 30,
      co2Factor: CURRENCIES.INR.defaultCo2,
      activeFilter: "all",
      activePreset: "studio",
      items: getDefaultItems(),
    };
    editingWattId = null;
    saveState();
    syncControlsFromState();
    renderChecklist();
    showToast("Checklist reset to defaults");
  });

  // Initialize
  syncControlsFromState();
  renderChecklist();
})();
