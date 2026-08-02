/* ==========================================================================
   APP.JS - LÓGICA DE INTERAÇÃO, FILTROS E CARRINHO (UI/UX)
   ========================================================================== */

// Estado Global da Aplicação
const state = {
  products: typeof PRODUCTS_DATA !== 'undefined' ? PRODUCTS_DATA : [],
  filteredProducts: [],
  cart: [],
  filters: {
    category: 'all',
    search: '',
    age: 'all',
    maxPrice: 500,
    sortBy: 'relevance'
  }
};

// Referências dos Elementos do DOM
const DOM = {
  // Grid de Produtos
  productsGrid: document.getElementById('products-grid'),
  productsCount: document.getElementById('products-count'),

  // Filtros & Controles
  searchInput: document.getElementById('search-input'),
  categoryFilters: document.getElementById('category-filters'),
  categoryCards: document.querySelectorAll('.category-card'),
  ageFilter: document.getElementById('age-filter'),
  priceFilter: document.getElementById('price-filter'),
  priceValue: document.getElementById('price-value'),
  sortSelect: document.getElementById('sort-select'),
  clearFiltersBtn: document.getElementById('clear-filters-btn'),

  // Carrinho Drawer
  cartToggleBtn: document.getElementById('cart-toggle-btn'),
  cartCloseBtn: document.getElementById('cart-close-btn'),
  cartDrawer: document.getElementById('cart-drawer'),
  cartOverlay: document.getElementById('cart-overlay'),
  cartCount: document.getElementById('cart-count'),
  cartItems: document.getElementById('cart-items'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartTotalPrice: document.getElementById('cart-total-price'),
  checkoutBtn: document.getElementById('checkout-btn')
};

/* ==========================================================================
   1. INICIALIZAÇÃO & EVENT LISTENERS
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  state.filteredProducts = [...state.products];
  
  setupEventListeners();
  applyFilters();
  updateCartUI();
}

function setupEventListeners() {
  // Busca por Texto
  if (DOM.searchInput) {
    DOM.searchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value.toLowerCase().trim();
      applyFilters();
    });
  }

  // Filtro de Categorias (Sidebar)
  if (DOM.categoryFilters) {
    DOM.categoryFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      DOM.categoryFilters.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      state.filters.category = btn.dataset.category;
      applyFilters();
    });
  }

  // Cards de Categoria (Destaque Topo)
  DOM.categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.category;
      state.filters.category = cat;

      // Sincroniza estado visual da sidebar
      if (DOM.categoryFilters) {
        DOM.categoryFilters.querySelectorAll('.filter-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.category === cat);
        });
      }

      applyFilters();
      document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Filtro de Idade
  if (DOM.ageFilter) {
    DOM.ageFilter.addEventListener('change', (e) => {
      state.filters.age = e.target.value;
      applyFilters();
    });
  }

  // Filtro de Preço Range
  if (DOM.priceFilter) {
    DOM.priceFilter.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      state.filters.maxPrice = val;
      if (DOM.priceValue) DOM.priceValue.textContent = formatCurrency(val);
      applyFilters();
    });
  }

  // Ordenação
  if (DOM.sortSelect) {
    DOM.sortSelect.addEventListener('change', (e) => {
      state.filters.sortBy = e.target.value;
      applyFilters();
    });
  }

  // Limpar Filtros
  if (DOM.clearFiltersBtn) {
    DOM.clearFiltersBtn.addEventListener('click', resetFilters);
  }

  // Eventos do Carrinho (Abertura/Fechamento)
  if (DOM.cartToggleBtn) DOM.cartToggleBtn.addEventListener('click', toggleCart);
  if (DOM.cartCloseBtn) DOM.cartCloseBtn.addEventListener('click', toggleCart);
  if (DOM.cartOverlay) DOM.cartOverlay.addEventListener('click', toggleCart);

  // Delegação de Eventos para Ações no Grid e no Carrinho
  if (DOM.productsGrid) {
    DOM.productsGrid.addEventListener('click', handleProductGridClick);
  }

  if (DOM.cartItems) {
    DOM.cartItems.addEventListener('click', handleCartClick);
  }

  if (DOM.checkoutBtn) {
    DOM.checkoutBtn.addEventListener('click', () => {
      if (state.cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
      }
      alert('Pedido finalizado com sucesso! Obrigado por comprar na ToyStore.');
      state.cart = [];
      updateCartUI();
      toggleCart();
    });
  }
}

/* ==========================================================================
   2. SISTEMA DE FILTRAGEM & ORDENAÇÃO
   ========================================================================== */
function applyFilters() {
  let result = state.products.filter(item => {
    // Busca por Nome / Categoria
    const matchesSearch = !state.filters.search || 
      item.title.toLowerCase().includes(state.filters.search) ||
      item.category.toLowerCase().includes(state.filters.search);

    // Categoria
    const matchesCategory = state.filters.category === 'all' || item.category === state.filters.category;

    // Faixa Etária
    const matchesAge = state.filters.age === 'all' || item.age === state.filters.age;

    // Preço
    const matchesPrice = item.price <= state.filters.maxPrice;

    return matchesSearch && matchesCategory && matchesAge && matchesPrice;
  });

  // Ordenação
  switch (state.filters.sortBy) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    default:
      break;
  }

  state.filteredProducts = result;
  renderProducts();
}

