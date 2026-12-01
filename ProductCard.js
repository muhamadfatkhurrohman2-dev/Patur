/**
 * Fatur Store - Product Card Component
 * Reusable product card with variants, wishlist, quick view, add to cart
 */

import { store } from '../store.js';
import { api } from '../api.js';
import { modal } from './Modal.js';
import { toast } from './Toast.js';

class ProductCardComponent {
  constructor() {
    this.cards = new Map();
    this.quickViewCache = new Map();
  }

  /**
   * Render a product card
   * @param {Object} product - Product data
   * @param {Object} options - Render options
   * @returns {string} HTML string
   */
  render(product, options = {}) {
    const {
      variant = 'default', // 'default', 'compact', 'horizontal', 'featured'
      showWishlist = true,
      showQuickView = true,
      showAddToCart = true,
      showRating = true,
      showBadge = true,
      className = '',
      onAddToCart,
      onWishlistToggle,
      onQuickView
    } = options;

    const isOnSale = product.compareAtPrice && product.compareAtPrice > product.price;
    const discountPercent = isOnSale ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
    const isNew = product.isNew || (product.createdAt && (Date.now() - new Date(product.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000);
    const isOutOfStock = (product.stock || 0) === 0 && !product.variants?.some(v => (v.stock || 0) > 0);
    const isLowStock = (product.stock || 0) > 0 && (product.stock || 0) <= 5 && !product.variants?.length;
    const avgRating = product.rating?.average || 0;
    const reviewCount = product.rating?.count || 0;
    const inWishlist = store.isInWishlist(product.id);

    const badges = [];
    if (showBadge) {
      if (isOnSale) badges.push({ type: 'sale', label: `-${discountPercent}%` });
      if (isNew) badges.push({ type: 'new', label: 'New' });
      if (product.isBestseller) badges.push({ type: 'bestseller', label: 'Bestseller' });
      if (isOutOfStock) badges.push({ type: 'out-of-stock', label: 'Out of Stock' });
      else if (isLowStock) badges.push({ type: 'low-stock', label: 'Only few left' });
    }

    const variantOptions = product.variants?.filter(v => (v.stock || 0) > 0) || [];
    const hasVariants = variantOptions.length > 0;
    const firstVariant = variantOptions[0];

    let cardHtml = '';

    switch (variant) {
      case 'compact':
        cardHtml = this.renderCompact(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, hasVariants, firstVariant });
        break;
      case 'horizontal':
        cardHtml = this.renderHorizontal(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, showAddToCart, hasVariants, firstVariant });
        break;
      case 'featured':
        cardHtml = this.renderFeatured(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, showAddToCart, showQuickView, hasVariants, variantOptions });
        break;
      default:
        cardHtml = this.renderDefault(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, showAddToCart, showQuickView, hasVariants, variantOptions, firstVariant });
    }

    return `
      <article class="product-card product-card--${variant} ${className}" data-product-id="${product.id}" data-product-slug="${product.slug}">
        ${cardHtml}
      </article>
    `;
  }

  renderDefault(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, showAddToCart, showQuickView, hasVariants, variantOptions, firstVariant }) {
    return `
      <div class="product-card__image-wrapper">
        <a href="/product.html?slug=${product.slug}" class="product-card__link" aria-label="View ${this.escapeHtml(product.name)}">
          <img class="product-card__image"
               src="${product.images?.[0] || '/images/placeholder.jpg'}"
               alt="${this.escapeHtml(product.name)}"
               loading="lazy"
               width="300" height="300">
          ${product.images?.[1] ? `
            <img class="product-card__image--hover"
                 src="${product.images[1]}"
                 alt=""
                 loading="lazy"
                 width="300" height="300">
          ` : ''}
        </a>
        ${badges.length > 0 ? `
          <div class="product-card__badges" aria-label="Product badges">
            ${badges.map(badge => `<span class="product-badge product-badge--${badge.type}">${this.escapeHtml(badge.label)}</span>`).join('')}
          </div>
        ` : ''}
        <div class="product-card__actions">
          ${showWishlist ? `
            <button class="product-card__action product-card__action--wishlist ${inWishlist ? 'active' : ''}"
                    type="button"
                    aria-label="${inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}"
                    aria-pressed="${inWishlist}"
                    data-action="wishlist">
              <svg viewBox="0 0 24 24" fill="${inWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          ` : ''}
          ${showQuickView && !isOutOfStock ? `
            <button class="product-card__action product-card__action--quickview"
                    type="button"
                    aria-label="Quick view ${this.escapeHtml(product.name)}"
                    data-action="quickview">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          ` : ''}
        </div>
        ${isOutOfStock ? `<div class="product-card__overlay"><span class="product-card__overlay-text">Out of Stock</span></div>` : ''}
      </div>
      <div class="product-card__content">
        ${product.category ? `<span class="product-card__category">${this.escapeHtml(product.category)}</span>` : ''}
        <h3 class="product-card__name">
          <a href="/product.html?slug=${product.slug}">${this.escapeHtml(product.name)}</a>
        </h3>
        ${product.brand ? `<span class="product-card__brand">${this.escapeHtml(product.brand)}</span>` : ''}
        ${showRating && reviewCount > 0 ? `
          <div class="product-card__rating" aria-label="Rated ${avgRating} out of 5, ${reviewCount} reviews">
            ${this.renderStars(avgRating)}
            <span class="product-card__review-count">(${reviewCount})</span>
          </div>
        ` : ''}
        <div class="product-card__price-row">
          <span class="product-card__price">${store.formatPrice(product.price)}</span>
          ${product.compareAtPrice && product.compareAtPrice > product.price ? `
            <span class="product-card__compare-price">${store.formatPrice(product.compareAtPrice)}</span>
          ` : ''}
        </div>
        ${hasVariants && variantOptions.length <= 3 ? `
          <div class="product-card__variants" role="group" aria-label="Select variant">
            ${variantOptions.map((v, i) => `
              <button class="product-card__variant ${i === 0 ? 'active' : ''}"
                      type="button"
                      data-variant-id="${v.id}"
                      aria-pressed="${i === 0}"
                      ${(v.stock || 0) === 0 ? 'disabled' : ''}>
                ${this.escapeHtml(v.name)}
              </button>
            `).join('')}
          </div>
        ` : ''}
        ${showAddToCart && !isOutOfStock ? `
          <button class="btn btn--primary btn--block product-card__add-to-cart"
                  type="button"
                  data-action="add-to-cart"
                  ${hasVariants && variantOptions.length > 3 ? 'data-has-variants="true"' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn__icon">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            Add to Cart
          </button>
        ` : ''}
        ${isOutOfStock ? `
          <button class="btn btn--outline btn--block product-card__notify-me" type="button" data-action="notify-me">
            Notify Me
          </button>
        ` : ''}
      </div>
    `;
  }

  renderCompact(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, hasVariants, firstVariant }) {
    return `
      <div class="product-card__image-wrapper">
        <a href="/product.html?slug=${product.slug}" class="product-card__link">
          <img class="product-card__image"
               src="${product.images?.[0] || '/images/placeholder.jpg'}"
               alt="${this.escapeHtml(product.name)}"
               loading="lazy"
               width="120" height="120">
        </a>
        ${badges.length > 0 ? `
          <div class="product-card__badges">
            ${badges.map(badge => `<span class="product-badge product-badge--${badge.type}">${this.escapeHtml(badge.label)}</span>`).join('')}
          </div>
        ` : ''}
      </div>
      <div class="product-card__content">
        <h4 class="product-card__name">
          <a href="/product.html?slug=${product.slug}">${this.escapeHtml(product.name)}</a>
        </h4>
        <div class="product-card__price-row">
          <span class="product-card__price">${store.formatPrice(product.price)}</span>
          ${product.compareAtPrice && product.compareAtPrice > product.price ? `
            <span class="product-card__compare-price">${store.formatPrice(product.compareAtPrice)}</span>
          ` : ''}
        </div>
        ${showRating && reviewCount > 0 ? `
          <div class="product-card__rating">
            ${this.renderStars(avgRating, 'sm')}
            <span class="product-card__review-count">(${reviewCount})</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  renderHorizontal(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, showAddToCart, hasVariants, firstVariant }) {
    return `
      <div class="product-card__image-wrapper product-card__image-wrapper--horizontal">
        <a href="/product.html?slug=${product.slug}" class="product-card__link">
          <img class="product-card__image"
               src="${product.images?.[0] || '/images/placeholder.jpg'}"
               alt="${this.escapeHtml(product.name)}"
               loading="lazy"
               width="200" height="200">
        </a>
        ${badges.length > 0 ? `
          <div class="product-card__badges">
            ${badges.map(badge => `<span class="product-badge product-badge--${badge.type}">${this.escapeHtml(badge.label)}</span>`).join('')}
          </div>
        ` : ''}
        ${showWishlist ? `
          <button class="product-card__action product-card__action--wishlist ${inWishlist ? 'active' : ''}"
                  type="button"
                  aria-label="${inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}"
                  aria-pressed="${inWishlist}"
                  data-action="wishlist">
            <svg viewBox="0 0 24 24" fill="${inWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        ` : ''}
      </div>
      <div class="product-card__content product-card__content--horizontal">
        ${product.category ? `<span class="product-card__category">${this.escapeHtml(product.category)}</span>` : ''}
        <h3 class="product-card__name">
          <a href="/product.html?slug=${product.slug}">${this.escapeHtml(product.name)}</a>
        </h3>
        ${product.brand ? `<span class="product-card__brand">${this.escapeHtml(product.brand)}</span>` : ''}
        ${showRating && reviewCount > 0 ? `
          <div class="product-card__rating">
            ${this.renderStars(avgRating)}
            <span class="product-card__review-count">(${reviewCount})</span>
          </div>
        ` : ''}
        <div class="product-card__price-row">
          <span class="product-card__price">${store.formatPrice(product.price)}</span>
          ${product.compareAtPrice && product.compareAtPrice > product.price ? `
            <span class="product-card__compare-price">${store.formatPrice(product.compareAtPrice)}</span>
          ` : ''}
        </div>
        ${hasVariants && variantOptions.length <= 3 ? `
          <div class="product-card__variants" role="group" aria-label="Select variant">
            ${variantOptions.map((v, i) => `
              <button class="product-card__variant ${i === 0 ? 'active' : ''}"
                      type="button"
                      data-variant-id="${v.id}"
                      aria-pressed="${i === 0}"
                      ${(v.stock || 0) === 0 ? 'disabled' : ''}>
                ${this.escapeHtml(v.name)}
              </button>
            `).join('')}
          </div>
        ` : ''}
        ${showAddToCart && !isOutOfStock ? `
          <button class="btn btn--primary product-card__add-to-cart"
                  type="button"
                  data-action="add-to-cart"
                  ${hasVariants && variantOptions.length > 3 ? 'data-has-variants="true"' : ''}>
            Add to Cart
          </button>
        ` : ''}
      </div>
    `;
  }

  renderFeatured(product, { badges, isOutOfStock, inWishlist, avgRating, reviewCount, showRating, showWishlist, showAddToCart, showQuickView, hasVariants, variantOptions }) {
    return `
      <div class="product-card__image-wrapper product-card__image-wrapper--featured">
        <a href="/product.html?slug=${product.slug}" class="product-card__link">
          <img class="product-card__image"
               src="${product.images?.[0] || '/images/placeholder.jpg'}"
               alt="${this.escapeHtml(product.name)}"
               loading="eager"
               width="400" height="400">
        </a>
        ${badges.length > 0 ? `
          <div class="product-card__badges">
            ${badges.map(badge => `<span class="product-badge product-badge--${badge.type} product-badge--lg">${this.escapeHtml(badge.label)}</span>`).join('')}
          </div>
        ` : ''}
        <div class="product-card__actions">
          ${showWishlist ? `
            <button class="product-card__action product-card__action--wishlist ${inWishlist ? 'active' : ''}"
                    type="button"
                    aria-label="${inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}"
                    aria-pressed="${inWishlist}"
                    data-action="wishlist">
              <svg viewBox="0 0 24 24" fill="${inWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          ` : ''}
          ${showQuickView && !isOutOfStock ? `
            <button class="product-card__action product-card__action--quickview"
                    type="button"
                    aria-label="Quick view ${this.escapeHtml(product.name)}"
                    data-action="quickview">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          ` : ''}
        </div>
        ${isOutOfStock ? `<div class="product-card__overlay"><span class="product-card__overlay-text">Out of Stock</span></div>` : ''}
      </div>
      <div class="product-card__content product-card__content--featured">
        ${product.category ? `<span class="product-card__category">${this.escapeHtml(product.category)}</span>` : ''}
        <h2 class="product-card__name">
          <a href="/product.html?slug=${product.slug}">${this.escapeHtml(product.name)}</a>
        </h2>
        ${product.brand ? `<span class="product-card__brand">${this.escapeHtml(product.brand)}</span>` : ''}
        ${product.shortDescription ? `<p class="product-card__description">${this.escapeHtml(product.shortDescription)}</p>` : ''}
        ${showRating && reviewCount > 0 ? `
          <div class="product-card__rating">
            ${this.renderStars(avgRating, 'lg')}
            <span class="product-card__review-count">(${reviewCount} reviews)</span>
          </div>
        ` : ''}
        <div class="product-card__price-row">
          <span class="product-card__price product-card__price--lg">${store.formatPrice(product.price)}</span>
          ${product.compareAtPrice && product.compareAtPrice > product.price ? `
            <span class="product-card__compare-price product-card__compare-price--lg">${store.formatPrice(product.compareAtPrice)}</span>
          ` : ''}
        </div>
        ${hasVariants ? `
          <div class="product-card__variants" role="group" aria-label="Select variant">
            ${variantOptions.map((v, i) => `
              <button class="product-card__variant ${i === 0 ? 'active' : ''}"
                      type="button"
                      data-variant-id="${v.id}"
                      aria-pressed="${i === 0}"
                      ${(v.stock || 0) === 0 ? 'disabled' : ''}>
                ${this.escapeHtml(v.name)}
              </button>
            `).join('')}
          </div>
        ` : ''}
        <div class="product-card__actions-row">
          ${showAddToCart && !isOutOfStock ? `
            <button class="btn btn--primary btn--lg btn--block product-card__add-to-cart"
                    type="button"
                    data-action="add-to-cart"
                    ${hasVariants && variantOptions.length > 3 ? 'data-has-variants="true"' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn__icon">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              Add to Cart
            </button>
          ` : ''}
          ${isOutOfStock ? `
            <button class="btn btn--outline btn--lg btn--block product-card__notify-me" type="button" data-action="notify-me">
              Notify Me When Available
            </button>
          ` : ''}
        </div>
        ${product.features?.length ? `
          <ul class="product-card__features">
            ${product.features.map(f => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>${this.escapeHtml(f)}</li>`).join('')}
          </ul>
        ` : ''}
      </div>
    `;
  }

  renderStars(rating, size = 'md') {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    const sizeClass = size !== 'md' ? `star--${size}` : '';

    let stars = '';
    for (let i = 0; i < fullStars; i++) {
      stars += `<svg class="star star--filled ${sizeClass}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    }
    if (hasHalfStar) {
      stars += `<svg class="star star--half ${sizeClass}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="halfStar${Math.random()}" x2="1" y2="0"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs><polygon fill="url(#halfStar${Math.random()})" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    }
    for (let i = 0; i < emptyStars; i++) {
      stars += `<svg class="star ${sizeClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    }
    return stars;
  }

  /**
   * Initialize product cards in a container
   * @param {HTMLElement} container - Container element
   * @param {Array} products - Array of products
   * @param {Object} options - Render options
   */
  renderAll(container, products, options = {}) {
    if (!container) return;

    container.innerHTML = products.map(product => this.render(product, options)).join('');
    this.bindEvents(container);
  }

  /**
   * Bind events to product cards in container
   * @param {HTMLElement} container - Container element
   */
  bindEvents(container) {
    // Wishlist toggle
    container.querySelectorAll('[data-action="wishlist"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handleWishlistToggle(btn);
      });
    });

    // Quick view
    container.querySelectorAll('[data-action="quickview"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handleQuickView(btn);
      });
    });

    // Add to cart
    container.querySelectorAll('[data-action="add-to-cart"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handleAddToCart(btn);
      });
    });

    // Notify me
    container.querySelectorAll('[data-action="notify-me"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handleNotifyMe(btn);
      });
    });

    // Variant selection
    container.querySelectorAll('.product-card__variant').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handleVariantSelect(btn);
      });
    });
  }

  async handleWishlistToggle(btn) {
    const card = btn.closest('.product-card');
    if (!card) return;

    const productId = card.dataset.productId;
    const isActive = btn.classList.contains('active');

    try {
      const result = await api.wishlist.toggle(productId);

      if (result.data.added) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        btn.querySelector('svg').setAttribute('fill', 'currentColor');
        toast.success('Added to wishlist');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
        btn.querySelector('svg').setAttribute('fill', 'none');
        toast.success('Removed from wishlist');
      }

      window.dispatchEvent(new CustomEvent('wishlist:updated'));
    } catch (error) {
      toast.error(error.message || 'Failed to update wishlist');
    }
  }

  async handleQuickView(btn) {
    const card = btn.closest('.product-card');
    if (!card) return;

    const productId = card.dataset.productId;
    const productSlug = card.dataset.productSlug;

    // Check cache first
    if (this.quickViewCache.has(productId)) {
      this.showQuickViewModal(this.quickViewCache.get(productId));
      return;
    }

    try {
      // Show loading modal
      const modalId = modal.create({
        title: 'Quick View',
        content: '<div class="quick-view__loading"><span class="spinner"></span><p>Loading...</p></div>',
        size: 'lg',
        closable: true,
        onOpen: () => modal.open(modalId)
      });

      const response = await api.products.getById(productId);
      const product = response.data;

      // Cache the product
      this.quickViewCache.set(productId, product);

      // Update modal content
      this.showQuickViewModal(product, modalId);
    } catch (error) {
      toast.error(error.message || 'Failed to load product');
      modal.closeAll();
    }
  }

  showQuickViewModal(product, existingModalId = null) {
    const isOutOfStock = (product.stock || 0) === 0 && !product.variants?.some(v => (v.stock || 0) > 0);
    const hasVariants = product.variants?.length > 0;
    const variantOptions = product.variants?.filter(v => (v.stock || 0) > 0) || [];

    const content = `
      <div class="quick-view">
        <div class="quick-view__gallery">
          <div class="quick-view__main-image">
            <img src="${product.images?.[0] || '/images/placeholder.jpg'}" alt="${this.escapeHtml(product.name)}" id="quick-view-main-img">
          </div>
          ${product.images?.length > 1 ? `
            <div class="quick-view__thumbnails" role="group" aria-label="Product images">
              ${product.images.map((img, i) => `
                <button class="quick-view__thumb ${i === 0 ? 'active' : ''}"
                        type="button"
                        data-image="${img}"
                        aria-label="View image ${i + 1}"
                        aria-pressed="${i === 0}">
                  <img src="${img}" alt="" loading="lazy">
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div class="quick-view__info">
          ${product.category ? `<span class="quick-view__category">${this.escapeHtml(product.category)}</span>` : ''}
          <h2 class="quick-view__name">${this.escapeHtml(product.name)}</h2>
          ${product.brand ? `<span class="quick-view__brand">${this.escapeHtml(product.brand)}</span>` : ''}

          <div class="quick-view__rating">
            ${this.renderStars(product.rating?.average || 0, 'lg')}
            <span class="quick-view__review-count">(${product.rating?.count || 0} reviews)</span>
          </div>

          <div class="quick-view__price-row">
            <span class="quick-view__price">${store.formatPrice(product.price)}</span>
            ${product.compareAtPrice && product.compareAtPrice > product.price ? `
              <span class="quick-view__compare-price">${store.formatPrice(product.compareAtPrice)}</span>
            ` : ''}
          </div>

          <p class="quick-view__description">${this.escapeHtml(product.shortDescription || product.description)}</p>

          ${hasVariants && variantOptions.length > 0 ? `
            <div class="quick-view__variants">
              <label class="quick-view__variant-label">Select Option:</label>
              <div class="quick-view__variant-options" role="radiogroup" aria-label="Product variants">
                ${variantOptions.map((v, i) => `
                  <label class="quick-view__variant-option ${i === 0 ? 'active' : ''} ${(v.stock || 0) === 0 ? 'disabled' : ''}">
                    <input type="radio" name="quick-view-variant" value="${v.id}" ${i === 0 ? 'checked' : ''} ${(v.stock || 0) === 0 ? 'disabled' : ''} aria-label="${this.escapeHtml(v.name)}">
                    <span class="quick-view__variant-name">${this.escapeHtml(v.name)}</span>
                    ${v.price && v.price !== product.price ? `<span class="quick-view__variant-price">${store.formatPrice(v.price)}</span>` : ''}
                  </label>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${!isOutOfStock ? `
            <div class="quick-view__quantity">
              <label for="quick-view-qty">Quantity:</label>
              <div class="quantity-selector">
                <button class="quantity-btn quantity-btn--decrease" type="button" aria-label="Decrease">−</button>
                <input type="number" id="quick-view-qty" class="quantity-input" value="1" min="1" max="${product.stock || 99}" aria-label="Quantity">
                <button class="quantity-btn quantity-btn--increase" type="button" aria-label="Increase">+</button>
              </div>
            </div>

            <div class="quick-view__actions">
              <button class="btn btn--primary btn--lg btn--block quick-view__add-to-cart"
                      type="button"
                      data-product-id="${product.id}"
                      ${hasVariants ? 'data-has-variants="true"' : ''}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn__icon">
                  <circle cx="9" cy="21" r="1"/>
                  <circle cx="20" cy="21" r="1"/>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
                Add to Cart
              </button>
              <button class="btn btn--outline btn--lg btn--block quick-view__wishlist" type="button" data-product-id="${product.id}" data-action="wishlist">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                Save for Later
              </button>
            </div>
          ` : `
            <div class="quick-view__out-of-stock">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              <p>This product is currently out of stock</p>
              <button class="btn btn--outline quick-view__notify-me" type="button" data-product-id="${product.id}" data-action="notify-me">Notify Me</button>
            </div>
          `}

          <div class="quick-view__meta">
            <div class="quick-view__meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              <span>Free shipping on orders over $50</span>
            </div>
            <div class="quick-view__meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9"/><path d="M21 3v5h-5"/></svg>
              <span>30-day easy returns</span>
            </div>
            <div class="quick-view__meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h12M10 4v4M14 4v4"/></svg>
              <span>Secure payment</span>
            </div>
          </div>
        </div>
      </div>
    `;

    if (existingModalId) {
      modal.updateContent(existingModalId, content);
      modal.updateTitle(existingModalId, product.name);
      this.bindQuickViewEvents(existingModalId, product);
    } else {
      const modalId = modal.create({
        title: product.name,
        content,
        size: 'lg',
        closable: true,
        onOpen: (modalData) => {
          this.bindQuickViewEvents(modalId, product);
        }
      });
      modal.open(modalId);
    }
  }

  bindQuickViewEvents(modalId, product) {
    const modalDialog = document.getElementById(modalId)?.querySelector('.modal__dialog');
    if (!modalDialog) return;

    // Thumbnail click
    modalDialog.querySelectorAll('.quick-view__thumb').forEach(thumb => {
      thumb.addEventListener('click', () => {
        const mainImg = modalDialog.querySelector('#quick-view-main-img');
        if (mainImg) mainImg.src = thumb.dataset.image;
        modalDialog.querySelectorAll('.quick-view__thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    // Variant selection
    modalDialog.querySelectorAll('.quick-view__variant-option').forEach(option => {
      option.addEventListener('click', () => {
        const input = option.querySelector('input');
        if (input && !input.disabled) {
          input.checked = true;
          modalDialog.querySelectorAll('.quick-view__variant-option').forEach(o => o.classList.remove('active'));
          option.classList.add('active');
        }
      });
    });

    // Quantity controls
    const qtyInput = modalDialog.querySelector('.quantity-input');
    const decreaseBtn = modalDialog.querySelector('.quantity-btn--decrease');
    const increaseBtn = modalDialog.querySelector('.quantity-btn--increase');

    if (decreaseBtn) {
      decreaseBtn.addEventListener('click', () => {
        const current = parseInt(qtyInput.value) || 1;
        if (current > 1) qtyInput.value = current - 1;
      });
    }
    if (increaseBtn) {
      increaseBtn.addEventListener('click', () => {
        const current = parseInt(qtyInput.value) || 1;
        const max = parseInt(qtyInput.max) || 99;
        if (current < max) qtyInput.value = current + 1;
      });
    }

    // Add to cart
    const addToCartBtn = modalDialog.querySelector('.quick-view__add-to-cart');
    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', async () => {
        const quantity = parseInt(qtyInput?.value) || 1;
        let variantId = null;

        if (product.variants?.length > 0) {
          const selectedVariant = modalDialog.querySelector('input[name="quick-view-variant"]:checked');
          if (selectedVariant) {
            variantId = selectedVariant.value;
          }
        }

        try {
          await api.cart.add(product.id, quantity, variantId);
          toast.success('Added to cart');
          modal.close(modalId);
          window.dispatchEvent(new CustomEvent('cart:updated'));
        } catch (error) {
          toast.error(error.message || 'Failed to add to cart');
        }
      });
    }

    // Wishlist
    const wishlistBtn = modalDialog.querySelector('.quick-view__wishlist');
    if (wishlistBtn) {
      wishlistBtn.addEventListener('click', async () => {
        try {
          const result = await api.wishlist.toggle(product.id);
          if (result.data.added) {
            toast.success('Added to wishlist');
          } else {
            toast.success('Removed from wishlist');
          }
          window.dispatchEvent(new CustomEvent('wishlist:updated'));
        } catch (error) {
          toast.error(error.message || 'Failed to update wishlist');
        }
      });
    }

    // Notify me
    const notifyBtn = modalDialog.querySelector('.quick-view__notify-me');
    if (notifyBtn) {
      notifyBtn.addEventListener('click', () => this.handleNotifyMe(notifyBtn));
    }
  }

  async handleAddToCart(btn) {
    const card = btn.closest('.product-card');
    if (!card) return;

    const productId = card.dataset.productId;
    const hasVariants = btn.dataset.hasVariants === 'true';
    let variantId = null;
    let quantity = 1;

    if (hasVariants) {
      const selectedVariant = card.querySelector('.product-card__variant.active');
      if (selectedVariant) {
        variantId = selectedVariant.dataset.variantId;
      } else {
        toast.warning('Please select a variant');
        return;
      }
    }

    try {
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="btn__spinner"></span>Adding...';

      await api.cart.add(productId, quantity, variantId);

      toast.success('Added to cart');
      btn.innerHTML = originalText;
      btn.disabled = false;
      window.dispatchEvent(new CustomEvent('cart:updated'));
    } catch (error) {
      toast.error(error.message || 'Failed to add to cart');
      btn.disabled = false;
    }
  }

  async handleNotifyMe(btn) {
    const productId = btn.dataset.productId || btn.closest('.product-card')?.dataset.productId;
    if (!productId) return;

    const product = store.getProductById(productId);
    if (!product) return;

    const modalId = modal.create({
      title: 'Notify When Available',
      content: `
        <div class="notify-form">
          <p>We'll let you know when "${this.escapeHtml(product.name)}" is back in stock.</p>
          <form id="notify-form">
            <div class="form-group">
              <label for="notify-email">Email Address</label>
              <input type="email" id="notify-email" class="form-input" required placeholder="your@email.com" autocomplete="email">
            </div>
            <div class="form-group">
              <label for="notify-phone">Phone (optional)</label>
              <input type="tel" id="notify-phone" class="form-input" placeholder="+1 (555) 000-0000" autocomplete="tel">
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn--ghost" data-modal-close>Cancel</button>
              <button type="submit" class="btn btn--primary">Notify Me</button>
            </div>
          </form>
        </div>
      `,
      size: 'sm',
      onOpen: (modalData) => {
        const form = modalData.dialog.querySelector('#notify-form');
        const emailInput = modalData.dialog.querySelector('#notify-email');

        if (form) {
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();

            if (!email) {
              toast.error('Please enter your email');
              return;
            }

            // In a real app, this would call an API
            toast.success('You will be notified when this product is available!');
            modal.close(modalId);
          });
        }

        if (emailInput) emailInput.focus();
      }
    });
    modal.open(modalId);
  }

  handleVariantSelect(btn) {
    const card = btn.closest('.product-card');
    if (!card) return;

    card.querySelectorAll('.product-card__variant').forEach(v => {
      v.classList.remove('active');
      v.setAttribute('aria-pressed', 'false');
    });

    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Singleton instance
export const productCard = new ProductCardComponent();

export default productCard;