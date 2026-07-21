/* ==========================================
   M&M STYLE - INTERACTIVE JAVASCRIPT LOGIC
   ========================================== */

const WHATSAPP_NUMBER = "51912441944";
const STORE_ADDRESS = "Jr. Sucre Nº 990, Bagua Grande";

// Catalog Products Data
const products = [
  {
    id: 1,
    name: "Vestido Gala Rose Satin",
    category: "damas",
    price: 189.90,
    originalPrice: 220.00,
    tag: "Novedad",
    image: "assets/images/vestido_rose.jpg",
    description: "Vestido elegante confeccionado en satén de seda suave con caída fluida. Diseñado para destacar en eventos especiales y noches inolvidables.",
    sizes: ["S", "M", "L"]
  },
  {
    id: 2,
    name: "Chaqueta Biker de Cuero Luxe",
    category: "caballeros",
    price: 249.00,
    originalPrice: 290.00,
    tag: "Exclusivo",
    image: "assets/images/chaqueta_cuero.jpg",
    description: "Chaqueta de cuero ecológico premium con cortes anatómicos, forro térmico suave y cremalleras doradas de alta durabilidad.",
    sizes: ["M", "L", "XL"]
  },
  {
    id: 3,
    name: "Polera Oversize Street Minimal",
    category: "urbano",
    price: 119.90,
    originalPrice: 140.00,
    tag: "Tendencia",
    image: "assets/images/polera_urbana.jpg",
    description: "Polera urbana unisex con corte holgado contemporáneo. Hecha en algodón percheado súper suave ideal para cualquier estación.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 4,
    name: "Camisa de Lino Blanc Pure",
    category: "caballeros",
    price: 139.90,
    originalPrice: 160.00,
    tag: "Más Vendido",
    image: "assets/images/camisa_lino.jpg",
    description: "Camisa manga larga en lino natural de alta calidad. Fresca, elegante y versátil para ocasiones casuales y semiformales.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 5,
    name: "Blazer Emerald Tailored",
    category: "damas",
    price: 219.00,
    originalPrice: 260.00,
    tag: "Oferta",
    image: "assets/images/blazer_chic.jpg",
    description: "Blazer estructurado en tono verde esmeralda con solapa clásica y botones dorados. Un toque de elegancia ejecutiva y vanguardista.",
    sizes: ["S", "M", "L"]
  },
  {
    id: 6,
    name: "Conjunto Urban Gold Edition",
    category: "urbano",
    price: 179.90,
    originalPrice: 210.00,
    tag: "Novedad",
    image: "assets/images/hero_banner.jpg",
    description: "Outfit completo moderno de alta costura con acabados finos y diseño único para lucir con estilo y personalidad.",
    sizes: ["S", "M", "L"]
  }
];

// State Management
let cart = JSON.parse(localStorage.getItem('mm_style_cart')) || [];
let activeCategory = 'todos';
let searchQuery = '';
let currentQuickViewProduct = null;
let selectedSize = 'M';

// DOM Elements
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartBadge();
  setupEventListeners();
});