function resetFilters() {
  state.filters = {
    category: 'all',
    search: '',
    age: 'all',
    maxPrice: 500,
    sortBy: 'relevance'
  };

  if (DOM.searchInput) DOM.searchInput.value = '';
  if (DOM.ageFilter) DOM.ageFilter.value = 'all';
  if (DOM.priceFilter) {
    DOM.priceFilter.value = 500;
    if (DOM.priceValue) DOM.priceValue.textContent = formatCurrency(500);
  }
  if (DOM.sortSelect) DOM.sortSelect.value = 'relevance';

  if (DOM.categoryFilters) {
    DOM.categoryFilters.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.category === 'all');
    });
  }

  applyFilters();
}

/* ==========================================================================
   3. RENDERIZAÇÃO DA UI DE PRODUTOS
   ========================================================================== */
function renderProducts() {
  if (!DOM.productsGrid) return;

  if (DOM.productsCount) {
    const total = state.filteredProducts.length;
    DOM.productsCount.textContent = `Exibindo ${total} ${total === 1 ? 'produto' : 'produtos'}`;
  }

  if (state.filteredProducts.length === 0) {
    DOM.productsGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; background: #fff; border-radius: 12px; border: 1px solid var(--color-border);">
        <p style="font-size: 1.2rem; font-weight: 600; color: var(--color-text-dark); margin-bottom: 0.5rem;">Nenhum brinquedo encontrado 🔍</p>
        <p style="color: var(--color-text-muted); font-size: 0.9rem;">Tente ajustar os filtros ou a busca para encontrar o que procura.</p>
      </div>
    `;
    return;
  }

  DOM.productsGrid.innerHTML = state.filteredProducts.map(product => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
      <div class="product-info">
        <span class="product-tag">${formatAgeTag(product.age)}</span>
        <h3 class="product-title">${product.title}</h3>
        <div class="product-rating">
          ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
          <span style="color: var(--color-text-muted); font-size: 0.75rem;">(${product.rating})</span>
        </div>
        <div class="product-bottom">
          <span class="product-price">${formatCurrency(product.price)}</span>
          <button class="btn-primary add-to-cart-btn" data-id="${product.id}" aria-label="Adicionar ${product.title} ao carrinho">
            + Adicionar
          </button>
        </div>
      </div>
    </article>
  `).join('');
}

function handleProductGridClick(e) {
  const btn = e.target.closest('.add-to-cart-btn');
  if (!btn) return;

  const productId = parseInt(btn.dataset.id, 10);
  addToCart(productId);
}

