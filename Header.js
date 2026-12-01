/**
 * Fatur Store - Header Component
 * Complete header with search, cart, user menu, mobile navigation
 */

import { store } from '../store.js';
import { api } from '../api.js';
import { modal } from './Modal.js';
import { toast } from './Toast.js';

class HeaderComponent {
  constructor() {
    this.header = null;
    this.searchInput = null;
    this.searchResults = null;
    this.searchDebounce = null;
    this.cartDropdown = null;
    this.userMenu = null;
    this.mobileMenu = null;
    this.isSearchOpen = false;
    this.searchAbortController = null;
  }

  init() {
    this.header = document.querySelector('.header');
    if (!this.header) return;

    this.bindElements();
    this.bindEvents();
    this.renderCartCount();
    this.renderUserMenu();
    this.updateWishlistCount();
  }

  bindElements() {
    this.searchInput = this.header.querySelector('.header__search-input');
    this.searchResults = this.header.querySelector('.header__search-results');
    this.cartDropdown = this.header.querySelector('.header__cart-dropdown');
    this.userMenu = this.header.querySelector('.header__user-menu');
    this.mobileMenu = this.header.querySelector('.header__mobile-menu');
    this.mobileMenuToggle = this.header.querySelector('.header__mobile-toggle');
    this.mobileMenuClose = this.header.querySelector('.header__mobile-close');
    this.mobileMenuOverlay = this.header.querySelector('.header__mobile-overlay');
  }

