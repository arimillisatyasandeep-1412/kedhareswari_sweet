// ==========================================================================
// KEDHARESWARI SWEET SHOP - MASTER APPLICATION LOGIC
// Shop Phone: 9154799444 / 7386132183
// Address: మొక్క రవి చెట్టు సెంటర్, వేట్లపాలెం 533434, సామర్లకోట మండలం, కాకినాడ జిల్లా
// (Mokka Ravi Chettu Center, Vetlapalem 533434, Samarlakota, Kakinada)
// ==========================================================================

const SHOP_CONFIG = {
  phone: "919154799444",
  secondaryPhone: "917386132183",
  shopName: "Kedhareswari Sweet Shop",
  shopTeluguName: "కేదారేశ్వరి స్వీట్ షాప్",
  ordersStorageKey: "kedhareswari_orders_v1",
  ordersChannelName: "kedhareswari_orders_channel",
  googleMapsUrl: "https://www.google.com/maps/place/kedhareswari+sweet+shop/@17.0249875,82.1353933,18.72z/data=!4m15!1m8!3m7!1s0x3a3786a3bd8928b1:0x70240b09a8e752f6!2sVetlapalem,+Andhra+Pradesh!3b1!8m2!3d17.0226875!4d82.1305609!16s%2Fg%2F1tf0p0tz!3m5!1s0x3a3787232f708871:0x7f474f4b337470ff!8m2!3d17.0241378!4d82.136383!16s%2Fg%2F11zxndvkbv?entry=ttu&g_ep=EgoyMDI2MDkxMy4wIKXMDSoASAFQAw%3D%3D",
  freeDeliveryMaxKm: 15,
  flatDeliveryCharge: 50
};

function getDeliveryCharge(isDelivery, distance) {
  if (!isDelivery) return 0;
  const dist = parseFloat(distance) || 0;
  return dist > SHOP_CONFIG.freeDeliveryMaxKm ? SHOP_CONFIG.flatDeliveryCharge : 0;
}