/* ==========================================================================
   4. LÓGICA DO CARRINHO (DRAWER & ESTADO)
   ========================================================================== */
function addToCart(id) {
  const product = state.products.find(p => p.id === id);
  if (!product) return;

  const existingItem = state.cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    state.cart.push({ ...product, quantity: 1 });
  }

  updateCartUI();
  
  // Feedback UX: Abre o carrinho para indicar a ação
  if (!DOM.cartDrawer.classList.contains('active')) {
    toggleCart();
  }
}

function removeFromCart(id) {
  state.cart = state.cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateQuantity(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    removeFromCart(id);
  } else {
    updateCartUI();
  }
}

function handleCartClick(e) {
  const removeBtn = e.target.closest('.remove-item-btn');
  const qtyBtn = e.target.closest('.qty-btn');

  if (removeBtn) {
    const id = parseInt(removeBtn.dataset.id, 10);
    removeFromCart(id);
  } else if (qtyBtn) {
    const id = parseInt(qtyBtn.dataset.id, 10);
    const action = qtyBtn.dataset.action;
    updateQuantity(id, action === 'increase' ? 1 : -1);
  }
}

function updateCartUI() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Atualiza Badge
  if (DOM.cartCount) DOM.cartCount.textContent = totalItems;

  // Atualiza Totais
  if (DOM.cartSubtotal) DOM.cartSubtotal.textContent = formatCurrency(totalPrice);
  if (DOM.cartTotalPrice) DOM.cartTotalPrice.textContent = formatCurrency(totalPrice);

  // Renderiza Itens do Carrinho
  if (!DOM.cartItems) return;

  if (state.cart.length === 0) {
    DOM.cartItems.innerHTML = `
      <div style="text-align: center; padding: 2rem 0; color: var(--color-text-muted);">
        <p style="font-size: 2.5rem; margin-bottom: 0.5rem;">🛒</p>
        <p style="font-weight: 600;">Seu carrinho está vazio.</p>
        <p style="font-size: 0.85rem;">Adicione brinquedos para ver a magia acontecer!</p>
      </div>
    `;
    return;
  }

  DOM.cartItems.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.title}" class="cart-item-img">
      <div class="cart-item-info">
        <h4 class="cart-item-title">${item.title}</h4>
        <span class="cart-item-price">${formatCurrency(item.price)}</span>
        <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
          <button class="qty-btn" data-id="${item.id}" data-action="decrease" style="padding: 0.1rem 0.5rem; border: 1px solid var(--color-border); border-radius: 4px;">-</button>
          <span style="font-size: 0.85rem; font-weight: 600;">${item.quantity}</span>
          <button class="qty-btn" data-id="${item.id}" data-action="increase" style="padding: 0.1rem 0.5rem; border: 1px solid var(--color-border); border-radius: 4px;">+</button>
        </div>
      </div>
      <button class="remove-item-btn" data-id="${item.id}" style="color: var(--color-accent); font-size: 1.1rem;" aria-label="Remover item">&times;</button>
    </div>
  `).join('');
}

function toggleCart() {
  if (!DOM.cartDrawer || !DOM.cartOverlay) return;

  const isActive = DOM.cartDrawer.classList.contains('active');
  
  DOM.cartDrawer.classList.toggle('active', !isActive);
  DOM.cartOverlay.classList.toggle('active', !isActive);
  DOM.cartDrawer.setAttribute('aria-hidden', isActive ? 'true' : 'false');
}

/* ==========================================================================
   5. UTILITÁRIOS & FORMATADORES
   ========================================================================== */
function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatAgeTag(ageKey) {
  const map = {
    '0-2': '0-2 Anos',
    '3-5': '3-5 Anos',
    '6-8': '6-8 Anos',
    '9+': '9+ Anos'
  };
  return map[ageKey] || 'Todas as Idades';
}