  bindEvents() {
    // Search input
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => this.handleSearchInput(e));
      this.searchInput.addEventListener('focus', () => this.handleSearchFocus());
      this.searchInput.addEventListener('keydown', (e) => this.handleSearchKeydown(e));
    }

    // Close search results on outside click
    document.addEventListener('click', (e) => {
      if (!this.header.contains(e.target)) {
        this.closeSearchResults();
      }
      if (this.cartDropdown && !this.cartDropdown.contains(e.target) &&
          !e.target.closest('.header__cart-toggle')) {
        this.closeCartDropdown();
      }
      if (this.userMenu && !this.userMenu.contains(e.target) &&
          !e.target.closest('.header__user-toggle')) {
        this.closeUserMenu();
      }
    });

    // Cart toggle
    const cartToggle = this.header.querySelector('.header__cart-toggle');
    if (cartToggle) {
      cartToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleCartDropdown();
      });
    }

    // User menu toggle
    const userToggle = this.header.querySelector('.header__user-toggle');
    if (userToggle) {
      userToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleUserMenu();
      });
    }

    // Mobile menu
    if (this.mobileMenuToggle) {
      this.mobileMenuToggle.addEventListener('click', () => this.openMobileMenu());
    }
    if (this.mobileMenuClose) {
      this.mobileMenuClose.addEventListener('click', () => this.closeMobileMenu());
    }
    if (this.mobileMenuOverlay) {
      this.mobileMenuOverlay.addEventListener('click', () => this.closeMobileMenu());
    }

    // Mobile menu links
    const mobileLinks = this.header.querySelectorAll('.header__mobile-nav a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => this.closeMobileMenu());
    });

    // Wishlist toggle
    const wishlistToggle = this.header.querySelector('.header__wishlist-toggle');
    if (wishlistToggle) {
      wishlistToggle.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleWishlistPage();
      });
    }

    // Cart item actions (delegated)
    if (this.cartDropdown) {
      this.cartDropdown.addEventListener('click', (e) => this.handleCartAction(e));
    }

    // Listen for cart updates
    window.addEventListener('cart:updated', () => this.renderCartCount());
    window.addEventListener('wishlist:updated', () => this.updateWishlistCount());
    window.addEventListener('user:login', () => this.renderUserMenu());
    window.addEventListener('user:logout', () => this.renderUserMenu());
  }

  handleSearchInput(e) {
    const query = e.target.value.trim();

    clearTimeout(this.searchDebounce);

    if (query.length < 2) {
      this.closeSearchResults();
      return;
    }

    this.searchDebounce = setTimeout(() => {
      this.performSearch(query);
    }, 300);
  }

  handleSearchFocus() {
    const query = this.searchInput.value.trim();
    if (query.length >= 2) {
      this.performSearch(query);
    }
  }

  handleSearchKeydown(e) {
    if (e.key === 'Escape') {
      this.closeSearchResults();
      this.searchInput.blur();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.focusSearchResult(0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.focusSearchResult(-1);
    } else if (e.key === 'Enter') {
      const focused = this.searchResults?.querySelector('.search-result__item:focus, .search-result__item.focused');
      if (focused) {
        e.preventDefault();
        focused.click();
      }
    }
  }

  async performSearch(query) {
    if (this.searchAbortController) {
      this.searchAbortController.abort();
    }
    this.searchAbortController = new AbortController();

    try {
      this.showSearchLoading();

      const response = await api.products.getAll({
        search: query,
        limit: 5
      });

      this.renderSearchResults(response.data, query);
    } catch (error) {
      if (error.name !== 'AbortError') {
        this.showSearchError();
      }
    }
  }

  showSearchLoading() {
    if (!this.searchResults) return;
    this.searchResults.innerHTML = `
      <div class="search-result__loading">
        <span class="spinner spinner--sm"></span>
        <span>Searching...</span>
      </div>
    `;
    this.openSearchResults();
  }

  showSearchError() {
    if (!this.searchResults) return;
    this.searchResults.innerHTML = `
      <div class="search-result__error">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <span>Search failed. Please try again.</span>
      </div>
    `;
    this.openSearchResults();
  }

  renderSearchResults(products, query) {
    if (!this.searchResults) return;

    if (products.length === 0) {
      this.searchResults.innerHTML = `
        <div class="search-result__empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <span>No products found for "${this.escapeHtml(query)}"</span>
        </div>
      `;
    } else {
      this.searchResults.innerHTML = `
        <div class="search-result__header">
          <span class="search-result__count">${products.length} result${products.length !== 1 ? 's' : ''}</span>
        </div>
        <ul class="search-result__list" role="listbox">
          ${products.map(product => `
            <li class="search-result__item" role="option" tabindex="0" data-product-id="${product.id}" data-product-slug="${product.slug}">
              <img class="search-result__image" src="${product.images?.[0] || '/images/placeholder.jpg'}" alt="" loading="lazy">
              <div class="search-result__info">
                <h4 class="search-result__name">${this.escapeHtml(product.name)}</h4>
                <span class="search-result__price">${store.formatPrice(product.price)}</span>
              </div>
            </li>
          `).join('')}
        </ul>
        <div class="search-result__footer">
          <a href="/category.html?search=${encodeURIComponent(query)}" class="btn btn--ghost btn--sm">
            View all results
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </a>
        </div>
      `;

      // Bind click events
      this.searchResults.querySelectorAll('.search-result__item').forEach(item => {
        item.addEventListener('click', () => {
          const slug = item.dataset.productSlug;
          window.location.href = `/product.html?slug=${slug}`;
        });
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            item.click();
          }
        });
      });
    }

    this.openSearchResults();
  }

  openSearchResults() {
    if (!this.searchResults) return;
    this.searchResults.classList.add('search-results--open');
    this.isSearchOpen = true;
  }

  closeSearchResults() {
    if (!this.searchResults) return;
    this.searchResults.classList.remove('search-results--open');
    this.isSearchOpen = false;
  }

  focusSearchResult(direction) {
    const items = this.searchResults?.querySelectorAll('.search-result__item');
    if (!items?.length) return;

    const currentIndex = Array.from(items).findIndex(item => item.matches(':focus, .focused'));
    let newIndex = currentIndex + direction;

    if (newIndex < 0) newIndex = items.length - 1;
    if (newIndex >= items.length) newIndex = 0;

    items.forEach(item => item.classList.remove('focused'));
    items[newIndex].classList.add('focused');
    items[newIndex].focus();
  }

  toggleCartDropdown() {
    if (!this.cartDropdown) return;

    const isOpen = this.cartDropdown.classList.contains('header__cart-dropdown--open');

    if (isOpen) {
      this.closeCartDropdown();
    } else {
      this.openCartDropdown();
    }
  }

  openCartDropdown() {
    if (!this.cartDropdown) return;
    this.renderCartDropdown();
    this.cartDropdown.classList.add('header__cart-dropdown--open');
  }

  closeCartDropdown() {
    if (!this.cartDropdown) return;
    this.cartDropdown.classList.remove('header__cart-dropdown--open');
  }

  renderCartDropdown() {
    if (!this.cartDropdown) return;

    const cart = store.getCart();
    const subtotal = store.getCartSubtotal();

    if (cart.length === 0) {
      this.cartDropdown.innerHTML = `
        <div class="cart-dropdown__empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          <p>Your cart is empty</p>
          <a href="/category.html" class="btn btn--primary btn--sm">Continue Shopping</a>
        </div>
      `;
      return;
    }

    this.cartDropdown.innerHTML = `
      <div class="cart-dropdown__header">
        <h3>Shopping Cart (${cart.length})</h3>
      </div>
      <div class="cart-dropdown__items" role="list">
        ${cart.map(item => `
          <div class="cart-dropdown__item" role="listitem" data-product-id="${item.productId}" data-variant-id="${item.variantId || ''}">
            <img class="cart-dropdown__item-image" src="${item.image}" alt="${this.escapeHtml(item.name)}" loading="lazy">
            <div class="cart-dropdown__item-details">
              <h4 class="cart-dropdown__item-name">${this.escapeHtml(item.name)}</h4>
              ${item.variant ? `<span class="cart-dropdown__item-variant">${this.escapeHtml(item.variant)}</span>` : ''}
              <div class="cart-dropdown__item-price-row">
                <span class="cart-dropdown__item-price">${store.formatPrice(item.price)}</span>
                <div class="cart-dropdown__quantity">
                  <button class="quantity-btn quantity-btn--decrease" aria-label="Decrease quantity" type="button">−</button>
                  <span class="quantity-value" aria-live="polite">${item.quantity}</span>
                  <button class="quantity-btn quantity-btn--increase" aria-label="Increase quantity" type="button">+</button>
                </div>
              </div>
            </div>
            <button class="cart-dropdown__item-remove" aria-label="Remove ${this.escapeHtml(item.name)}" type="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        `).join('')}
      </div>
      <div class="cart-dropdown__footer">
        <div class="cart-dropdown__subtotal">
          <span>Subtotal</span>
          <span>${store.formatPrice(subtotal)}</span>
        </div>
        <a href="/cart.html" class="btn btn--primary btn--block">View Cart</a>
        <a href="/checkout.html" class="btn btn--secondary btn--block">Checkout</a>
      </div>
    `;
  }

  handleCartAction(e) {
    const item = e.target.closest('.cart-dropdown__item');
    if (!item) return;

    const productId = item.dataset.productId;
    const variantId = item.dataset.variantId || null;

    if (e.target.closest('.quantity-btn--increase')) {
      e.preventDefault();
      this.updateCartQuantity(productId, variantId, 1);
    } else if (e.target.closest('.quantity-btn--decrease')) {
      e.preventDefault();
      this.updateCartQuantity(productId, variantId, -1);
    } else if (e.target.closest('.cart-dropdown__item-remove')) {
      e.preventDefault();
      this.removeFromCart(productId, variantId);
    }
  }

  async updateCartQuantity(productId, variantId, delta) {
    const cart = store.getCart();
    const item = cart.find(i => i.productId === productId && i.variantId === variantId);
    if (!item) return;

    const newQuantity = item.quantity + delta;
    if (newQuantity < 1) {
      this.removeFromCart(productId, variantId);
      return;
    }

    try {
      await api.cart.update(productId, newQuantity, variantId);
      this.renderCartDropdown();
      this.renderCartCount();
      window.dispatchEvent(new CustomEvent('cart:updated'));
    } catch (error) {
      toast.error(error.message || 'Failed to update cart');
    }
  }

  async removeFromCart(productId, variantId) {
    try {
      await api.cart.remove(productId, variantId);
      this.renderCartDropdown();
      this.renderCartCount();
      window.dispatchEvent(new CustomEvent('cart:updated'));
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error(error.message || 'Failed to remove item');
    }
  }

  renderCartCount() {
    const countElements = this.header.querySelectorAll('.header__cart-count');
    const count = store.getCartCount();

    countElements.forEach(el => {
      el.textContent = count;
      el.classList.toggle('header__cart-count--visible', count > 0);
      el.setAttribute('aria-label', `${count} item${count !== 1 ? 's' : ''} in cart`);
    });
  }

  toggleUserMenu() {
    if (!this.userMenu) return;

    const isOpen = this.userMenu.classList.contains('header__user-menu--open');

    if (isOpen) {
      this.closeUserMenu();
    } else {
      this.openUserMenu();
    }
  }

  openUserMenu() {
    if (!this.userMenu) return;
    this.renderUserMenu();
    this.userMenu.classList.add('header__user-menu--open');
  }

  closeUserMenu() {
    if (!this.userMenu) return;
    this.userMenu.classList.remove('header__user-menu--open');
  }

  renderUserMenu() {
    if (!this.userMenu) return;

    const user = store.getUser();

    if (user) {
      this.userMenu.innerHTML = `
        <div class="user-menu__header">
          <div class="user-menu__avatar">
            ${user.name.charAt(0).toUpperCase()}
          </div>
          <div class="user-menu__info">
            <span class="user-menu__name">${this.escapeHtml(user.name)}</span>
            <span class="user-menu__email">${this.escapeHtml(user.email)}</span>
          </div>
        </div>
        <div class="user-menu__divider"></div>
        <nav class="user-menu__nav" role="menu">
          <a href="/profile.html" class="user-menu__item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            My Account
          </a>
          <a href="/orders.html" class="user-menu__item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            My Orders
          </a>
          <a href="/wishlist.html" class="user-menu__item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            Wishlist
          </a>
          <a href="/profile.html#addresses" class="user-menu__item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            Addresses
          </a>
          <a href="/profile.html#settings" class="user-menu__item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            Settings
          </a>
        </nav>
        <div class="user-menu__divider"></div>
        <button class="user-menu__item user-menu__item--danger" type="button" id="header-logout-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
      `;

      // Bind logout
      const logoutBtn = this.userMenu.querySelector('#header-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
          await api.user.logout();
          this.closeUserMenu();
          this.renderUserMenu();
          window.dispatchEvent(new CustomEvent('user:logout'));
          toast.success('Logged out successfully');
        });
      }
    } else {
      this.userMenu.innerHTML = `
        <div class="user-menu__guest">
          <p>Welcome! Please sign in to your account.</p>
          <div class="user-menu__actions">
            <a href="/login.html" class="btn btn--ghost btn--block">Sign In</a>
            <a href="/register.html" class="btn btn--primary btn--block">Create Account</a>
          </div>
        </div>
      `;
    }
  }

  openMobileMenu() {
    if (!this.mobileMenu || !this.mobileMenuOverlay) return;
    this.mobileMenu.classList.add('header__mobile-menu--open');
    this.mobileMenuOverlay.classList.add('header__mobile-overlay--open');
    document.body.style.overflow = 'hidden';

    // Focus first focusable element
    const firstFocusable = this.mobileMenu.querySelector('a, button, input');
    if (firstFocusable) firstFocusable.focus();
  }

  closeMobileMenu() {
    if (!this.mobileMenu || !this.mobileMenuOverlay) return;
    this.mobileMenu.classList.remove('header__mobile-menu--open');
    this.mobileMenuOverlay.classList.remove('header__mobile-overlay--open');
    document.body.style.overflow = '';
  }

  toggleWishlistPage() {
    window.location.href = '/wishlist.html';
  }

  updateWishlistCount() {
    const countElements = this.header.querySelectorAll('.header__wishlist-count');
    const count = store.getWishlist().length;

    countElements.forEach(el => {
      el.textContent = count;
      el.classList.toggle('header__wishlist-count--visible', count > 0);
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Singleton instance
export const header = new HeaderComponent();

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => header.init());
} else {
  header.init();
}

export default header;