// ==========================================================================
// 27 AUTHENTIC ITEMS FROM OFFICIAL MENU CARD
// ==========================================================================
const PRODUCTS = [
  {
    id: 1,
    name: "Pootharekulu (Paper Sweet)",
    nameTe: "పూతరేకులు",
    price: 750,
    category: "ghee",
    art: "📜",
    badge: "👑 Royal Special",
    image: "images/putharekulu.jpg",
    desc: "World-famous delicate paper-thin rice starch wafers layered with pure ghee, sugar/jaggery, and dry fruits."
  },
  {
    id: 2,
    name: "Cashew Acchu",
    nameTe: "జీడిపప్పు అచ్చు",
    price: 850,
    category: "ghee",
    art: "🥜",
    badge: "⭐ Premium Special",
    image: "images/cashew-acchu.jpg",
    desc: "Rich cashew nut slab made with roasted whole cashews and golden pure ghee."
  },
  {
    id: 3,
    name: "Bellam Mithai Undalu",
    nameTe: "బెల్లం మిఠాయి ఉండలు",
    price: 250,
    category: "bellam",
    art: "🟤",
    badge: "Traditional",
    image: "images/bellam-mithai-undalu.jpg",
    desc: "Classic crunchy sweet balls prepared with pure organic jaggery syrup."
  },
  {
    id: 4,
    name: "Bellam Mithai Acchu",
    nameTe: "బెల్లం మిఠాయి అచ్చు",
    price: 250,
    category: "bellam",
    art: "🧇",
    badge: "Traditional",
    image: "images/bellam-mithai-acchu.jpg",
    desc: "Crispy sweet jaggery chikki slab handcrafted with traditional village recipe."
  },
  {
    id: 5,
    name: "Panchadara Mithai",
    nameTe: "పంచదార మిఠాయి",
    price: 250,
    category: "syrup",
    art: "⚪",
    badge: "Crispy Sweet",
    image: "images/panchadara-mithai.jpg",
    desc: "Traditional crystalline sugar-glazed crunchy festive sweet bites."
  },
  {
    id: 6,
    name: "Gavvalu Acchu",
    nameTe: "గవ్వలు అచ్చు",
    price: 250,
    category: "bellam",
    art: "🐚",
    badge: "Festive Special",
    image: "images/gavvalu-acchu.jpg",
    desc: "Shell-shaped crunchy flour treats bound in aromatic jaggery syrup slab."
  },
  {
    id: 7,
    name: "Verusenaga Acchu",
    nameTe: "వేరుశనగ అచ్చు",
    price: 280,
    category: "bellam",
    art: "🥜",
    badge: "High Energy",
    image: "images/verusenaga-acchu.jpg",
    desc: "Healthy peanut chikki slab loaded with roasted peanuts and jaggery."
  },
  {
    id: 8,
    name: "Palakova",
    nameTe: "పాలకోవా",
    price: 550,
    category: "ghee",
    art: "🥛",
    badge: "Pure Milk",
    image: "images/palakova.jpg",
    desc: "Traditional slow-simmered whole milk fudge with rich aromatic cardamom."
  },
  {
    id: 9,
    name: "Kova Kajjikayalu",
    nameTe: "కోవా కజ్జికాయలు",
    price: 500,
    category: "ghee",
    art: "🥟",
    badge: "Festive Delight",
    image: "images/kova-kajjikayalu.jpg",
    desc: "Crispy pastry pockets filled with delicious sweet mawa and dry fruits."
  },
  {
    id: 10,
    name: "Tokkudu Laddu",
    nameTe: "తొక్కుడు లడ్డు",
    price: 250,
    category: "ghee",
    art: "🟡",
    badge: "Bandar Style",
    image: "images/tokkudu-laddu.jpg",
    desc: "Famous smooth melt-in-mouth pounded laddu infused with desi ghee."
  },
  {
    id: 11,
    name: "Ariselu",
    nameTe: "అరిసెలు",
    price: 300,
    category: "bellam",
    art: "🫓",
    badge: "🌾 Sankranti Special",
    image: "images/ariselu.jpg",
    desc: "Traditional festive delicacy made with freshly pounded rice flour, jaggery and sesame."
  },
  {
    id: 12,
    name: "Kakinada Kaja",
    nameTe: "కాజా",
    price: 220,
    category: "syrup",
    art: "🍯",
    badge: "Famous Juicy",
    image: "images/kakinada-kaja.jpg",
    desc: "Legendary Godavari layered crisp sweet soaked in fragrant sugar syrup."
  },
  {
    id: 13,
    name: "Jaangri",
    nameTe: "జాంగ్రీ",
    price: 220,
    category: "syrup",
    art: "🌸",
    badge: "Juicy Swirl",
    image: "images/jaangri.jpg",
    desc: "Floral-shaped juicy urad dal sweet bathed in saffron sugar nectar."
  },
  {
    id: 14,
    name: "Panthuva",
    nameTe: "పంతువ",
    price: 350,
    category: "syrup",
    art: "🟤",
    badge: "Melt In Mouth",
    image: "images/panthuva.jpg",
    desc: "Soft fried mawa dumplings soaked in rich cardamom infused sugar syrup."
  },
  {
    id: 15,
    name: "Gulab Jamun",
    nameTe: "గులాబ్ జామ్",
    price: 280,
    category: "syrup",
    art: "🍡",
    badge: "All-Time Favorite",
    image: "images/gulab-jamun.jpg",
    desc: "Classic soft golden mawa balls soaked in rose & cardamom sugar syrup."
  },
  {
    id: 16,
    name: "Sunnundalu",
    nameTe: "సున్నుండలు",
    price: 400,
    category: "ghee",
    art: "🟡",
    badge: "✨ Pure Ghee Special",
    image: "images/sunnundalu.jpg",
    desc: "Wholesome roasted urad dal & pure ghee energy laddus with sugar/bellam."
  },
  {
    id: 17,
    name: "Gori Mithilu",
    nameTe: "గోరిమిఠీలు",
    price: 250,
    category: "syrup",
    art: "🥖",
    badge: "Crisp & Glazed",
    image: "images/gori-mithilu.jpg",
    desc: "Finger-shaped crisp festive sweet bites with a subtle sugar glaze."
  },
  {
    id: 18,
    name: "Mysore Pak",
    nameTe: "మైసూర్ పాక్",
    price: 250,
    category: "ghee",
    art: "🧈",
    badge: "Royal Ghee",
    image: "images/mysore-pak.jpg",
    desc: "Aromatic chickpea flour delicacy rich with pure desi ghee and melt-in-mouth texture."
  },
  {
    id: 19,
    name: "Kalakhand",
    nameTe: "కళాఖండ్",
    price: 550,
    category: "ghee",
    art: "🍰",
    badge: "🥛 Fresh Mawa",
    image: "images/kalakhand.jpg",
    desc: "Delicate grainy sweet milk cake garnished with cardamom and nuts."
  },
  {
    id: 20,
    name: "Paakam Kajjikayalu",
    nameTe: "పాకం కజ్జికాయలు",
    price: 350,
    category: "syrup",
    art: "🥟",
    badge: "Syrup Stuffed",
    image: "images/paakam-kajjikayalu.jpg",
    desc: "Fried sweet pastries filled with coconut stuffing and soaked in syrup."
  },
  {
    id: 21,
    name: "Karapu Poosa",
    nameTe: "కారపు పూస",
    price: 250,
    category: "savouries",
    art: "🌶️",
    badge: "Crispy Sev",
    image: "images/karapu-poosa.jpg",
    desc: "Golden crisp savory chickpea flour noodles seasoned with ajwain and chilli."
  },
  {
    id: 22,
    name: "Karapu Boondi",
    nameTe: "కారపు బూంది",
    price: 250,
    category: "savouries",
    art: "🔥",
    badge: "Spicy & Crunchy",
    image: "images/karapu-boondi.jpg",
    desc: "Crunchy spicy boondi tossed with fried curry leaves, garlic, and roasted peanuts."
  },
  {
    id: 23,
    name: "Special Mixture",
    nameTe: "మిక్చర్",
    price: 250,
    category: "savouries",
    art: "🥜",
    badge: "⭐ Top Seller",
    image: "images/special-mixture.jpg",
    desc: "Special Andhra crunchy mixture of boondi, sev, ribbon pakoda, nuts, and spices."
  },
  {
    id: 24,
    name: "Jantikalu",
    nameTe: "జంతికలు",
    price: 250,
    category: "savouries",
    art: "🌀",
    badge: "Murukku Crunch",
    image: "images/jantikalu.jpg",
    desc: "Traditional rice flour spiral murukku infused with white sesame and cumin."
  },
  {
    id: 25,
    name: "Bobbatlu",
    nameTe: "బొబ్బట్లు",
    price: 250,
    category: "bellam",
    art: "🥞",
    badge: "Ugadi Special",
    image: "images/bobbatlu.jpg",
    desc: "Soft traditional sweet stuffed flatbread with chana dal, jaggery, and cardamom."
  },
  {
    id: 26,
    name: "Challaguttulu",
    nameTe: "చల్లిగుత్తులు",
    price: 250,
    category: "savouries",
    art: "🌸",
    badge: "Rose Cookies",
    image: "images/challaguttulu.jpg",
    desc: "Delicate waffle-crisp flower shaped cookies with a light sweetness and crunch."
  },
  {
    id: 27,
    name: "Pappu Chekkalu",
    nameTe: "పప్పు చెక్కలు",
    price: 250,
    category: "savouries",
    art: "🍘",
    badge: "Rice Crackers",
    image: "images/pappu-chekkalu.jpg",
    desc: "Crispy rice flour savoury patties loaded with chana dal, ginger, and curry leaves."
  },
  {
    id: 28,
    name: "Chegodilu",
    nameTe: "చేగోడీలు",
    price: 250,
    category: "savouries",
    art: "⭕",
    badge: "Crunchy Rings",
    image: "images/chegodilu.jpg",
    desc: "Classic ring-shaped crunchy savory snacks made with moong dal and spices."
  },
  {
    id: 29,
    name: "Half Moon Biscuits",
    nameTe: "హాఫ్ మూన్ బిస్కెట్స్",
    price: 180,
    category: "savouries",
    art: "🌙",
    badge: "🔥 Hot & Crispy Special",
    image: "images/half-moon-biscuits.jpg",
    desc: "Crispy crescent moon shaped spiced savoury bites seasoned with red chilli and aromatic spices."
  },
  {
    id: 30,
    name: "Diamond Cova (Kaju Katli)",
    nameTe: "డైమండ్ కోవా",
    price: 550,
    category: "ghee",
    art: "💎",
    badge: "Royal Sweet",
    image: "images/diamond-cova.jpg",
    desc: "Exquisite diamond-shaped cashew mawa fudge decorated with edible silver leaf."
  },
  {
    id: 31,
    name: "Motichoor Laddu",
    nameTe: "మోతీచూర్ లడ్డు",
    price: 260,
    category: "ghee",
    art: "🟡",
    badge: "Pure Ghee Special",
    image: "images/motichor-laddu.jpg",
    desc: "Tiny melt-in-mouth golden gram flour pearls bound in saffron syrup and pure desi ghee."
  },
  {
    id: 32,
    name: "Rasagulla",
    nameTe: "రసగుల్లా",
    price: 320,
    category: "syrup",
    art: "⚪",
    badge: "Spongy Juicy",
    image: "images/rasagulla.jpg",
    desc: "Spongy soft cottage cheese balls gently poached in light rose and cardamom sugar syrup."
  }
];

