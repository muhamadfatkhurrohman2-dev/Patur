/**
 * Fatur Store - Flash Sale Component
 * Countdown timer with discounted products
 */

import { store } from '../store.js';
import { api } from '../api.js';
import { productCard } from './ProductCard.js';

class FlashSaleComponent {
  constructor() {
    this.sale = null;
    this.countdownInterval = null;
  }

  /**
   * Initialize flash sale
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Sale options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    this.sale = element;
    const config = {
      title: options.title || 'Flash Sale',
      subtitle: options.subtitle || 'Limited time offers',
      endTime: options.endTime || this.getDefaultEndTime(),
      products: options.products || [],
      showCountdown: options.showCountdown !== false,
      showProgressBar: options.showProgressBar !== false,
      totalStock: options.totalStock || 100,
      soldCount: options.soldCount || 0,
      variant: options.variant || 'default',
      ...options
    };

    this.buildSale(element, config);
    this.bindEvents(config);

    if (config.showCountdown) {
      this.startCountdown(config);
    }

    if (!config.products.length) {
      this.loadProducts();
    }
  }

  /**
   * Get default end time (midnight tonight)
   * @returns {Date}
   */
  getDefaultEndTime() {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return end;
  }

  /**
   * Build flash sale HTML
   * @param {HTMLElement} element - Sale container
   * @param {Object} config - Sale configuration
   */
  buildSale(element, config) {
    element.innerHTML = `
      <section class="flash-sale flash-sale--${config.variant}" aria-labelledby="flash-sale-title">
        <div class="container">
          <!-- Header -->
          <div class="flash-sale__header">
            <div class="flash-sale__heading">
              <span class="flash-sale__badge">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
                Limited Time
              </span>
              <h2 id="flash-sale-title" class="flash-sale__title">${this.escapeHtml(config.title)}</h2>
              ${config.subtitle ? `<p class="flash-sale__subtitle">${this.escapeHtml(config.subtitle)}</p>` : ''}
            </div>

            ${config.showCountdown ? `
              <div class="flash-sale__countdown" role="timer" aria-live="polite" aria-atomic="true">
                <div class="countdown__item">
                  <span class="countdown__value" id="countdown-hours">00</span>
                  <span class="countdown__label">Hours</span>
                </div>
                <span class="countdown__separator">:</span>
                <div class="countdown__item">
                  <span class="countdown__value" id="countdown-minutes">00</span>
                  <span class="countdown__label">Mins</span>
                </div>
                <span class="countdown__separator">:</span>
                <div class="countdown__item">
                  <span class="countdown__value" id="countdown-seconds">00</span>
                  <span class="countdown__label">Secs</span>
                </div>
              </div>
            ` : ''}
          </div>

          ${config.showProgressBar ? `
            <div class="flash-sale__progress">
              <div class="flash-sale__progress-info">
                <span class="flash-sale__sold">${config.soldCount} sold</span>
                <span class="flash-sale__stock">${config.totalStock - config.soldCount} left in stock</span>
              </div>
              <div class="flash-sale__progress-bar" role="progressbar"
                   aria-valuenow="${config.soldCount}"
                   aria-valuemin="0"
                   aria-valuemax="${config.totalStock}">
                <div class="flash-sale__progress-fill" style="width: ${(config.soldCount / config.totalStock) * 100}%"></div>
              </div>
            </div>
          ` : ''}

          <!-- Products Grid -->
          <div class="flash-sale__products" id="flash-sale-products">
            ${config.products.map(product => `
              <div class="flash-sale__product" data-product-id="${product.id}">
                ${productCard.render(product, { variant: 'compact' })}
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    element.classList.add('flash-sale--initialized');
  }

  /**
   * Bind events
   * @param {Object} config - Sale configuration
   */
  bindEvents(config) {
    if (!this.sale) return;

    // Product interactions handled by ProductCard component
    // Additional flash sale specific events can be added here
  }

  /**
   * Start countdown timer
   * @param {Object} config - Sale configuration
   */
  startCountdown(config) {
    this.stopCountdown();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const endTime = new Date(config.endTime).getTime();
      const distance = endTime - now;

      if (distance < 0) {
        this.stopCountdown();
        this.handleSaleEnd();
        return;
      }

      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const hoursEl = this.sale.querySelector('#countdown-hours');
      const minutesEl = this.sale.querySelector('#countdown-minutes');
      const secondsEl = this.sale.querySelector('#countdown-seconds');

      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
      if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
    };

    updateCountdown();
    this.countdownInterval = setInterval(updateCountdown, 1000);
  }

  /**
   * Stop countdown timer
   */
  stopCountdown() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  /**
   * Handle sale end
   */
  handleSaleEnd() {
    if (!this.sale) return;

    const countdownEl = this.sale.querySelector('.flash-sale__countdown');
    if (countdownEl) {
      countdownEl.innerHTML = '<span class="countdown__ended">Sale Ended</span>';
    }

    // Disable add to cart buttons
    this.sale.querySelectorAll('.btn--primary').forEach(btn => {
      btn.disabled = true;
      btn.textContent = 'Sale Ended';
    });
  }

  /**
   * Update progress bar
   * @param {number} soldCount - Number of items sold
   * @param {number} totalStock - Total stock
   */
  updateProgress(soldCount, totalStock) {
    if (!this.sale) return;

    const soldEl = this.sale.querySelector('.flash-sale__sold');
    const stockEl = this.sale.querySelector('.flash-sale__stock');
    const progressBar = this.sale.querySelector('.flash-sale__progress-bar');
    const progressFill = this.sale.querySelector('.flash-sale__progress-fill');

    if (soldEl) soldEl.textContent = `${soldCount} sold`;
    if (stockEl) stockEl.textContent = `${totalStock - soldCount} left in stock`;
    if (progressBar) progressBar.setAttribute('aria-valuenow', soldCount);
    if (progressFill) progressFill.style.width = `${(soldCount / totalStock) * 100}%`;
  }

  /**
   * Load products from API
   */
  async loadProducts() {
    if (!this.sale) return;

    try {
      const response = await api.products.getFlashSale();
      const productsContainer = this.sale.querySelector('#flash-sale-products');

      if (productsContainer) {
        productsContainer.innerHTML = response.data.map(product => `
          <div class="flash-sale__product" data-product-id="${product.id}">
            ${productCard.render(product, { variant: 'compact' })}
          </div>
        `).join('');
      }
    } catch (error) {
      console.error('Failed to load flash sale products:', error);
    }
  }

  /**
   * Add product to flash sale
   * @param {Object} product - Product data
   */
  addProduct(product) {
    if (!this.sale) return;

    const productsContainer = this.sale.querySelector('#flash-sale-products');
    if (productsContainer) {
      const productEl = document.createElement('div');
      productEl.className = 'flash-sale__product';
      productEl.dataset.productId = product.id;
      productEl.innerHTML = productCard.render(product, { variant: 'compact' });
      productsContainer.appendChild(productEl);
    }
  }

  /**
   * Escape HTML
   * @param {string} text - Text to escape
   * @returns {string}
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Destroy flash sale
   */
  destroy() {
    this.stopCountdown();
    if (this.sale) {
      this.sale.innerHTML = '';
      this.sale.classList.remove('flash-sale--initialized');
      this.sale = null;
    }
  }
}

// Singleton instance
export const flashSale = new FlashSaleComponent();

export default flashSale;