/**
 * Fatur Store - Brands Component
 * Displays brand logos in a responsive horizontal slider
 */

import { store } from '../store.js';
import { api } from '../api.js';

class BrandsComponent {
  constructor() {
    this.sliders = new Map();
  }

  /**
   * Initialize brands slider
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Brands options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    const sliderId = element.id || `brands-slider-${Date.now()}`;
    element.id = sliderId;

    const config = {
      brands: options.brands || [],
      columns: options.columns || 5,
      showLogos: options.showLogos !== false,
      showDescription: options.showDescription || false,
      variant: options.variant || 'default', // default, compact, large
      loop: options.loop !== false,
      autoplay: options.autoplay !== false,
      autoplayInterval: options.autoplayInterval || 3000,
      ...options
    };

    const state = {
      element,
      config,
      brands: config.brands
    };

    this.sliders.set(sliderId, state);
    this.render(state);

    if (!config.brands.length) {
      this.loadBrands(sliderId);
    }

    // Start autoplay if enabled
    if (config.autoplay && config.brands.length > 0) {
      this.startAutoplay(state);
    }

    return sliderId;
  }

  /**
   * Render brands slider
   * @param {Object} state - Slider state
   */
  render(state) {
    const { element, config, brands } = state;

    element.innerHTML = `
      <div class="brands-slider"
           style="--grid-columns: ${config.columns}"
           role="list"
           aria-label="Brand partners">
        ${brands.map((brand, index) => this.renderBrand(brand, index)).join('')}
      </div>
    `;

    element.classList.add('brands-slider--initialized');
    this.bindEvents(state);
  }

  /**
   * Render single brand item
   * @param {Object} brand - Brand data
   * @param {number} index - Brand index
   * @returns {string} Brand HTML
   */
  renderBrand(brand, index) {
    return `
      <div class="brand-item"
           role="button"
           tabindex="0"
           aria-label="${this.escapeHtml(brand.name)} brand"
           aria-checked="${index === 0 ? 'true' : 'false'}"
           style="transition: transform 0.3s ease;">
        ${brand.image ? `
          <img src="${brand.image}"
               alt="${this.escapeHtml(brand.name)}"
               class="brand-item__image"
               loading="lazy"
               onerror="this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vZm8vd3h3Ig==';">
          <div class="brand-item__logo" style="background-image: url('${brand.image}')"></div>
        ` : `
          <div class="brand-item__placeholder">
            ${brand.name ? this.escapeHtml(brand.name.substring(0, 3)) : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/></svg>'}
          </div>
        `}
      </div>
    `;
  }

  /**
   * Bind events
   * @param {Object} state - Slider state
   */
  bindEvents(state) {
    const { element } = state;

    // Keyboard navigation for brand items
    element.addEventListener('keydown', (e) => {
      const items = Array.from(element.querySelectorAll('.brand-item'));
      const currentIndex = items.indexOf(document.activeElement);

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % items.length;
        items[nextIndex]?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + items.length) % items.length;
        items[prevIndex]?.focus();
      }
    });

    // Click event for brands
    element.querySelectorAll('.brand-item').forEach((item, index) => {
      const handleClick = (e) => {
        const brandName = item.querySelector('.brand-item__image')?.getAttribute('alt') || item.textContent;
        // Could track brand click
        console.log('Brand clicked:', brandName);
      };

      item.addEventListener('click', handleClick);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e);
        }
      });
    });
  }

  /**
   * Load brands from API
   * @param {string} sliderId - Slider ID
   */
  async loadBrands(sliderId) {
    const state = this.sliders.get(sliderId);
    if (!state) return;

    try {
      const response = await api.brands.getAll();
      state.brands = response.data;
      state.config.brands = response.data;
      this.render(state);
    } catch (error) {
      console.error('Failed to load brands:', error);
      this.renderError(state);
    }
  }

  /**
   * Render error state
   * @param {Object} state - Slider state
   */
  renderError(state) {
    const { element } = state;
    element.innerHTML = `
      <div class="brands-slider__error" role="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>Failed to load brands. Please try again later.</p>
      </div>
    `;
  }

  /**
   * Update brands
   * @param {string} sliderId - Slider ID
   * @param {Array} brands - New brands
   */
  updateBrands(sliderId, brands) {
    const state = this.sliders.get(sliderId);
    if (!state) return;

    state.brands = brands;
    state.config.brands = brands;
    this.render(state);
  }

  /**
   * Start autoplay
   * @param {Object} state - Slider state
   */
  startAutoplay(state) {
    const { element, config } = state;
    if (!config.autoplay || config.brands.length <= 1) return;

    let autoplayTimer = setInterval(() => {
      const items = element.querySelectorAll('.brand-item');
      if (items.length > 1) {
        const firstItem = items[0];
        const parent = element;
        parent.insertBefore(firstItem, items[1]);
      }
    }, config.autoplayInterval);

    state.autoplayTimer = autoplayTimer;
  }

  /**
   * Stop autoplay
   * @param {string} sliderId - Slider ID
   */
  stopAutoplay(sliderId) {
    const state = this.sliders.get(sliderId);
    if (state && state.autoplayTimer) {
      clearInterval(state.autoplayTimer);
      delete state.autoplayTimer;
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
   * Destroy brands slider
   * @param {string} sliderId - Slider ID
   */
  destroy(sliderId) {
    const state = this.sliders.get(sliderId);
    if (!state) return;

    this.stopAutoplay(sliderId);
    state.element.innerHTML = '';
    state.element.classList.remove('brands-slider--initialized');
    this.sliders.delete(sliderId);
  }
}

// Singleton instance
export const brands = new BrandsComponent();

export default brands;