// ==========================================================================
// STATE MANAGEMENT
// ==========================================================================
let cart = []; // [{ id, weightKg, qty }]
let currentCategory = "all";
let searchQuery = "";
let selectedPackagingCost = 0;
let lastPlacedOrder = null;

const ordersChannel = typeof BroadcastChannel !== "undefined"
  ? new BroadcastChannel(SHOP_CONFIG.ordersChannelName)
  : null;

// Format Currency
function formatMoney(amount) {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  renderMenu();
  setupEventListeners();
  setupNavigation();
  initFormDefaults();
  updateCartUI();
  syncCartToForm();
  updateCalculations();
  updateNavPendingBadge();
});

window.addEventListener("storage", (e) => {
  if (e.key === SHOP_CONFIG.ordersStorageKey) {
    updateNavPendingBadge();
  }
});

if (ordersChannel) {
  ordersChannel.addEventListener("message", () => updateNavPendingBadge());
}

function loadStoredOrders() {
  try {
    const raw = localStorage.getItem(SHOP_CONFIG.ordersStorageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredOrders(orders) {
  localStorage.setItem(SHOP_CONFIG.ordersStorageKey, JSON.stringify(orders));
  if (ordersChannel) {
    ordersChannel.postMessage({ type: "orders_updated", at: Date.now() });
  }
}

function updateNavPendingBadge() {
  const badge = document.getElementById("navPendingCount");
  if (!badge) return;
  const orders = loadStoredOrders();
  const pendingCount = orders.filter(o => o.status === "Pending").length;
  if (pendingCount > 0) {
    badge.textContent = pendingCount;
    badge.style.display = "inline-flex";
  } else {
    badge.style.display = "none";
  }
}

function getPackagingLabel(cost) {
  if (cost >= 100) return "Royal Wedding Sweet Tin";
  if (cost >= 50) return "Premium Gift Box";
  return "Standard Sweet Box";
}

// Setup Default Dates & Inputs
function initFormDefaults() {
  const eventDateInput = document.getElementById("eventDate");
  const today = new Date();
  eventDateInput.min = today.toISOString().split("T")[0];
  
  // Set default to today or tomorrow
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  eventDateInput.value = tomorrow.toISOString().split("T")[0];
}

// ==========================================================================
// MENU RENDERING & FILTERING
// ==========================================================================
function renderMenu() {
  const menuGrid = document.getElementById("menuGrid");
  if (!menuGrid) return;

  const countAllElem = document.getElementById("countAll");
  if (countAllElem) {
    countAllElem.textContent = PRODUCTS.length;
  }

  const filtered = PRODUCTS.filter(prod => {
    const matchCategory = currentCategory === "all" || prod.category === currentCategory;
    const matchSearch = searchQuery === "" || 
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.nameTe.includes(searchQuery) ||
      prod.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.badge.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    menuGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px 20px;">
        <div style="font-size: 3rem;">🔍</div>
        <h3 style="color: var(--primary-burgundy); margin: 10px 0;">No matching items found</h3>
        <p style="color: var(--text-muted);">Try searching with another keyword like "kaja", "laddu", or "mixture".</p>
      </div>
    `;
    return;
  }

  menuGrid.innerHTML = filtered.map(prod => {
    const slug = prod.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const customPhoto = prod.image || `images/${slug}.jpg`;
    
    return `
      <article class="product-card" data-id="${prod.id}">
        <span class="product-badge">${prod.badge}</span>
        
        <div class="product-image-container">
          <img src="${customPhoto}" alt="${prod.name} - ${prod.nameTe}" class="product-photo-img" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="product-art" style="display:none;">${prod.art}</div>
        </div>

        <div class="product-body">
          <h3 class="product-telugu-name">${prod.nameTe}</h3>
          <div class="product-english-name">${prod.name}</div>
          <p class="product-desc">${prod.desc}</p>
          
          <div class="product-price-row">
            <span class="price-val">${formatMoney(prod.price)}</span>
            <span class="price-unit">/ 1 kg</span>
          </div>

          <div class="weight-selector-pills" id="weights-${prod.id}">
            <button type="button" class="weight-pill-btn" data-weight="0.25" data-prod="${prod.id}">250g (${formatMoney(prod.price * 0.25)})</button>
            <button type="button" class="weight-pill-btn" data-weight="0.5" data-prod="${prod.id}">500g (${formatMoney(prod.price * 0.5)})</button>
            <button type="button" class="weight-pill-btn active" data-weight="1" data-prod="${prod.id}">1 kg (${formatMoney(prod.price)})</button>
          </div>

          <button class="add-to-cart-btn" data-add-id="${prod.id}">
            <span>🛒 + Add to Cart</span>
          </button>
        </div>
      </article>
    `;
  }).join("");

  // Attach card event listeners
  menuGrid.querySelectorAll(".weight-pill-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const prodId = btn.dataset.prod;
      const parent = document.getElementById(`weights-${prodId}`);
      parent.querySelectorAll(".weight-pill-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  menuGrid.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const prodId = parseInt(btn.dataset.addId);
      const parent = document.getElementById(`weights-${prodId}`);
      const activeWeightBtn = parent ? parent.querySelector(".weight-pill-btn.active") : null;
      const weight = activeWeightBtn ? parseFloat(activeWeightBtn.dataset.weight) : 1;
      
      addToCart(prodId, weight);
    });
  });
}

// ==========================================================================
// CART & DRAWER MANAGEMENT
// ==========================================================================
function addToCart(productId, weightKg = 1) {
  const prod = PRODUCTS.find(p => p.id === productId);
  if (!prod) return;

  const existing = cart.find(item => item.id === productId && item.weightKg === weightKg);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, weightKg: weightKg, qty: 1 });
  }

  showToast(`Added ${weightKg >= 1 ? weightKg + 'kg' : (weightKg * 1000) + 'g'} ${prod.name} (${prod.nameTe}) to Cart! 🍬`);
  updateCartUI();
  syncCartToForm();
  updateCalculations();
}

function updateCartQty(index, change) {
  if (cart[index]) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
  }
  updateCartUI();
  syncCartToForm();
  updateCalculations();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
  syncCartToForm();
  updateCalculations();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  let totalSubtotal = 0;

  cart.forEach(item => {
    const prod = PRODUCTS.find(p => p.id === item.id);
    if (prod) {
      totalSubtotal += (prod.price * item.weightKg * item.qty);
    }
  });

  // Header & Floating Counter
  document.getElementById("cartCount").textContent = totalCount;
  document.getElementById("headerCartTotal").textContent = formatMoney(totalSubtotal);
  document.getElementById("floatCount").textContent = totalCount;
  document.getElementById("floatTotal").textContent = formatMoney(totalSubtotal);
  document.getElementById("drawerItemCount").textContent = `${totalCount} item${totalCount !== 1 ? 's' : ''}`;
  document.getElementById("drawerSubtotal").textContent = formatMoney(totalSubtotal);

  // Toggle Floating Cart Bar visibility
  const floatingBar = document.getElementById("floatingCartBar");
  if (totalCount > 0) {
    floatingBar.classList.add("visible");
  } else {
    floatingBar.classList.remove("visible");
  }

  // Drawer Items
  const drawerBody = document.getElementById("cartDrawerBody");
  const emptyState = document.getElementById("emptyCartState");

  if (cart.length === 0) {
    if (emptyState) emptyState.style.display = "flex";
    // remove item nodes except empty state
    const itemNodes = drawerBody.querySelectorAll(".drawer-cart-item");
    itemNodes.forEach(node => node.remove());
  } else {
    if (emptyState) emptyState.style.display = "none";
    const itemHtml = cart.map((item, idx) => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      if (!prod) return "";
      const itemPrice = prod.price * item.weightKg * item.qty;
      const weightLabel = item.weightKg >= 1 ? `${item.weightKg} kg` : `${item.weightKg * 1000}g`;

      const prodSlug = prod.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const thumbPhoto = prod.image || `images/${prodSlug}.jpg`;
      return `
        <div class="drawer-cart-item">
          <div class="drawer-item-img-wrap">
            <img src="${thumbPhoto}" alt="${prod.name}" class="drawer-item-thumb" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="drawer-item-art" style="display:none;">${prod.art}</div>
          </div>
          <div class="drawer-item-info">
            <b>${prod.name}</b>
            <small>${prod.nameTe} • ${weightLabel}</small>
          </div>
          <div class="drawer-item-controls">
            <div class="drawer-item-price">${formatMoney(itemPrice)}</div>
            <div class="qty-control-group">
              <button class="qty-btn" onclick="updateCartQty(${idx}, -1)">-</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" onclick="updateCartQty(${idx}, 1)">+</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    drawerBody.innerHTML = itemHtml;
  }
}

// Sync Cart items directly into the Booking Section Item Rows
function syncCartToForm() {
  const container = document.getElementById("dynamicOrderItemsList");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 15px;">No items added yet. Click "+ Add Item" or choose from the menu.</div>`;
    return;
  }

  container.innerHTML = "";
  cart.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "order-row-item";
    
    const prodOptions = PRODUCTS.map(p => `
      <option value="${p.id}" ${p.id === item.id ? "selected" : ""}>${p.name} (${p.nameTe}) - ${formatMoney(p.price)}/kg</option>
    `).join("");

    const currentProd = PRODUCTS.find(p => p.id === item.id) || PRODUCTS[0];
    const itemTotalPrice = currentProd.price * item.weightKg * item.qty;

    row.innerHTML = `
      <select class="form-row-select" data-index="${idx}">
        ${prodOptions}
      </select>
      <input type="number" class="form-row-qty" data-index="${idx}" min="0.25" step="0.25" value="${item.weightKg * item.qty}">
      <span class="row-calc-price">${formatMoney(itemTotalPrice)}</span>
      <button type="button" class="row-delete-btn" data-index="${idx}" title="Remove Item">&times;</button>
    `;

    container.appendChild(row);

    // Event listeners
    row.querySelector(".form-row-select").addEventListener("change", (e) => {
      const newId = parseInt(e.target.value);
      cart[idx].id = newId;
      updateCartUI();
      syncCartToForm();
      updateCalculations();
    });

    row.querySelector(".form-row-qty").addEventListener("input", (e) => {
      const totalWeight = parseFloat(e.target.value) || 0.25;
      cart[idx].weightKg = totalWeight;
      cart[idx].qty = 1;
      updateCartUI();
      updateCalculations();
    });

    row.querySelector(".row-delete-btn").addEventListener("click", () => {
      removeFromCart(idx);
    });
  });
}

function addFormItemRow(productId = 0, weightKg = 1) {
  const prod = PRODUCTS[productId] || PRODUCTS[0];
  addToCart(prod.id, weightKg);
}

// ==========================================================================
// CALCULATIONS (DELIVERY, PACKAGING & TOTALS)
// ==========================================================================
function updateCalculations() {
  let subtotal = 0;
  let totalItemsCount = 0;

  cart.forEach(item => {
    const prod = PRODUCTS.find(p => p.id === item.id);
    if (prod) {
      const weight = item.weightKg * item.qty;
      subtotal += prod.price * weight;
      totalItemsCount += item.qty;
    }
  });

  const fulfilmentType = document.getElementById("fulfilmentType").value;
  const isDelivery = fulfilmentType === "delivery";
  const distance = Math.max(0, parseFloat(document.getElementById("travelDistance").value) || 0);
  
  // Travelling / Delivery Charge calculation
  let travelCharge = getDeliveryCharge(isDelivery, distance);

  // Packaging selection
  const packagingRadios = document.querySelectorAll('input[name="packaging"]');
  packagingRadios.forEach(radio => {
    if (radio.checked) {
      selectedPackagingCost = parseFloat(radio.value) || 0;
    }
  });

  // Grand Total
  const grandTotal = subtotal > 0 ? (subtotal + travelCharge + selectedPackagingCost) : 0;

  // UI Updates
  document.getElementById("totalItemsCountLabel").textContent = totalItemsCount;
  document.getElementById("billSubtotal").textContent = formatMoney(subtotal);
  document.getElementById("billDistanceLabel").textContent = isDelivery ? `${distance} km` : "Pickup";
  document.getElementById("billTravelCharge").textContent = isDelivery
    ? (travelCharge > 0 ? formatMoney(travelCharge) : "₹0 (Free)")
    : "₹0 (Free)";
  document.getElementById("billPackaging").textContent = selectedPackagingCost > 0 ? formatMoney(selectedPackagingCost) : "₹0 (Free)";
  document.getElementById("billGrandTotal").textContent = formatMoney(grandTotal);
}

// ==========================================================================
// DIRECT ORDER SUBMISSION (SENT TO ADMIN DASHBOARD)
// ==========================================================================
function generateOrderId() {
  const year = new Date().getFullYear();
  const existing = loadStoredOrders();
  const existingIds = new Set(existing.map(o => o.id));
  let id = "";
  do {
    id = `KSS-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (existingIds.has(id));
  return id;
}

function buildOrderFromForm(orderId) {
  const custName = document.getElementById("custName").value.trim();
  const custPhone = document.getElementById("custPhone").value.trim();
  const eventDate = document.getElementById("eventDate").value;
  const timeSlot = document.getElementById("timeSlot").value;
  const occasion = document.getElementById("occasionType").value;
  const fulfilment = document.getElementById("fulfilmentType").value;
  const isDelivery = fulfilment === "delivery";
  const deliveryAddress = document.getElementById("deliveryAddress").value.trim();
  const distance = isDelivery ? Math.max(0, parseFloat(document.getElementById("travelDistance").value) || 0) : 0;
  const specialInstructions = document.getElementById("specialInstructions").value.trim();

  let subtotal = 0;
  const items = cart.map(item => {
    const prod = PRODUCTS.find(p => p.id === item.id);
    if (!prod) return null;
    const weightKg = parseFloat((item.weightKg * item.qty).toFixed(3));
    const lineTotal = Math.round(prod.price * weightKg);
    subtotal += lineTotal;
    return {
      id: prod.id,
      name: prod.name,
      nameTe: prod.nameTe,
      pricePerKg: prod.price,
      weightKg,
      lineTotal
    };
  }).filter(Boolean);

  const travelCharge = getDeliveryCharge(isDelivery, distance);
  const packagingCost = selectedPackagingCost;
  const grandTotal = subtotal + travelCharge + packagingCost;

  return {
    id: orderId || generateOrderId(),
    createdAt: new Date().toISOString(),
    status: "Pending",
    customer: {
      name: custName,
      phone: custPhone
    },
    eventDate,
    timeSlot,
    occasion,
    fulfilment,
    distance,
    deliveryAddress: isDelivery ? deliveryAddress : "Self Pickup — Vetlapalem Shop",
    specialInstructions,
    items,
    subtotal,
    travelCharge,
    packagingCost,
    packagingLabel: getPackagingLabel(packagingCost),
    grandTotal,
    adminNotes: ""
  };
}

function placeDirectOrder() {
  const custName = document.getElementById("custName").value.trim();
  const custPhoneRaw = document.getElementById("custPhone").value.trim();
  const custPhone = custPhoneRaw.replace(/\D/g, "");
  const eventDate = document.getElementById("eventDate").value;
  const fulfilment = document.getElementById("fulfilmentType").value;
  const address = document.getElementById("deliveryAddress").value.trim();

  if (cart.length === 0) {
    showToast("⚠️ Your cart is empty! Please add sweets to your order first.");
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (!custName) {
    showToast("⚠️ Please enter Customer Name.");
    document.getElementById("custName").focus();
    return;
  }
  if (custPhone.length < 10) {
    showToast("⚠️ Please enter a valid 10-digit mobile number.");
    document.getElementById("custPhone").focus();
    return;
  }
  if (!eventDate) {
    showToast("⚠️ Please choose an order / delivery date.");
    document.getElementById("eventDate").focus();
    return;
  }
  if (fulfilment === "delivery" && !address) {
    showToast("⚠️ Please enter your complete delivery address.");
    document.getElementById("deliveryAddress").focus();
    return;
  }

  const order = buildOrderFromForm();
  order.customer.phone = custPhone.slice(-10);

  const orders = loadStoredOrders();
  orders.unshift(order);
  saveStoredOrders(orders);
  lastPlacedOrder = order;

  // Close receipt modal if open
  document.getElementById("billReceiptModal")?.classList.remove("open");

  // Reset cart & notes (keep contact details out of the way cleanly)
  cart = [];
  document.getElementById("specialInstructions").value = "";
  document.getElementById("deliveryAddress").value = "";
  updateCartUI();
  syncCartToForm();
  updateCalculations();
  updateNavPendingBadge();

  openOrderSuccessModal(order);
  showToast(`Order ${order.id} placed successfully! ✅`);
}

function openOrderSuccessModal(order) {
  const modal = document.getElementById("orderSuccessModal");
  if (!modal || !order) return;

  document.getElementById("successOrderId").textContent = order.id;

  const totalItems = order.items.length;
  const fulfilmentText = order.fulfilment === "delivery"
    ? `Door Delivery (${order.distance} km)`
    : "Self Pickup (Shop)";

  document.getElementById("successSummaryDetails").innerHTML = `
    <div><span>Customer</span><b>${escapeHtml(order.customer.name)}</b></div>
    <div><span>Phone</span><b>+91 ${escapeHtml(order.customer.phone)}</b></div>
    <div><span>Date & Slot</span><b>${escapeHtml(order.eventDate)} • ${escapeHtml(order.timeSlot)}</b></div>
    <div><span>Mode</span><b>${escapeHtml(fulfilmentText)}</b></div>
    <div><span>Items</span><b>${totalItems} item${totalItems !== 1 ? "s" : ""}</b></div>
    <div class="success-total-row"><span>Total Amount</span><b>${formatMoney(order.grandTotal)}</b></div>
  `;

  modal.classList.add("open");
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

// ==========================================================================
// OPTIONAL WHATSAPP ORDER COPY FORMATTER
// ==========================================================================
function generateWhatsAppMessage(order) {
  const isDelivery = order.fulfilment === "delivery";
  const itemLines = order.items.map((item, i) => {
    const weightStr = item.weightKg >= 1 ? `${item.weightKg} kg` : `${Math.round(item.weightKg * 1000)}g`;
    return `${i + 1}. *${item.name}* (${item.nameTe})\n   └ Weight: ${weightStr} × ₹${item.pricePerKg}/kg = ${formatMoney(item.lineTotal)}`;
  }).join("\n");

  return (
`👑 *KEDHARESWARI SWEET SHOP - DIRECT ORDER*
_కేదారేశ్వరి స్వీట్ షాప్, మొక్క రవి చెట్టు సెంటర్, వేట్లపాలెం_
━━━━━━━━━━━━━━━━━━━━━
🆔 *Order ID:* ${order.id}
👤 *Customer Name:* ${order.customer.name}
📞 *Mobile Number:* ${order.customer.phone}
📅 *Event/Delivery Date:* ${order.eventDate}
⏰ *Preferred Time:* ${order.timeSlot}
🎉 *Occasion:* ${order.occasion}
🛵 *Fulfilment Mode:* ${isDelivery ? `Door Delivery (${order.distance} km)` : "🏪 Self Pickup (Vetlapalem Shop)"}
${isDelivery ? `📍 *Delivery Address:* ${order.deliveryAddress}\n` : ""}━━━━━━━━━━━━━━━━━━━━━
📦 *ORDERED ITEMS:*
${itemLines}

━━━━━━━━━━━━━━━━━━━━━
💰 *BILL BREAKDOWN:*
• Items Subtotal: ${formatMoney(order.subtotal)}
• Travelling/Delivery Charge: ${isDelivery ? (order.travelCharge > 0 ? formatMoney(order.travelCharge) : "₹0 (Free)") : "₹0 (Shop Pickup)"}
• Packaging: ${order.packagingCost > 0 ? `${order.packagingLabel} (${formatMoney(order.packagingCost)})` : "Standard Box (Free)"}
🌟 *GRAND TOTAL:* ${formatMoney(order.grandTotal)}
${order.specialInstructions ? `📝 *Special Notes:* ${order.specialInstructions}\n` : ""}━━━━━━━━━━━━━━━━━━━━━
_Please confirm my order. Thank you!_`
  );
}

function sendOrderCopyToWhatsApp(order) {
  if (!order) return;
  const message = generateWhatsAppMessage(order);
  const url = `https://wa.me/${SHOP_CONFIG.phone}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

// ==========================================================================
// RECEIPT / ORDER SLIP MODAL LOGIC
// ==========================================================================
function openReceiptModal(orderData = null) {
  const order = orderData || buildOrderFromForm();
  const isDelivery = order.fulfilment === "delivery";

  const itemsContainer = document.getElementById("recItemsList");
  if (order.items.length === 0) {
    itemsContainer.innerHTML = `<div style="text-align:center;color:#777;padding:8px 0;">No items added yet.</div>`;
  } else {
    itemsContainer.innerHTML = order.items.map(item => {
      const weightStr = item.weightKg >= 1 ? `${item.weightKg}kg` : `${Math.round(item.weightKg * 1000)}g`;
      return `
        <div class="rec-item-line">
          <span>${escapeHtml(item.name)} (${weightStr})</span>
          <b>${formatMoney(item.lineTotal)}</b>
        </div>
      `;
    }).join("");
  }

  const displayDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  document.getElementById("recOrderId").textContent = order.id;
  document.getElementById("recDate").textContent = displayDate;
  document.getElementById("recCustomer").textContent = order.customer.name || "Valued Customer";
  document.getElementById("recPhone").textContent = order.customer.phone || "-";
  document.getElementById("recFulfilment").textContent = isDelivery ? `Home Delivery (${order.distance} km)` : "Self Pickup (Shop)";

  const recAddrRow = document.getElementById("recAddressRow");
  if (isDelivery && order.deliveryAddress) {
    recAddrRow.style.display = "block";
    document.getElementById("recAddress").textContent = order.deliveryAddress;
  } else {
    recAddrRow.style.display = "none";
  }

  document.getElementById("recSubtotal").textContent = formatMoney(order.subtotal);
  document.getElementById("recTravel").textContent = isDelivery ? (order.travelCharge > 0 ? formatMoney(order.travelCharge) : "₹0 (Free)") : "₹0 (Free)";
  document.getElementById("recPackaging").textContent = order.packagingCost > 0 ? formatMoney(order.packagingCost) : "₹0 (Free)";
  document.getElementById("recGrandTotal").textContent = formatMoney(order.grandTotal);
  const recStatus = document.getElementById("recStatus");
  if (recStatus) recStatus.textContent = order.status || "Pending Confirmation";

  const modalPlaceBtn = document.getElementById("modalPlaceOrderBtn");
  if (modalPlaceBtn) {
    modalPlaceBtn.style.display = orderData ? "none" : "inline-flex";
  }

  document.getElementById("billReceiptModal").classList.add("open");
}

// ==========================================================================
// EVENT LISTENERS & NAVIGATION
// ==========================================================================
function setupEventListeners() {
  // Category Pills
  const catPills = document.querySelectorAll(".cat-pill");
  catPills.forEach(pill => {
    pill.addEventListener("click", () => {
      catPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentCategory = pill.dataset.category;
      renderMenu();
    });
  });

  // Search Input
  const searchInput = document.getElementById("menuSearch");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    clearSearchBtn.style.display = searchQuery ? "block" : "none";
    renderMenu();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.style.display = "none";
    renderMenu();
  });

  // Fulfilment Change (Delivery vs Pickup)
  const fulfilmentSelect = document.getElementById("fulfilmentType");
  const deliveryBox = document.getElementById("deliveryDetailsBox");
  fulfilmentSelect.addEventListener("change", () => {
    const isDelivery = fulfilmentSelect.value === "delivery";
    deliveryBox.style.display = isDelivery ? "block" : "none";
    document.getElementById("billDeliveryRow").style.display = isDelivery ? "flex" : "none";
    updateCalculations();
  });

  // Distance Input
  document.getElementById("travelDistance").addEventListener("input", updateCalculations);

  // Quick Location Chips
  const locChips = document.querySelectorAll(".loc-chip");
  locChips.forEach(chip => {
    chip.addEventListener("click", () => {
      locChips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      document.getElementById("travelDistance").value = chip.dataset.km;
      updateCalculations();
      showToast(`Selected ${chip.dataset.name} (${chip.dataset.km} km)`);
    });
  });

  // Packaging Options
  const packagingOptions = document.querySelectorAll('input[name="packaging"]');
  packagingOptions.forEach(opt => {
    opt.addEventListener("change", (e) => {
      document.querySelectorAll(".pack-option").forEach(label => label.classList.remove("active"));
      e.target.closest(".pack-option").classList.add("active");
      updateCalculations();
    });
  });

  // Add Item in Builder Row
  document.getElementById("addNewItemRowBtn").addEventListener("click", () => {
    addFormItemRow();
  });

  // Direct Order Buttons
  document.getElementById("placeOrderBtn").addEventListener("click", placeDirectOrder);
  document.getElementById("modalPlaceOrderBtn")?.addEventListener("click", placeDirectOrder);

  // Bill Receipt Modal Trigger
  document.getElementById("previewBillModalBtn").addEventListener("click", () => openReceiptModal());
  document.getElementById("closeReceiptModalBtn").addEventListener("click", () => {
    document.getElementById("billReceiptModal").classList.remove("open");
  });

  // Order Success Modal Actions
  const successModal = document.getElementById("orderSuccessModal");
  document.getElementById("closeSuccessModalBtn")?.addEventListener("click", () => {
    successModal.classList.remove("open");
  });
  document.getElementById("successContinueBtn")?.addEventListener("click", () => {
    successModal.classList.remove("open");
  });
  document.getElementById("successPrintBtn")?.addEventListener("click", () => {
    if (lastPlacedOrder) {
      openReceiptModal(lastPlacedOrder);
    }
  });
  document.getElementById("successWhatsAppBtn")?.addEventListener("click", () => {
    if (lastPlacedOrder) {
      sendOrderCopyToWhatsApp(lastPlacedOrder);
    }
  });
  successModal?.addEventListener("click", (e) => {
    if (e.target === successModal) {
      successModal.classList.remove("open");
    }
  });

  // Print Receipt
  document.getElementById("printReceiptBtn").addEventListener("click", () => {
    window.print();
  });

  // Cart Drawer Triggers
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const openCart = () => {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
  };
  const closeCart = () => {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
  };

  document.getElementById("cartTrigger").addEventListener("click", openCart);
  document.getElementById("floatViewCartBtn").addEventListener("click", openCart);
  document.getElementById("closeCartDrawerBtn").addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  const drawerCheckoutBtn = document.getElementById("drawerCheckoutBtn");
  if (drawerCheckoutBtn) {
    drawerCheckoutBtn.addEventListener("click", () => {
      closeCart();
    });
  }

  // Lightbox Modal
  setupLightbox();
}

// Navigation & Mobile Menu Setup
function setupNavigation() {
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const closeDrawer = document.getElementById("closeDrawerBtn");

  mobileBtn.addEventListener("click", () => {
    mobileDrawer.classList.add("open");
  });

  closeDrawer.addEventListener("click", () => {
    mobileDrawer.classList.remove("open");
  });

  document.querySelectorAll(".mobile-nav-link").forEach(link => {
    link.addEventListener("click", () => {
      mobileDrawer.classList.remove("open");
    });
  });
}

// Lightbox Modal for Menu Card & Shop Poster
function setupLightbox() {
  const modal = document.getElementById("imageLightboxModal");
  const closeBtn = document.getElementById("closeLightboxBtn");
  const img = document.getElementById("lightboxImg");
  const caption = document.getElementById("lightboxCaption");
  const downloadBtn = document.getElementById("downloadModalImgBtn");
  const tabMenuCard = document.getElementById("tabMenuCard");
  const tabShopPoster = document.getElementById("tabShopPoster");

  const openLightbox = (type = "menu") => {
    modal.classList.add("open");
    if (type === "menu") {
      tabMenuCard.classList.add("active");
      tabShopPoster.classList.remove("active");
      img.src = "images/menu-card.jpg";
      caption.textContent = "Kedhareswari Sweet Shop - Official Menu Card with Prices";
      downloadBtn.href = "images/menu-card.jpg";
      downloadBtn.download = "Kedhareswari-Menu-Card.jpg";
    } else {
      tabShopPoster.classList.add("active");
      tabMenuCard.classList.remove("active");
      img.src = "images/shop-banner.jpg";
      caption.textContent = "Kedhareswari Sweet Shop - Official Poster & Slogan";
      downloadBtn.href = "images/shop-banner.jpg";
      downloadBtn.download = "Kedhareswari-Shop-Poster.jpg";
    }
  };

  document.getElementById("openMenuCardBtn")?.addEventListener("click", () => openLightbox("menu"));
  document.getElementById("openPosterBtn")?.addEventListener("click", () => openLightbox("poster"));
  document.getElementById("viewMenuCardModalBtn")?.addEventListener("click", () => openLightbox("menu"));
  document.getElementById("menuCardPreviewThumb")?.addEventListener("click", () => openLightbox("menu"));
  document.getElementById("heroPosterImg")?.addEventListener("click", () => openLightbox("poster"));

  tabMenuCard.addEventListener("click", () => openLightbox("menu"));
  tabShopPoster.addEventListener("click", () => openLightbox("poster"));

  closeBtn.addEventListener("click", () => {
    modal.classList.remove("open");
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("open");
    }
  });
}

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================
function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>🍬</span><span>${message}</span>`;
  
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
