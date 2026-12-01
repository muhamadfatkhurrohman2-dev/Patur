/**
 * Fatur Store - Product Carousel Component
 * Horizontal scrolling product carousel with navigation, autoplay, and responsive breakpoints
 */

import { store } from '../store.js';
import { api } from '../api.js';
import { productCard } from './ProductCard.js';

class ProductCarouselComponent {
  constructor() {
    this.carousels = new Map();
    this.resizeObserver = null;
  }

  /**
   * Initialize a product carousel
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Carousel options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    const carouselId = element.id || `product-carousel-${Date.now()}`;
    element.id = carouselId;

    const config = {
      products: options.products || [],
      apiEndpoint: options.apiEndpoint || null,
      apiParams: options.apiParams || {},
      title: options.title || '',
      subtitle: options.subtitle || '',
      showViewAll: options.showViewAll !== false,
      viewAllUrl: options.viewAllUrl || '/category.html',
      viewAllText: options.viewAllText || 'View All',
      slidesPerView: options.slidesPerView || this.getDefaultSlidesPerView(),
      gap: options.gap || 24,
      autoplay: options.autoplay || false,
      autoplayInterval: options.autoplayInterval || 4000,
      pauseOnHover: options.pauseOnHover !== false,
      showArrows: options.showArrows !== false,
      showPagination: options.showPagination || false,
      loop: options.loop || false,
      swipeEnabled: options.swipeEnabled !== false,
      keyboardNav: options.keyboardNav !== false,
      productCardOptions: options.productCardOptions || { variant: 'default' },
      onProductClick: options.onProductClick || null,
      onAddToCart: options.onAddToCart || null,
      ...options
    };

    // Build carousel HTML
    this.buildCarousel(element, config);

    // Initialize state
    const state = {
      element,
      config,
      currentIndex: 0,
      maxIndex: 0,
      isAnimating: false,
      autoplayTimer: null,
      isPaused: false,
      touchStartX: 0,
      scrollStartX: 0,
      slideWidth: 0,
      visibleSlides: 0,
      resizeObserver: null
    };

    this.carousels.set(carouselId, state);
    this.bindEvents(state);
    this.calculateDimensions(state);
    this.updateCarousel(state);

    // Load products if API endpoint provided
    if (config.apiEndpoint && config.products.length === 0) {
      this.loadProducts(carouselId);
    } else if (config.products.length > 0) {
      this.renderProducts(state);
    }

    // Setup resize observer
    this.setupResizeObserver(state);

    return carouselId;
  }

  /**
   * Get default slides per view based on screen size
   * @returns {Object} Responsive slides per view config
   */
  getDefaultSlidesPerView() {
    return {
      1200: 5,
      992: 4,
      768: 3,
      576: 2,
      0: 1
    };
  }

  /**
   * Build carousel HTML structure
   * @param {HTMLElement} element - Carousel container
   * @param {Object} config - Carousel configuration
   */
  buildCarousel(element, config) {
    const headerHtml = (config.title || config.subtitle) ? `
      <header class="product-carousel__header">
        ${config.title ? `<h2 class="product-carousel__title">${this.escapeHtml(config.title)}</h2>` : ''}
        ${config.subtitle ? `<p class="product-carousel__subtitle">${this.escapeHtml(config.subtitle)}</p>` : ''}
        ${config.showViewAll ? `
          <a href="${config.viewAllUrl}" class="product-carousel__view-all" aria-label="${this.escapeHtml(config.viewAllText)}">
            ${this.escapeHtml(config.viewAllText)}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
        ` : ''}
      </header>
    ` : '';

    const arrowsHtml = config.showArrows ? `
      <div class="product-carousel__navigation" aria-label="Carousel navigation">
        <button class="product-carousel__arrow product-carousel__arrow--prev" type="button" aria-label="Previous products" disabled>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button class="product-carousel__arrow product-carousel__arrow--next" type="button" aria-label="Next products">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    ` : '';

    const paginationHtml = config.showPagination ? `
      <nav class="product-carousel__pagination" aria-label="Carousel pages"></nav>
    ` : '';

    element.innerHTML = `
      ${headerHtml}
      <div class="product-carousel__viewport" role="region" aria-label="${config.title || 'Products'}" tabindex="0">
        <div class="product-carousel__track" role="list"></div>
      </div>
      ${arrowsHtml}
      ${paginationHtml}
    `;

    element.classList.add('product-carousel');
  }

