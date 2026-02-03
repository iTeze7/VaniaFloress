// ===== DADOS DOS PRODUTOS =====
const products = [
  {
    id: 1,
    name: "Buquê de Rosas Brancas",
    category: "buques",
    price: 89.90,
    image: "../assets/products/buque-branco.jpeg",
    badge: "Mais Vendido"
  },
  {
    id: 2,
    name: "Buquê Colorido Primavera",
    category: "buques",
    price: 129.90,
    image: "../assets/products/buque-colorido.jpeg",
    badge: null
  },
  {
    id: 3,
    name: "Buquê de Rosas Pink",
    category: "buques",
    price: 119.90,
    image: "../assets/products/buque-rosas-pink.jpeg",
    badge: "Novidade"
  },
  {
    id: 4,
    name: "Buquê Rosas com Urso",
    category: "buques",
    price: 159.90,
    image: "../assets/products/buque-rosas-urso.jpeg",
    badge: null
  },
  {
    id: 5,
    name: "Cesta com Urso de Pelúcia",
    category: "cestas",
    price: 189.90,
    image: "../assets/products/cesta-urso.jpeg",
    badge: "Presente Especial"
  },
  {
    id: 6,
    name: "Ferrero Rocher com Flores",
    category: "cestas",
    price: 249.90,
    image: "../assets/products/ferrero-flores.jpeg",
    badge: "Premium"
  },
  {
    id: 7,
    name: "Cesta Café da Manhã Luxo",
    category: "cestas",
    price: 299.90,
    image: null,
    badge: "Luxo"
  },
  {
    id: 8,
    name: "Orquídea Phalaenopsis Branca",
    category: "arranjos",
    price: 179.90,
    image: null,
    badge: "Elegante"
  },
  {
    id: 9,
    name: "Arranjo de Girassóis",
    category: "arranjos",
    price: 99.90,
    image: null,
    badge: null
  },
  {
    id: 10,
    name: "Buquê Romântico 50 Rosas",
    category: "buques",
    price: 349.90,
    image: null,
    badge: "Premium"
  },
  {
    id: 11,
    name: "Cesta Gourmet Premium",
    category: "cestas",
    price: 399.90,
    image: null,
    badge: "Exclusivo"
  },
  {
    id: 12,
    name: "Arranjo Mix Tropical",
    category: "arranjos",
    price: 139.90,
    image: null,
    badge: null
  }
];

// ===== CARRINHO =====
let cart = [];

// ===== ELEMENTOS DOM =====
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const cartBtn = document.getElementById('cartBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartBadge = document.getElementById('cartBadge');
const cartItems = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const cartTotal = document.getElementById('cartTotal');
const productsGrid = document.getElementById('productsGrid');
const filterBtns = document.querySelectorAll('.filter-btn');
const faqItems = document.querySelectorAll('.faq-item');
const startShopping = document.getElementById('startShopping');

// ===== PROMO BANNER CAROUSEL =====
let currentSlide = 0;
const promoSlides = document.querySelectorAll('.promo-slide');

function rotatePromo() {
  promoSlides[currentSlide].classList.remove('active');
  currentSlide = (currentSlide + 1) % promoSlides.length;
  promoSlides[currentSlide].classList.add('active');
}

setInterval(rotatePromo, 4000);

// ===== MENU MOBILE =====
menuToggle.addEventListener('click', () => {
  mobileMenu.classList.toggle('active');
});

// ===== CARRINHO =====
function openCart() {
  cartDrawer.classList.add('active');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartDrawer.classList.remove('active');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
startShopping?.addEventListener('click', closeCart);

function updateCartBadge() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = total;
}

function updateCartUI() {
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span class="cart-empty-icon">🛒</span>
        <p>Seu carrinho está vazio</p>
        <a href="#produtos" class="btn-primary" onclick="closeCart()">Começar a comprar</a>
      </div>
    `;
    cartFooter.style.display = 'none';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${item.image || 'https://via.placeholder.com/80x80?text=Foto'}" alt="${item.name}">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
          </div>
        </div>
      </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    cartFooter.style.display = 'block';
  }
  updateCartBadge();
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  updateCartUI();
  openCart();
}

function updateQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  
  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  
  updateCartUI();
}

// ===== RENDERIZAR PRODUTOS =====
function renderProducts(filter = 'all') {
  const filtered = filter === 'all' 
    ? products 
    : products.filter(p => p.category === filter);
  
  productsGrid.innerHTML = filtered.map((product, index) => `
    <div class="product-card" style="animation-delay: ${index * 0.1}s">
      <div class="product-image">
        <img src="${product.image || 'https://via.placeholder.com/400x300?text=Foto+em+breve'}" alt="${product.name}">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
        <div class="product-actions">
          <button class="btn-primary" onclick="addToCart(${product.id})">
            Adicionar
          </button>
          <button class="icon-btn" title="Ver detalhes">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// ===== FILTROS DE CATEGORIA =====
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(btn.dataset.category);
  });
});

// ===== FAQ ACCORDION =====
faqItems.forEach(item => {
  const question = item.querySelector('.faq-question');
  question.addEventListener('click', () => {
    const isActive = item.classList.contains('active');
    faqItems.forEach(i => i.classList.remove('active'));
    if (!isActive) {
      item.classList.add('active');
    }
  });
});

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
});

// ===== SCROLL SUAVE PARA LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      mobileMenu.classList.remove('active');
    }
  });
});
