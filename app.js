(function () {
  "use strict";

  const CONFIG = window.MASCARDI_CONFIG || {};
  const CATALOG = Array.isArray(window.MASCARDI_CATALOGO) ? window.MASCARDI_CATALOGO : [];

  // Estado de la aplicación
  const state = {
    activeCategory: "Todos",
    searchQuery: "",
    // Índice de variante elegida por producto (siempre preseleccionada en 0)
    selectedVariantByProduct: {},
    // Mapa de líneas del pedido: clave = `${productId}__${variantIndex}`
    cart: new Map(),
    // Entrega obligatoria SIN preselección
    deliveryId: "",
    address: "",
    payment: (CONFIG.paymentOptions && CONFIG.paymentOptions[0]) || "Efectivo",
    customerName: "",
    orderCode: generateOrderCode(),
    lastSentUrl: "",
    lastSentMessage: ""
  };

  CATALOG.forEach((item) => {
    state.selectedVariantByProduct[item.id] = 0;
  });

  // Referencias del DOM
  const els = {
    activeWaLabel: document.getElementById("active-wa-label"),
    demoBadge: document.getElementById("demo-badge"),
    openConfigBtn: document.getElementById("open-config-btn"),
    headerCartBtn: document.getElementById("header-cart-btn"),
    headerCartCount: document.getElementById("header-cart-count"),
    categoryChips: document.getElementById("category-chips"),
    searchInput: document.getElementById("search-input"),
    catalogGrid: document.getElementById("catalog-grid"),
    catalogEmpty: document.getElementById("catalog-empty"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    footerWaLink: document.getElementById("footer-wa-link"),
    floatingWaBtn: document.getElementById("floating-wa-btn"),
    bottomBarCount: document.getElementById("bottom-bar-count"),
    bottomBarTotal: document.getElementById("bottom-bar-total"),
    openCartBtn: document.getElementById("open-cart-btn"),

    orderBackdrop: document.getElementById("order-backdrop"),
    orderDrawer: document.getElementById("order-drawer"),
    closeDrawerBtn: document.getElementById("close-drawer-btn"),
    drawerBodyMain: document.getElementById("drawer-body-main"),
    drawerEmptyState: document.getElementById("drawer-empty-state"),
    drawerBackCatalogBtn: document.getElementById("drawer-back-catalog-btn"),
    drawerContent: document.getElementById("drawer-content"),
    clearCartBtn: document.getElementById("clear-cart-btn"),
    cartLines: document.getElementById("cart-lines"),
    drawerTotalAmount: document.getElementById("drawer-total-amount"),
    deliveryOptions: document.getElementById("delivery-options"),
    deliveryError: document.getElementById("delivery-error"),
    addressGroup: document.getElementById("address-group"),
    customerAddress: document.getElementById("customer-address"),
    addressError: document.getElementById("address-error"),
    paymentOptions: document.getElementById("payment-options"),
    customerName: document.getElementById("customer-name"),
    orderCodePill: document.getElementById("order-code-pill"),
    waPreview: document.getElementById("wa-preview"),
    submitHelper: document.getElementById("submit-helper"),
    sendWhatsappBtn: document.getElementById("send-whatsapp-btn"),

    drawerSentState: document.getElementById("drawer-sent-state"),
    sentOrderCode: document.getElementById("sent-order-code"),
    sentWaNumber: document.getElementById("sent-wa-number"),
    reopenWaLink: document.getElementById("reopen-wa-link"),
    copyOrderBtn: document.getElementById("copy-order-btn"),
    editOrderBtn: document.getElementById("edit-order-btn"),
    newOrderBtn: document.getElementById("new-order-btn"),

    configBackdrop: document.getElementById("config-backdrop"),
    configModal: document.getElementById("config-modal"),
    closeConfigBtn: document.getElementById("close-config-btn"),
    realWaDisplay: document.getElementById("real-wa-display"),
    currentWaDisplay: document.getElementById("current-wa-display"),
    configForm: document.getElementById("config-form"),
    demoWaInput: document.getElementById("demo-wa-input"),
    configError: document.getElementById("config-error"),
    restoreWaBtn: document.getElementById("restore-wa-btn"),

    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  /* ---------------- Utilidades ---------------- */

  function generateOrderCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "#";
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function formatARS(amount) {
    const num = Number(amount) || 0;
    return "$" + num.toLocaleString("es-AR");
  }

  function sanitizePhone(raw) {
    return String(raw || "").replace(/\D/g, "");
  }

  function getActiveWhatsApp() {
    const fallbackNumber = sanitizePhone(CONFIG.whatsappNumber || "5493704515351");
    const fallbackDisplay = CONFIG.whatsappDisplay || fallbackNumber;
    const key = CONFIG.demoStorageKey || "mascardi_whatsapp_override";
    try {
      const override = sanitizePhone(localStorage.getItem(key));
      if (override && override.length >= 10) {
        return {
          number: override,
          display: override,
          isDemo: override !== fallbackNumber
        };
      }
    } catch (_) {
      // localStorage no disponible
    }
    return {
      number: fallbackNumber,
      display: fallbackDisplay,
      isDemo: false
    };
  }

  function buildWhatsAppUrl(message) {
    const { number } = getActiveWhatsApp();
    if (!message) {
      return `https://wa.me/${number}`;
    }
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------- Ilustraciones SVG limpias por producto ---------------- */

  function renderProductIllustration(product, variant) {
    const accent = (variant && variant.hex) ? variant.hex : "#C8C4BA";
    const isDark = accent === "#222325" || accent === "#262729" || accent === "#2D5D9B" || accent === "#2B6CB0" || accent === "#2E6F4E";
    const stroke = isDark ? "#111213" : "#4A4741";
    const highlight = isDark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.55)";

    switch (product.ilustracion) {
      case "silla":
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="158" rx="64" ry="8" fill="#DCD9D0"/>
            <path d="M78 30c0-7 6-12 13-12h58c7 0 13 5 13 12l-5 58H83l-5-58Z" fill="${accent}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="94" y="34" width="12" height="38" rx="6" fill="${highlight}" stroke="${stroke}" stroke-width="1.5"/>
            <rect x="114" y="34" width="12" height="38" rx="6" fill="${highlight}" stroke="${stroke}" stroke-width="1.5"/>
            <rect x="134" y="34" width="12" height="38" rx="6" fill="${highlight}" stroke="${stroke}" stroke-width="1.5"/>
            <path d="M73 88h94c5 0 9 4 9 9v7H64v-7c0-5 4-9 9-9Z" fill="${accent}" stroke="${stroke}" stroke-width="2.5"/>
            <path d="M74 104 68 156h12l7-52M166 104l6 52h-12l-7-52M94 104l-4 46h10l4-46M146 104l4 46h-10l-4-46" fill="${accent}" stroke="${stroke}" stroke-width="2.3" stroke-linejoin="round"/>
          </svg>
        `;
      case "caja": {
        const scale = variant && variant.nombre.startsWith("15") ? 0.86 : variant && variant.nombre.startsWith("30") ? 0.94 : 1;
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="154" rx="76" ry="8" fill="#DCD9D0"/>
            <g transform="translate(${120 * (1 - scale)}, ${148 * (1 - scale)}) scale(${scale})">
              <path d="M46 66h148l-11 80c-1 5-5 8-10 8H67c-5 0-9-3-10-8L46 66Z" fill="#E9ECEF" stroke="#454A50" stroke-width="2.5"/>
              <path d="M62 76h116l-8 66H70l-8-66Z" fill="#FFFFFF" opacity="0.6"/>
              <rect x="40" y="50" width="160" height="17" rx="5" fill="#D5D9DE" stroke="#454A50" stroke-width="2.5"/>
              <rect x="43" y="59" width="18" height="22" rx="4" fill="#D91E18" stroke="#8C120E" stroke-width="2"/>
              <rect x="179" y="59" width="18" height="22" rx="4" fill="#D91E18" stroke="#8C120E" stroke-width="2"/>
              <text x="120" y="114" text-anchor="middle" fill="#454A50" font-family="Archivo, sans-serif" font-weight="700" font-size="16">${escapeHtml(variant ? variant.nombre : "")}</text>
            </g>
          </svg>
        `;
      }
      case "baldes": {
        const colors = accent === "#D91E18" ? ["#D91E18", "#2D5D9B", "#5C6268"] : [accent, accent, accent];
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="156" rx="84" ry="8" fill="#DCD9D0"/>
            ${[
              { x: 40, c: colors[1], s: 0.88, y: 12 },
              { x: 126, c: colors[2], s: 0.88, y: 12 },
              { x: 82, c: colors[0], s: 1, y: 0 }
            ].map((b) => `
              <g transform="translate(${b.x}, ${b.y}) scale(${b.s})">
                <path d="M12 58c0-20 12-32 27-32s27 12 27 32" stroke="#3E3C38" stroke-width="3" fill="none"/>
                <path d="M6 58h66l-8 84c-.5 4-4 7-8 7H22c-4 0-7.5-3-8-7L6 58Z" fill="${b.c}" stroke="#222" stroke-width="2.4"/>
                <rect x="2" y="51" width="74" height="9" rx="4" fill="${b.c}" stroke="#222" stroke-width="2.2"/>
                <line x1="20" y1="74" x2="24" y2="132" stroke="rgba(255,255,255,0.28)" stroke-width="4" stroke-linecap="round"/>
              </g>
            `).join("")}
          </svg>
        `;
      }
      case "bidon":
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="158" rx="56" ry="8" fill="#DCD9D0"/>
            <rect x="130" y="20" width="24" height="14" rx="4" fill="#D91E18" stroke="#7A110E" stroke-width="2"/>
            <path d="M78 46c0-8 6-14 14-14h62c8 0 14 6 14 14v98c0 8-6 14-14 14H92c-8 0-14-6-14-14V46Z" fill="${accent}" stroke="${stroke}" stroke-width="2.5"/>
            <rect x="92" y="42" width="30" height="14" rx="7" fill="#EFECE6" stroke="${stroke}" stroke-width="2"/>
            <line x1="88" y1="84" x2="158" y2="84" stroke="${stroke}" stroke-width="2" opacity="0.35"/>
            <line x1="88" y1="112" x2="158" y2="112" stroke="${stroke}" stroke-width="2" opacity="0.35"/>
            <text x="123" y="103" text-anchor="middle" fill="${isDark ? "#FFFFFF" : "#3A3834"}" font-family="Archivo, sans-serif" font-weight="800" font-size="16">20 L</text>
          </svg>
        `;
      case "palangana": {
        const w = variant && variant.nombre.startsWith("20") ? 1 : 0.88;
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="148" rx="74" ry="9" fill="#DCD9D0"/>
            <g transform="translate(${120 * (1 - w)}, ${128 * (1 - w)}) scale(${w})">
              <path d="M36 74h168l-20 62c-2 6-8 10-14 10H70c-6 0-12-4-14-10L36 74Z" fill="#D4D8DC" stroke="#454A50" stroke-width="2.5"/>
              <ellipse cx="120" cy="74" rx="84" ry="18" fill="#EAECEF" stroke="#454A50" stroke-width="2.5"/>
              <ellipse cx="120" cy="75" rx="68" ry="11" fill="#F8F9FA" stroke="#8C9298" stroke-width="1.5"/>
              <text x="120" y="124" text-anchor="middle" fill="#3E4348" font-family="Archivo, sans-serif" font-weight="700" font-size="15">${escapeHtml(variant ? variant.nombre : "")}</text>
            </g>
          </svg>
        `;
      }
      case "cesto":
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="158" rx="58" ry="8" fill="#DCD9D0"/>
            <path d="M74 44h92l-9 104c-.6 5-5 8-10 8H93c-5 0-9.4-3-10-8L74 44Z" fill="${accent}" stroke="${stroke}" stroke-width="2.5"/>
            <rect x="69" y="32" width="102" height="14" rx="6" fill="${accent}" stroke="${stroke}" stroke-width="2.5"/>
            <rect x="108" y="26" width="24" height="6" rx="3" fill="${stroke}"/>
            ${[62, 82, 102, 122].map((y) => `
              <rect x="90" y="${y}" width="16" height="8" rx="4" fill="${highlight}" stroke="${stroke}" stroke-width="1.2"/>
              <rect x="112" y="${y}" width="16" height="8" rx="4" fill="${highlight}" stroke="${stroke}" stroke-width="1.2"/>
              <rect x="134" y="${y}" width="16" height="8" rx="4" fill="${highlight}" stroke="${stroke}" stroke-width="1.2"/>
            `).join("")}
          </svg>
        `;
      default:
        return `
          <svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="154" rx="76" ry="8" fill="#DCD9D0"/>
            <rect x="46" y="106" width="148" height="44" rx="8" fill="#EEF2F5" stroke="#454A50" stroke-width="2.2"/>
            <rect x="42" y="96" width="156" height="12" rx="5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
            <rect x="62" y="68" width="116" height="30" rx="7" fill="#F4F7F9" stroke="#454A50" stroke-width="2.2"/>
            <rect x="58" y="59" width="124" height="11" rx="5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
            <rect x="80" y="34" width="80" height="26" rx="6" fill="#FAFBFD" stroke="#454A50" stroke-width="2.2"/>
            <rect x="76" y="26" width="88" height="10" rx="4" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
          </svg>
        `;
    }
  }

  function renderProductVisual(product, variant) {
    if (product.foto) {
      return `<img src="${escapeHtml(product.foto)}" alt="${escapeHtml(product.producto)}" class="product-card__img" loading="lazy">`;
    }
    return renderProductIllustration(product, variant);
  }

  /* ---------------- Gestión del carrito ---------------- */

  function getLineKey(productId, variantIndex) {
    return `${productId}__${variantIndex}`;
  }

  function getCartStats() {
    let totalQty = 0;
    let totalAmount = 0;
    state.cart.forEach((line) => {
      totalQty += line.qty;
      totalAmount += line.qty * line.unitPrice;
    });
    return { totalQty, totalAmount };
  }

  function addOrUpdateCart(productId, variantIndex, delta) {
    const product = CATALOG.find((p) => p.id === productId);
    if (!product) return;
    const variant = product.variantes[variantIndex] || product.variantes[0];
    const key = getLineKey(productId, variantIndex);
    const existing = state.cart.get(key);
    const nextQty = (existing ? existing.qty : 0) + delta;

    if (nextQty <= 0) {
      state.cart.delete(key);
    } else {
      state.cart.set(key, {
        key,
        productId: product.id,
        variantIndex,
        productName: product.producto,
        variantType: product.tipo_variante,
        variantName: variant.nombre,
        unitPrice: variant.precio ?? product.precio,
        qty: nextQty
      });
    }

    renderCatalog();
    renderCartIndicators();
    if (!els.orderDrawer.hidden) {
      renderDrawer();
    }
  }

  function getOtherVariantsInCart(productId, currentVariantIndex) {
    const list = [];
    state.cart.forEach((line) => {
      if (line.productId === productId && line.variantIndex !== currentVariantIndex) {
        list.push(`${line.variantName} (${line.qty})`);
      }
    });
    return list;
  }

  /* ---------------- Mensaje por producto ("Me interesa X producto") ---------------- */

  function buildSingleProductInquiryMessage(product, variant) {
    const unitPrice = variant.precio ?? product.precio;
    const business = `${CONFIG.businessName || "Feria de Plásticos"} ${CONFIG.brandName || "MASCARDI"}`.trim();
    return [
      `Hola, me interesa este producto de ${business}:`,
      `- 1 x ${product.producto}, ${product.tipo_variante}: ${variant.nombre} — ${formatARS(unitPrice)} (${product.aclaracion_precio})`,
      "",
      "¿Tienen stock disponible?"
    ].join("\n");
  }

  /* ---------------- Mensaje de pedido completo (formato exacto) ---------------- */

  function buildOrderMessage() {
    const { totalAmount } = getCartStats();
    const lines = [];
    lines.push(`Hola, quiero hacer un pedido. Código: ${state.orderCode}`);
    lines.push("");

    state.cart.forEach((line) => {
      const subtotal = line.qty * line.unitPrice;
      lines.push(
        `- ${line.qty} x ${line.productName}, ${line.variantType}: ${line.variantName}, ${formatARS(line.unitPrice)} c/u = ${formatARS(subtotal)}`
      );
    });

    lines.push("");
    lines.push(`TOTAL: ${formatARS(totalAmount)}`);

    const selectedDelivery = (CONFIG.deliveryOptions || []).find((d) => d.id === state.deliveryId);
    lines.push(`Entrega: ${selectedDelivery ? selectedDelivery.label : "[Elegir entrega]"}`);

    if (selectedDelivery && selectedDelivery.requiresAddress) {
      lines.push(`Dirección: ${state.address.trim() || "[Completar dirección]"}`);
    }

    lines.push(`Pago: ${state.payment}`);

    if (state.customerName.trim()) {
      lines.push(`Nombre: ${state.customerName.trim()}`);
    }

    return lines.join("\n");
  }

  function isOrderReady() {
    if (state.cart.size === 0) return false;
    if (!state.deliveryId) return false;
    const selectedDelivery = (CONFIG.deliveryOptions || []).find((d) => d.id === state.deliveryId);
    if (selectedDelivery && selectedDelivery.requiresAddress && !state.address.trim()) {
      return false;
    }
    return true;
  }

  /* ---------------- Renderizado ---------------- */

  function renderWhatsAppMeta() {
    const wa = getActiveWhatsApp();
    els.activeWaLabel.innerHTML = `${escapeHtml(CONFIG.location || "Formosa")} · WhatsApp <strong>${escapeHtml(wa.display)}</strong>`;
    els.demoBadge.hidden = !wa.isDemo;

    // Botón flotante estático al costado: SIEMPRE mensaje vacío
    const emptyUrl = buildWhatsAppUrl("");
    els.floatingWaBtn.href = emptyUrl;
    els.footerWaLink.href = emptyUrl;
    els.footerWaLink.textContent = wa.display;

    els.realWaDisplay.textContent = `${CONFIG.whatsappDisplay || "3704 515351"} (${CONFIG.whatsappNumber || "5493704515351"})`;
    els.currentWaDisplay.textContent = wa.isDemo ? `${wa.display} (Modo prueba)` : `${wa.display} (Real)`;
  }

  function renderCategories() {
    const categories = ["Todos", ...new Set(CATALOG.map((p) => p.categoria))];
    els.categoryChips.innerHTML = categories.map((cat) => {
      const active = state.activeCategory === cat;
      return `<button type="button" class="chip-btn ${active ? "is-active" : ""}" role="tab" aria-selected="${active}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    }).join("");
  }

  function renderCatalog() {
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = CATALOG.filter((item) => {
      const matchesCat = state.activeCategory === "Todos" || item.categoria === state.activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const haystack = `${item.producto} ${item.descripcion_corta} ${item.categoria} ${item.variantes.map((v) => v.nombre).join(" ")}`.toLowerCase();
      return haystack.includes(query);
    });

    els.catalogEmpty.hidden = filtered.length > 0;
    els.catalogGrid.innerHTML = filtered.map((product) => {
      const selectedIdx = state.selectedVariantByProduct[product.id] || 0;
      const variant = product.variantes[selectedIdx] || product.variantes[0];
      const currentPrice = variant.precio ?? product.precio;
      const key = getLineKey(product.id, selectedIdx);
      const cartLine = state.cart.get(key);
      const otherVariants = getOtherVariantsInCart(product.id, selectedIdx);
      const isPack = /pack/i.test(product.unidad_o_pack);
      const inquiryUrl = buildWhatsAppUrl(buildSingleProductInquiryMessage(product, variant));

      const variantsHtml = product.variantes.map((v, idx) => {
        const selected = idx === selectedIdx;
        const swatch = v.hex
          ? `<span class="variant-swatch" style="background:${escapeHtml(v.hex)}"></span>`
          : "";
        return `
          <button
            type="button"
            class="variant-chip ${selected ? "is-selected" : ""}"
            data-action="select-variant"
            data-product="${escapeHtml(product.id)}"
            data-variant="${idx}"
            aria-pressed="${selected}"
          >
            ${swatch}
            <span>${escapeHtml(v.nombre)}</span>
          </button>
        `;
      }).join("");

      const actionHtml = cartLine
        ? `
          <div class="qty-stepper" aria-label="Cantidad de ${escapeHtml(product.producto)}">
            <button type="button" class="qty-stepper__btn" data-action="dec" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}" aria-label="Quitar uno">−</button>
            <span class="qty-stepper__val">${cartLine.qty} en el pedido</span>
            <button type="button" class="qty-stepper__btn" data-action="inc" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}" aria-label="Sumar uno">+</button>
          </div>
        `
        : `
          <button type="button" class="btn-add" data-action="add" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M10 4v12M4 10h12"/>
            </svg>
            <span>Agregar al pedido</span>
          </button>
        `;

      const otherNoteHtml = otherVariants.length
        ? `<p class="variant-other-note">Ya agregaste otra variante: ${escapeHtml(otherVariants.join(", "))}</p>`
        : "";

      const variantDetailText = variant.detalle ? ` · ${escapeHtml(variant.detalle)}` : "";

      return `
        <article class="product-card" data-product-card="${escapeHtml(product.id)}">
          <div class="product-card__media">
            <div class="product-card__badges">
              <span class="badge-cat">${escapeHtml(product.categoria)}</span>
              <span class="badge-pack ${isPack ? "badge-pack--pack" : ""}">${escapeHtml(product.unidad_o_pack)}</span>
            </div>
            ${renderProductVisual(product, variant)}
          </div>

          <div class="product-card__body">
            <div>
              <h2 class="product-card__title">${escapeHtml(product.producto)}</h2>
              <p class="product-card__desc">${escapeHtml(product.descripcion_corta)}</p>
            </div>

            <div class="price-block">
              <span class="price-block__value">${formatARS(currentPrice)}</span>
              <span class="price-block__unit">${escapeHtml(product.aclaracion_precio)}</span>
            </div>

            <div class="variants-block">
              <div class="variants-block__label">
                <span>${escapeHtml(product.tipo_variante)}: <strong>${escapeHtml(variant.nombre)}</strong>${variantDetailText}</span>
              </div>
              <div class="variants-list">
                ${variantsHtml}
              </div>
              ${otherNoteHtml}
            </div>

            <div class="product-card__actions">
              ${actionHtml}
              <a
                href="${escapeHtml(inquiryUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-wa-interest"
                data-action="direct-interest"
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.82 14.01c-.24.68-1.42 1.31-1.97 1.39-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.95-4.31-5.1-4.51-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.16 1.4Z"/>
                </svg>
                <span>Me interesa este producto</span>
              </a>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderCartIndicators() {
    const { totalQty, totalAmount } = getCartStats();
    const label = totalQty === 1 ? "1 producto" : `${totalQty} productos`;
    els.bottomBarCount.textContent = totalQty === 0 ? "Elegí productos para armar tu pedido" : label;
    els.bottomBarTotal.textContent = formatARS(totalAmount);
    els.openCartBtn.disabled = totalQty === 0;

    els.headerCartCount.textContent = String(totalQty);
    els.headerCartCount.classList.toggle("has-items", totalQty > 0);
  }

  function renderDrawer() {
    const { totalQty, totalAmount } = getCartStats();
    const isEmpty = totalQty === 0;

    els.drawerBodyMain.hidden = false;
    els.drawerSentState.hidden = true;
    els.drawerEmptyState.hidden = !isEmpty;
    els.drawerContent.hidden = isEmpty;

    if (isEmpty) return;

    // Líneas del pedido
    const linesHtml = [];
    state.cart.forEach((line) => {
      const product = CATALOG.find((p) => p.id === line.productId);
      const variant = product ? product.variantes[line.variantIndex] : null;
      const subtotal = line.qty * line.unitPrice;
      const thumb = product ? renderProductVisual(product, variant) : "";

      linesHtml.push(`
        <li class="cart-line">
          <div class="cart-line__thumb">${thumb}</div>
          <div>
            <div class="cart-line__top">
              <div>
                <p class="cart-line__name">${escapeHtml(line.productName)}</p>
                <p class="cart-line__meta">${escapeHtml(line.variantType)}: ${escapeHtml(line.variantName)} · ${formatARS(line.unitPrice)} c/u</p>
              </div>
              <button type="button" class="cart-line__remove" data-drawer-action="remove" data-key="${escapeHtml(line.key)}" aria-label="Eliminar ${escapeHtml(line.productName)}">×</button>
            </div>
            <div class="cart-line__bottom">
              <div class="mini-stepper">
                <button type="button" data-drawer-action="dec" data-key="${escapeHtml(line.key)}" aria-label="Restar uno">−</button>
                <span>${line.qty}</span>
                <button type="button" data-drawer-action="inc" data-key="${escapeHtml(line.key)}" aria-label="Sumar uno">+</button>
              </div>
              <strong class="cart-line__subtotal">${formatARS(subtotal)}</strong>
            </div>
          </div>
        </li>
      `);
    });

    els.cartLines.innerHTML = linesHtml.join("");
    els.drawerTotalAmount.textContent = formatARS(totalAmount);

    // Opciones de entrega (sin preselección)
    els.deliveryOptions.innerHTML = (CONFIG.deliveryOptions || []).map((opt) => {
      const selected = state.deliveryId === opt.id;
      return `
        <button type="button" class="choice-card ${selected ? "is-selected" : ""}" data-delivery="${escapeHtml(opt.id)}" aria-pressed="${selected}">
          <span class="choice-card__radio" aria-hidden="true"></span>
          <div>
            <strong>${escapeHtml(opt.label)}</strong>
            <span>${escapeHtml(opt.hint)}</span>
          </div>
        </button>
      `;
    }).join("");

    const selectedDelivery = (CONFIG.deliveryOptions || []).find((d) => d.id === state.deliveryId);
    els.addressGroup.hidden = !(selectedDelivery && selectedDelivery.requiresAddress);
    els.customerAddress.value = state.address;

    // Medios de pago
    els.paymentOptions.innerHTML = (CONFIG.paymentOptions || []).map((pay) => {
      const selected = state.payment === pay;
      return `<button type="button" class="pill-option ${selected ? "is-selected" : ""}" data-payment="${escapeHtml(pay)}" aria-pressed="${selected}">${escapeHtml(pay)}</button>`;
    }).join("");

    els.customerName.value = state.customerName;
    updatePreviewAndSubmit();
  }

  function updatePreviewAndSubmit() {
    els.orderCodePill.textContent = state.orderCode;
    els.waPreview.textContent = buildOrderMessage();

    const ready = isOrderReady();
    els.sendWhatsappBtn.disabled = !ready;

    if (!state.deliveryId) {
      els.submitHelper.textContent = "Elegí si retirás en el local o pedís envío a domicilio para enviar.";
    } else {
      const selectedDelivery = (CONFIG.deliveryOptions || []).find((d) => d.id === state.deliveryId);
      if (selectedDelivery && selectedDelivery.requiresAddress && !state.address.trim()) {
        els.submitHelper.textContent = "Completá la dirección de entrega para habilitar el botón de WhatsApp.";
      } else {
        const wa = getActiveWhatsApp();
        els.submitHelper.textContent = `Se enviará al WhatsApp ${wa.display}. Revisá el mensaje arriba antes de tocar Enviar.`;
      }
    }
  }

  /* ---------------- Abrir / cerrar paneles ---------------- */

  function openDrawer() {
    renderDrawer();
    els.orderBackdrop.hidden = false;
    els.orderDrawer.hidden = false;
    document.body.style.overflow = "hidden";
    els.closeDrawerBtn.focus();
  }

  function closeDrawer() {
    els.orderBackdrop.hidden = true;
    els.orderDrawer.hidden = true;
    document.body.style.overflow = "";
  }

  function openConfigModal() {
    renderWhatsAppMeta();
    const wa = getActiveWhatsApp();
    els.demoWaInput.value = wa.isDemo ? wa.number : "";
    els.configError.hidden = true;
    els.configBackdrop.hidden = false;
    els.configModal.hidden = false;
    els.demoWaInput.focus();
  }

  function closeConfigModal() {
    els.configBackdrop.hidden = true;
    els.configModal.hidden = true;
  }

  /* ---------------- Eventos ---------------- */

  els.categoryChips.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    renderCategories();
    renderCatalog();
  });

  els.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderCatalog();
  });

  els.resetFiltersBtn.addEventListener("click", () => {
    state.activeCategory = "Todos";
    state.searchQuery = "";
    els.searchInput.value = "";
    renderCategories();
    renderCatalog();
  });

  els.catalogGrid.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    if (action === "direct-interest") return;

    const productId = target.dataset.product;
    const variantIdx = Number(target.dataset.variant);

    if (action === "select-variant") {
      state.selectedVariantByProduct[productId] = variantIdx;
      renderCatalog();
    } else if (action === "add" || action === "inc") {
      addOrUpdateCart(productId, variantIdx, 1);
      if (action === "add") {
        showToast("Agregado al pedido");
      }
    } else if (action === "dec") {
      addOrUpdateCart(productId, variantIdx, -1);
    }
  });

  els.openCartBtn.addEventListener("click", openDrawer);
  els.headerCartBtn.addEventListener("click", openDrawer);
  els.closeDrawerBtn.addEventListener("click", closeDrawer);
  els.orderBackdrop.addEventListener("click", closeDrawer);
  els.drawerBackCatalogBtn.addEventListener("click", closeDrawer);

  els.clearCartBtn.addEventListener("click", () => {
    state.cart.clear();
    state.orderCode = generateOrderCode();
    renderCatalog();
    renderCartIndicators();
    renderDrawer();
    showToast("Pedido vaciado");
  });

  els.cartLines.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-drawer-action]");
    if (!btn) return;
    const action = btn.dataset.drawerAction;
    const line = state.cart.get(btn.dataset.key);
    if (!line) return;

    if (action === "inc") {
      addOrUpdateCart(line.productId, line.variantIndex, 1);
    } else if (action === "dec") {
      addOrUpdateCart(line.productId, line.variantIndex, -1);
    } else if (action === "remove") {
      addOrUpdateCart(line.productId, line.variantIndex, -line.qty);
    }
  });

  els.deliveryOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delivery]");
    if (!btn) return;
    state.deliveryId = btn.dataset.delivery;
    els.deliveryError.hidden = true;
    els.addressError.hidden = true;
    renderDrawer();
    const selectedDelivery = (CONFIG.deliveryOptions || []).find((d) => d.id === state.deliveryId);
    if (selectedDelivery && selectedDelivery.requiresAddress) {
      els.customerAddress.focus();
    }
  });

  els.customerAddress.addEventListener("input", (e) => {
    state.address = e.target.value;
    if (state.address.trim()) {
      els.addressError.hidden = true;
    }
    updatePreviewAndSubmit();
  });

  els.paymentOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-payment]");
    if (!btn) return;
    state.payment = btn.dataset.payment;
    renderDrawer();
  });

  els.customerName.addEventListener("input", (e) => {
    state.customerName = e.target.value;
    updatePreviewAndSubmit();
  });

  els.sendWhatsappBtn.addEventListener("click", () => {
    if (!state.deliveryId) {
      els.deliveryError.hidden = false;
      return;
    }
    const selectedDelivery = (CONFIG.deliveryOptions || []).find((d) => d.id === state.deliveryId);
    if (selectedDelivery && selectedDelivery.requiresAddress && !state.address.trim()) {
      els.addressError.hidden = false;
      els.customerAddress.focus();
      return;
    }

    const message = buildOrderMessage();
    const url = buildWhatsAppUrl(message);
    state.lastSentMessage = message;
    state.lastSentUrl = url;

    window.open(url, "_blank", "noopener,noreferrer");

    const wa = getActiveWhatsApp();
    els.sentOrderCode.textContent = state.orderCode;
    els.sentWaNumber.textContent = wa.display;
    els.reopenWaLink.href = url;

    els.drawerBodyMain.hidden = true;
    els.drawerSentState.hidden = false;
  });

  els.copyOrderBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.lastSentMessage || buildOrderMessage());
      showToast("Mensaje copiado");
    } catch (_) {
      showToast("No se pudo copiar automáticamente");
    }
  });

  els.editOrderBtn.addEventListener("click", () => {
    els.drawerSentState.hidden = true;
    els.drawerBodyMain.hidden = false;
  });

  els.newOrderBtn.addEventListener("click", () => {
    state.cart.clear();
    state.deliveryId = "";
    state.address = "";
    state.orderCode = generateOrderCode();
    renderCatalog();
    renderCartIndicators();
    closeDrawer();
    showToast("Listo para un nuevo pedido");
  });

  // Modal de configuración WhatsApp (localStorage)
  els.openConfigBtn.addEventListener("click", openConfigModal);
  els.closeConfigBtn.addEventListener("click", closeConfigModal);
  els.configBackdrop.addEventListener("click", closeConfigModal);

  els.configForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleaned = sanitizePhone(els.demoWaInput.value);
    if (cleaned.length < 10) {
      els.configError.hidden = false;
      return;
    }
    const key = CONFIG.demoStorageKey || "mascardi_whatsapp_override";
    try {
      localStorage.setItem(key, cleaned);
    } catch (_) {
      // ignore
    }
    renderWhatsAppMeta();
    renderCatalog();
    if (!els.orderDrawer.hidden) {
      updatePreviewAndSubmit();
    }
    closeConfigModal();
    showToast(`WhatsApp de prueba activo: ${cleaned}`);
  });

  els.restoreWaBtn.addEventListener("click", () => {
    const key = CONFIG.demoStorageKey || "mascardi_whatsapp_override";
    try {
      localStorage.removeItem(key);
    } catch (_) {
      // ignore
    }
    renderWhatsAppMeta();
    renderCatalog();
    if (!els.orderDrawer.hidden) {
      updatePreviewAndSubmit();
    }
    closeConfigModal();
    showToast(`Número real restaurado (${CONFIG.whatsappDisplay || "3704 515351"})`);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.configModal.hidden) closeConfigModal();
      else if (!els.orderDrawer.hidden) closeDrawer();
    }
  });

  // Inicialización
  renderWhatsAppMeta();
  renderCategories();
  renderCatalog();
  renderCartIndicators();
})();