  /**
   * Bind events to carousel
   * @param {Object} state - Carousel state
   */
  bindEvents(state) {
    const { element, config } = state;

    // Arrow navigation
    const prevBtn = element.querySelector('.product-carousel__arrow--prev');
    const nextBtn = element.querySelector('.product-carousel__arrow--next');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prev(state));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.next(state));
    }

    // Pagination
    element.addEventListener('click', (e) => {
      const pageBtn = e.target.closest('.product-carousel__page');
      if (pageBtn) {
        const index = parseInt(pageBtn.dataset.pageIndex, 10);
        this.goToPage(state, index);
      }
    });

    // Pause on hover
    if (config.pauseOnHover) {
      const viewport = element.querySelector('.product-carousel__viewport');
      if (viewport) {
        viewport.addEventListener('mouseenter', () => this.pauseAutoplay(state));
        viewport.addEventListener('mouseleave', () => this.resumeAutoplay(state));
      }
    }

    // Keyboard navigation
    if (config.keyboardNav) {
      const viewport = element.querySelector('.product-carousel__viewport');
      if (viewport) {
        viewport.addEventListener('keydown', (e) => this.handleKeydown(state, e));
      }
    }

    // Touch/swipe support
    if (config.swipeEnabled) {
      this.bindTouchEvents(state);
    }

    // Scroll event for scroll-snap detection
    const viewport = element.querySelector('.product-carousel__viewport');
    if (viewport) {
      viewport.addEventListener('scroll', () => this.onScroll(state), { passive: true });
    }

    // Product card events
    this.bindProductEvents(state);
  }

  /**
   * Bind touch events for swipe
   * @param {Object} state - Carousel state
   */
  bindTouchEvents(state) {
    const { element, config } = state;
    const viewport = element.querySelector('.product-carousel__viewport');
    if (!viewport) return;

    let startX = 0;
    let startY = 0;
    let isSwiping = false;
    let initialScrollLeft = 0;

    viewport.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isSwiping = true;
      initialScrollLeft = viewport.scrollLeft;
      this.pauseAutoplay(state);
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (!isSwiping) return;
      const diffX = e.touches[0].clientX - startX;
      const diffY = e.touches[0].clientY - startY;

      // Allow vertical scrolling
      if (Math.abs(diffY) > Math.abs(diffX)) {
        isSwiping = false;
        return;
      }
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      isSwiping = false;

      const endX = e.changedTouches[0].clientX;
      const diffX = endX - startX;
      const threshold = state.slideWidth * 0.3;

      if (Math.abs(diffX) > threshold) {
        if (diffX > 0) {
          this.prev(state);
        } else {
          this.next(state);
        }
      }

      this.resumeAutoplay(state);
    }, { passive: true });
  }

  /**
   * Handle keyboard navigation
   * @param {Object} state - Carousel state
   * @param {KeyboardEvent} e - Keyboard event
   */
  handleKeydown(state, e) {
    const { config, currentIndex, maxIndex } = state;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        if (config.loop || currentIndex > 0) {
          this.prev(state);
        }
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (config.loop || currentIndex < maxIndex) {
          this.next(state);
        }
        break;
      case 'Home':
        e.preventDefault();
        this.goToPage(state, 0);
        break;
      case 'End':
        e.preventDefault();
        this.goToPage(state, maxIndex);
        break;
      case 'PageUp':
        e.preventDefault();
        this.prev(state);
        break;
      case 'PageDown':
        e.preventDefault();
        this.next(state);
        break;
    }
  }

  /**
   * Handle scroll event
   * @param {Object} state - Carousel state
   */
  onScroll(state) {
    const { element, config, slideWidth, visibleSlides } = state;
    const viewport = element.querySelector('.product-carousel__viewport');
    if (!viewport || slideWidth === 0) return;

    const scrollLeft = viewport.scrollLeft;
    const newIndex = Math.round(scrollLeft / (slideWidth * visibleSlides));

    if (newIndex !== state.currentIndex) {
      state.currentIndex = Math.max(0, Math.min(newIndex, state.maxIndex));
      this.updateNavigation(state);
      this.updatePagination(state);
    }
  }

  /**
   * Render products in carousel
   * @param {Object} state - Carousel state
   */
  renderProducts(state) {
    const { element, config } = state;
    const track = element.querySelector('.product-carousel__track');
    if (!track) return;

    track.innerHTML = config.products.map(product =>
      productCard.render(product, config.productCardOptions)
    ).join('');

    // Recalculate after render
    requestAnimationFrame(() => {
      this.calculateDimensions(state);
      this.updateCarousel(state);
      this.bindProductEvents(state);
    });
  }

  /**
   * Bind events to product cards
   * @param {Object} state - Carousel state
   */
  bindProductEvents(state) {
    const { element, config } = state;
    const track = element.querySelector('.product-carousel__track');
    if (!track) return;

    // Delegate events
    track.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      if (!card) return;

      const productId = card.dataset.productId;
      const product = config.products.find(p => p.id === productId);

      // Wishlist button
      if (e.target.closest('[data-action="wishlist"]')) {
        e.preventDefault();
        e.stopPropagation();
        return; // Handled by productCard
      }

      // Quick view button
      if (e.target.closest('[data-action="quickview"]')) {
        e.preventDefault();
        e.stopPropagation();
        return; // Handled by productCard
      }

      // Add to cart button
      if (e.target.closest('[data-action="add-to-cart"]')) {
        e.preventDefault();
        e.stopPropagation();
        return; // Handled by productCard
      }

      // Card click (navigate to product)
      if (config.onProductClick && !e.target.closest('button, a')) {
        config.onProductClick(product, e);
      } else if (product) {
        // Default: navigate to product page
        window.location.href = `/product.html?slug=${product.slug}`;
      }
    });
  }

  /**
   * Calculate carousel dimensions
   * @param {Object} state - Carousel state
   */
  calculateDimensions(state) {
    const { element, config } = state;
    const viewport = element.querySelector('.product-carousel__viewport');
    const track = element.querySelector('.product-carousel__track');
    const firstCard = track?.querySelector('.product-card');

    if (!viewport || !track || !firstCard) return;

    const cardStyle = getComputedStyle(firstCard);
    const cardWidth = firstCard.offsetWidth;
    const gap = parseInt(cardStyle.marginRight) || config.gap;
    const viewportWidth = viewport.offsetWidth;

    state.slideWidth = cardWidth + gap;
    state.visibleSlides = Math.max(1, Math.floor(viewportWidth / state.slideWidth));

    const totalProducts = config.products.length;
    state.maxIndex = Math.max(0, Math.ceil(totalProducts / state.visibleSlides) - 1);

    // Update pagination
    this.updatePagination(state);
  }

  /**
   * Update carousel UI
   * @param {Object} state - Carousel state
   */
  updateCarousel(state) {
    this.updateNavigation(state);
    this.updatePagination(state);
  }

  /**
   * Update navigation arrows
   * @param {Object} state - Carousel state
   */
  updateNavigation(state) {
    const { element, config, currentIndex, maxIndex } = state;

    const prevBtn = element.querySelector('.product-carousel__arrow--prev');
    const nextBtn = element.querySelector('.product-carousel__arrow--next');

    if (prevBtn) {
      const disabled = config.loop ? false : currentIndex === 0;
      prevBtn.disabled = disabled;
      prevBtn.setAttribute('aria-disabled', disabled);
    }

    if (nextBtn) {
      const disabled = config.loop ? false : currentIndex >= maxIndex;
      nextBtn.disabled = disabled;
      nextBtn.setAttribute('aria-disabled', disabled);
    }
  }

  /**
   * Update pagination
   * @param {Object} state - Carousel state
   */
  updatePagination(state) {
    const { element, config, currentIndex, maxIndex } = state;
    const pagination = element.querySelector('.product-carousel__pagination');

    if (!pagination || !config.showPagination) return;

    const totalPages = maxIndex + 1;
    if (totalPages <= 1) {
      pagination.innerHTML = '';
      return;
    }

    pagination.innerHTML = Array.from({ length: totalPages }, (_, i) => `
      <button class="product-carousel__page ${i === currentIndex ? 'active' : ''}"
              type="button"
              data-page-index="${i}"
              aria-label="Page ${i + 1} of ${totalPages}"
              aria-current="${i === currentIndex ? 'true' : 'false'}"></button>
    `).join('');
  }

  /**
   * Go to next page
   * @param {Object} state - Carousel state
   */
  next(state) {
    const { config, currentIndex, maxIndex, element } = state;
    if (currentIndex >= maxIndex) {
      if (config.loop) {
        this.goToPage(state, 0);
      }
      return;
    }
    this.goToPage(state, currentIndex + 1);
  }

  /**
   * Go to previous page
   * @param {Object} state - Carousel state
   */
  prev(state) {
    const { config, currentIndex, maxIndex } = state;
    if (currentIndex <= 0) {
      if (config.loop) {
        this.goToPage(state, maxIndex);
      }
      return;
    }
    this.goToPage(state, currentIndex - 1);
  }

  /**
   * Go to specific page
   * @param {Object} state - Carousel state
   * @param {number} pageIndex - Page index
   */
  goToPage(state, pageIndex) {
    const { element, config, currentIndex, maxIndex, slideWidth, visibleSlides, isAnimating } = state;

    if (isAnimating || pageIndex === currentIndex || pageIndex < 0 || pageIndex > maxIndex) return;

    state.isAnimating = true;
    state.currentIndex = pageIndex;

    const viewport = element.querySelector('.product-carousel__viewport');
    if (!viewport) return;

    const scrollAmount = pageIndex * slideWidth * visibleSlides;

    viewport.scrollTo({
      left: scrollAmount,
      behavior: 'smooth'
    });

    this.updateNavigation(state);
    this.updatePagination(state);

    // Reset animation flag
    setTimeout(() => {
      state.isAnimating = false;
    }, 500);
  }

  /**
   * Start autoplay
   * @param {Object} state - Carousel state
   */
  startAutoplay(state) {
    const { config } = state;
    if (!config.autoplay) return;

    this.stopAutoplay(state);

    state.autoplayTimer = setInterval(() => {
      if (!state.isPaused && !document.hidden) {
        const { currentIndex, maxIndex } = state;
        if (currentIndex >= maxIndex) {
          if (config.loop) {
            this.goToPage(state, 0);
          } else {
            this.stopAutoplay(state);
          }
        } else {
          this.next(state);
        }
      }
    }, config.autoplayInterval);
  }

  /**
   * Stop autoplay
   * @param {Object} state - Carousel state
   */
  stopAutoplay(state) {
    if (state.autoplayTimer) {
      clearInterval(state.autoplayTimer);
      state.autoplayTimer = null;
    }
  }

  /**
   * Pause autoplay
   * @param {Object} state - Carousel state
   */
  pauseAutoplay(state) {
    state.isPaused = true;
  }

  /**
   * Resume autoplay
   * @param {Object} state - Carousel state
   */
  resumeAutoplay(state) {
    state.isPaused = false;
  }

  /**
   * Setup resize observer for responsive updates
   * @param {Object} state - Carousel state
   */
  setupResizeObserver(state) {
    const { element } = state;
    const viewport = element.querySelector('.product-carousel__viewport');
    if (!viewport) return;

    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver((entries) => {
        entries.forEach(entry => {
          const carouselId = entry.target.closest('.product-carousel')?.id;
          if (carouselId) {
            const carouselState = this.carousels.get(carouselId);
            if (carouselState) {
              this.calculateDimensions(carouselState);
              this.updateCarousel(carouselState);
            }
          }
        });
      });
    }

    this.resizeObserver.observe(viewport);
  }

  /**
   * Load products from API
   * @param {string} carouselId - Carousel ID
   */
  async loadProducts(carouselId) {
    const state = this.carousels.get(carouselId);
    if (!state || !state.config.apiEndpoint) return;

    try {
      const response = await api.products.getAll(state.config.apiParams);
      const products = response.data;

      state.config.products = products;
      this.renderProducts(state);
      this.startAutoplay(state);
    } catch (error) {
      console.error('Failed to load products:', error);
      this.renderError(state);
    }
  }

  /**
   * Render error state
   * @param {Object} state - Carousel state
   */
  renderError(state) {
    const { element } = state;
    const track = element.querySelector('.product-carousel__track');
    if (track) {
      track.innerHTML = `
        <div class="product-carousel__error" role="alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <p>Failed to load products. Please try again later.</p>
          <button class="btn btn--outline" type="button" data-action="retry">Retry</button>
        </div>
      `;

      track.querySelector('[data-action="retry"]')?.addEventListener('click', () => {
        this.loadProducts(element.id);
      });
    }
  }

  /**
   * Add products to carousel
   * @param {string} carouselId - Carousel ID
   * @param {Array} products - Products to add
   * @param {boolean} prepend - Prepend instead of append
   */
  addProducts(carouselId, products, prepend = false) {
    const state = this.carousels.get(carouselId);
    if (!state) return;

    if (prepend) {
      state.config.products = [...products, ...state.config.products];
    } else {
      state.config.products = [...state.config.products, ...products];
    }

    this.renderProducts(state);
  }

  /**
   * Remove product from carousel
   * @param {string} carouselId - Carousel ID
   * @param {string} productId - Product ID to remove
   */
  removeProduct(carouselId, productId) {
    const state = this.carousels.get(carouselId);
    if (!state) return;

    state.config.products = state.config.products.filter(p => p.id !== productId);
    this.renderProducts(state);
  }

  /**
   * Update product in carousel
   * @param {string} carouselId - Carousel ID
   * @param {string} productId - Product ID to update
   * @param {Object} updates - Product updates
   */
  updateProduct(carouselId, productId, updates) {
    const state = this.carousels.get(carouselId);
    if (!state) return;

    const index = state.config.products.findIndex(p => p.id === productId);
    if (index !== -1) {
      state.config.products[index] = { ...state.config.products[index], ...updates };
      this.renderProducts(state);
    }
  }

  /**
   * Destroy carousel
   * @param {string} carouselId - Carousel ID
   */
  destroy(carouselId) {
    const state = this.carousels.get(carouselId);
    if (!state) return;

    this.stopAutoplay(state);

    if (this.resizeObserver) {
      const viewport = state.element.querySelector('.product-carousel__viewport');
      if (viewport) {
        this.resizeObserver.unobserve(viewport);
      }
    }

    state.element.innerHTML = '';
    state.element.classList.remove('product-carousel');
    this.carousels.delete(carouselId);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Singleton instance
export const productCarousel = new ProductCarouselComponent();

export default productCarousel;