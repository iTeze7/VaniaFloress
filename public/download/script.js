// =============================================
// VÂNIA FLORES - JAVASCRIPT
// E-commerce Floricultura
// =============================================

// ===== DADOS DOS PRODUTOS =====
const products = [
  {
    id: 1,
    name: 'Cesta Amor Completo',
    description: 'Cesta romântica com urso de pelúcia, chocolates variados e laço decorativo vermelho. Perfeita para demonstrar todo o seu carinho em datas especiais.',
    price: 189.90,
    image: 'assets/products/cesta-urso.jpeg',
    category: 'cestas'
  },
  {
    id: 2,
    name: 'Buquê Paixão com Urso',
    description: 'Rosas vermelhas naturais com mosquitinho, alstroemérias e urso de pelúcia. Um presente completo que encanta e emociona.',
    price: 159.90,
    image: 'assets/products/buque-rosas-urso.jpeg',
    category: 'flores'
  },
  {
    id: 3,
    name: 'Buquê Rosas Encantadas',
    description: 'Mix de rosas pink e vermelhas com alstroemérias e acabamento delicado. Ideal para expressar amor e admiração.',
    price: 129.90,
    image: 'assets/products/buque-rosas-pink.jpeg',
    category: 'flores'
  },
  {
    id: 4,
    name: 'Ferrero Rocher Floral',
    description: 'Caixa Ferrero Rocher decorada com rosa e flores naturais. Combina elegância, sabor e delicadeza em um só presente.',
    price: 119.90,
    image: 'assets/products/ferrero-flores.jpeg',
    category: 'presentes'
  },
  {
    id: 5,
    name: 'Buquê Elegância Branca',
    description: 'Rosas brancas com alstroemérias, mosquitinho e acabamento dourado. Transmite pureza, paz e elegância sofisticada.',
    price: 149.90,
    image: 'assets/products/buque-branco.jpeg',
    category: 'flores'
  },
  {
    id: 6,
    name: 'Buquê Alegria Colorida',
    description: 'Mix vibrante de gérberas coloridas com alstroemérias e acabamento pastel. Perfeito para alegrar qualquer ambiente.',
    price: 139.90,
    image: 'assets/products/buque-colorido.jpeg',
    category: 'flores'
  },
  {
    id: 7,
    name: 'Buquê Romântico Premium',
    description: 'Rosas vermelhas selecionadas com gypsophila e folhagens nobres. Um clássico para momentos especiais.',
    price: 199.90,
    image: 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=400&h=400&fit=crop',
    category: 'flores'
  },
  {
    id: 8,
    name: 'Cesta Café da Manhã',
    description: 'Cesta completa com pães, geleias, sucos e flores. Ideal para surpreender quem você ama logo cedo.',
    price: 249.90,
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop',
    category: 'cestas'
  },
  {
    id: 9,
    name: 'Orquídea Phalaenopsis',
    description: 'Orquídea phalaenopsis em vaso decorativo. Elegância e sofisticação para presentear ou decorar.',
    price: 179.90,
    image: 'https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?w=400&h=400&fit=crop',
    category: 'flores'
  },
  {
    id: 10,
    name: 'Box de Rosas Preservadas',
    description: 'Rosas eternizadas em caixa luxuosa. Duram anos mantendo a beleza natural.',
    price: 289.90,
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=400&fit=crop',
    category: 'presentes'
  },
  {
    id: 11,
    name: 'Buquê Girassóis',
    description: 'Girassóis vibrantes com folhagens tropicais. Transmite alegria, energia e otimismo.',
    price: 119.90,
    image: 'https://images.unsplash.com/photo-1551731409-43eb3e517a1a?w=400&h=400&fit=crop',
    category: 'flores'
  },
  {
    id: 12,
    name: 'Cesta Gourmet',
    description: 'Cesta com vinhos, queijos, chocolates finos e flores. Perfeita para celebrações especiais.',
    price: 329.90,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&h=400&fit=crop',
    category: 'cestas'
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

function formatPrice(price) {
  return price.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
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
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
          </div>
        </div>
      </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = formatPrice(total);
    cartFooter.style.display = 'block';
  }
  updateCartBadge();
}

function addToCart(productId, button) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  // Animate button
  button.classList.add('added');
  button.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
    Adicionado
  `;
  
  setTimeout(() => {
    button.classList.remove('added');
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
      Adicionar
    `;
  }, 1500);
  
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
function renderProducts(filter = 'todos') {
  const filtered = filter === 'todos' 
    ? products 
    : products.filter(p => p.category === filter);
  
  productsGrid.innerHTML = filtered.map((product, index) => `
    <article class="product-card" style="animation-delay: ${index * 0.1}s">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-badge">
          ${product.category === 'flores' ? '🌸 Flores' : ''}
          ${product.category === 'cestas' ? '🎁 Cestas' : ''}
          ${product.category === 'presentes' ? '🎀 Presentes' : ''}
        </span>
        <div class="product-overlay">
          <span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            Ver detalhes
          </span>
        </div>
      </div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-to-cart" onclick="event.stopPropagation(); addToCart(${product.id}, this)">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            Adicionar
          </button>
        </div>
      </div>
    </article>
  `).join('');
  
  // Trigger animation
  setTimeout(() => {
    document.querySelectorAll('.product-card').forEach((card, index) => {
      setTimeout(() => card.classList.add('visible'), index * 100);
    });
  }, 100);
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

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
});