// Render Products Grid
function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  const filtered = products.filter(product => {
    const matchesCategory = activeCategory === 'todos' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
        <i class="ri-search-line" style="font-size: 3rem; color: var(--accent-gold); margin-bottom: 1rem;"></i>
        <h3>No se encontraron prendas</h3>
        <p>Intenta con otra palabra clave o selecciona otra categoría.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(product => `
    <div class="product-card">
      <div class="product-img-wrapper">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <div class="product-actions">
          <button class="icon-btn" onclick="openQuickView(${product.id})" title="Vista Rápida">
            <i class="ri-eye-line"></i>
          </button>
          <button class="icon-btn" onclick="directWhatsAppOrder(${product.id})" title="Consultar por WhatsApp">
            <i class="ri-whatsapp-line"></i>
          </button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price-row">
          <div class="product-price">
            <span>S/</span> ${product.price.toFixed(2)}
          </div>
          <button class="btn-add-cart" onclick="addToCart(${product.id})">
            <i class="ri-shopping-bag-line"></i> Agregar
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Cart Functions
function addToCart(productId, customSize = 'M') {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId && item.size === customSize);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      size: customSize,
      quantity: 1
    });
  }

  saveCart();
  updateCartBadge();
  showToast(`"${product.name}" agregado al carrito`);
}

function updateQuantity(productId, size, change) {
  const itemIndex = cart.findIndex(item => item.id === productId && item.size === size);
  if (itemIndex > -1) {
    cart[itemIndex].quantity += change;
    if (cart[itemIndex].quantity <= 0) {
      cart.splice(itemIndex, 1);
    }
  }
  saveCart();
  renderCartDrawer();
  updateCartBadge();
}

function removeFromCart(productId, size) {
  cart = cart.filter(item => !(item.id === productId && item.size === size));
  saveCart();
  renderCartDrawer();
  updateCartBadge();
  showToast("Producto eliminado del carrito");
}

function saveCart() {
  localStorage.setItem('mm_style_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (badge) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
  }
}

// Render Cart Drawer
function renderCartDrawer() {
  const cartBody = document.getElementById('cart-body');
  const cartTotal = document.getElementById('cart-total-price');
  
  if (!cartBody || !cartTotal) return;

  if (cart.length === 0) {
    cartBody.innerHTML = `
      <div class="empty-cart-msg">
        <i class="ri-shopping-bag-3-line"></i>
        <p>Tu bolsa de compras está vacía.</p>
        <p style="font-size: 0.85rem; margin-top: 0.5rem;">¡Explora nuestras prendas con estilo!</p>
      </div>
    `;
    cartTotal.textContent = "S/ 0.00";
    return;
  }

  let total = 0;
  cartBody.innerHTML = cart.map(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    return `
      <div class="cart-item">
        <img src="${item.image}" class="cart-item-img" alt="${item.name}">
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.name}</h4>
          <span style="font-size: 0.8rem; color: var(--text-muted);">Talla: ${item.size}</span>
          <div class="cart-item-price">S/ ${item.price.toFixed(2)}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.size}', -1)">-</button>
            <span style="font-weight: 600; font-size: 0.9rem;">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.size}', 1)">+</button>
          </div>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${item.id}, '${item.size}')">
          <i class="ri-delete-bin-line"></i>
        </button>
      </div>
    `;
  }).join('');

  cartTotal.textContent = `S/ ${total.toFixed(2)}`;
}

// Checkout via WhatsApp
function checkoutWhatsApp() {
  if (cart.length === 0) {
    showToast("Tu carrito está vacío");
    return;
  }

  let message = `*¡HOLA M&M STYLE!* 👋✨\nQuiero realizar un pedido con las siguientes prendas:\n\n`;
  let total = 0;

  cart.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    message += `*${index + 1}. ${item.name}*\n`;
    message += `   • Talla: ${item.size}\n`;
    message += `   • Cantidad: ${item.quantity}\n`;
    message += `   • Precio: S/ ${subtotal.toFixed(2)}\n\n`;
  });

  message += `💰 *TOTAL A PAGAR:* S/ ${total.toFixed(2)}\n\n`;
  message += `📍 *Ubicación de entrega:* Bagua Grande (o especificar envío)\n`;
  message += `¡Por favor me confirman la disponibilidad de stock! Muchas gracias.`;

  const encodedUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(encodedUrl, '_blank');
}

function directWhatsAppOrder(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const message = `Hola *M&M Style* 👋, estoy interesado/a en la prenda:\n\n📌 *${product.name}*\n💰 Precio: S/ ${product.price.toFixed(2)}\n📍 Dirección de tienda: ${STORE_ADDRESS}\n\n¿Tienen disponibilidad en talla M?`;
  const encodedUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(encodedUrl, '_blank');
}

// Quick View Modal
function openQuickView(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  currentQuickViewProduct = product;
  selectedSize = product.sizes[0] || 'M';

  const modal = document.getElementById('quick-view-modal');
  const container = document.getElementById('quick-view-container');

  if (modal && container) {
    container.innerHTML = `
      <div class="qv-img-wrapper">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div>
        <span class="product-category">${product.category}</span>
        <h2 style="font-family: var(--font-heading); font-size: 1.8rem; margin-bottom: 0.5rem;">${product.name}</h2>
        <div style="font-size: 1.6rem; font-weight: 800; color: var(--accent-gold); margin-bottom: 1rem;">
          S/ ${product.price.toFixed(2)}
        </div>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 1.5rem;">${product.description}</p>
        
        <div style="margin-bottom: 1.5rem;">
          <label style="font-weight: 600; font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Seleccionar Talla:</label>
          <div class="size-selector">
            ${product.sizes.map(size => `
              <button class="size-btn ${size === selectedSize ? 'active' : ''}" onclick="selectSize('${size}', this)">${size}</button>
            `).join('')}
          </div>
        </div>

        <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="addQuickViewToCart()">
            <i class="ri-shopping-bag-line"></i> Agregar al Carrito
          </button>
          <button class="btn btn-whatsapp" onclick="directWhatsAppOrder(${product.id})">
            <i class="ri-whatsapp-line"></i> Comprar por WhatsApp
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');
  }
}

function selectSize(size, element) {
  selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  element.classList.add('active');
}

function addQuickViewToCart() {
  if (currentQuickViewProduct) {
    addToCart(currentQuickViewProduct.id, selectedSize);
    closeModal('quick-view-modal');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// Toast Notifications
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="ri-checkbox-circle-fill"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Event Listeners Setup
function setupEventListeners() {
  // Category Filter Buttons
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      activeCategory = e.target.dataset.category;
      renderProducts();
    });
  });

  // Search Input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
  }

  // Cart Drawer Toggle
  const cartBtn = document.getElementById('cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');

  if (cartBtn && cartDrawer && cartOverlay) {
    cartBtn.addEventListener('click', () => {
      renderCartDrawer();
      cartDrawer.classList.add('active');
      cartOverlay.classList.add('active');
    });

    const hideCart = () => {
      cartDrawer.classList.remove('active');
      cartOverlay.classList.remove('active');
    };

    if (closeCartBtn) closeCartBtn.addEventListener('click', hideCart);
    cartOverlay.addEventListener('click', hideCart);
  }

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navMenu = document.getElementById('nav-menu');
  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }
}
