/**
 * Fatur Store - Category Grid Component
 * Displays product categories with responsive grid layout
 */

import { store } from '../store.js';
import { api } from '../api.js';

class CategoryGridComponent {
  constructor() {
    this.grids = new Map();
  }

  /**
   * Initialize category grid
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Grid options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    const gridId = element.id || `category-grid-${Date.now()}`;
    element.id = gridId;

    const config = {
      categories: options.categories || [],
      columns: options.columns || 4,
      showImages: options.showImages !== false,
      showProductCount: options.showProductCount !== false,
      showDescription: options.showDescription || false,
      variant: options.variant || 'default', // default, compact, large
      ...options
    };

    const state = {
      element,
      config,
      categories: config.categories
    };

    this.grids.set(gridId, state);
    this.render(state);

    if (!config.categories.length) {
      this.loadCategories(gridId);
    }

    return gridId;
  }

  /**
   * Render category grid
   * @param {Object} state - Grid state
   */
  render(state) {
    const { element, config, categories } = state;

    element.innerHTML = `
      <div class="category-grid category-grid--${config.variant}"
           style="--grid-columns: ${config.columns}"
           role="list">
        ${categories.map((category, index) => this.renderCategory(category, index, config)).join('')}
      </div>
    `;

    element.classList.add('category-grid--initialized');
    this.bindEvents(state);
  }

  /**
   * Render single category card
   * @param {Object} category - Category data
   * @param {number} index - Category index
   * @param {Object} config - Grid configuration
   * @returns {string} Category HTML
   */
  renderCategory(category, index, config) {
    const hasImage = config.showImages && category.image;
    const hasProductCount = config.showProductCount && category.productCount !== undefined;
    const hasDescription = config.showDescription && category.description;

    return `
      <a href="/category.html?id=${category.id}"
         class="category-card category-card--${config.variant}"
         role="listitem"
         aria-label="${this.escapeHtml(category.name)}${hasProductCount ? `, ${category.productCount} products` : ''}">

        ${hasImage ? `
          <div class="category-card__image-wrapper">
            <img src="${category.image}"
                 alt=""
                 class="category-card__image"
                 loading="lazy"
                 onerror="this.parentElement.classList.add('category-card__image-wrapper--error')">
            <div class="category-card__overlay"></div>
          </div>
        ` : `
          <div class="category-card__placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
            </svg>
          </div>
        `}

        <div class="category-card__content">
          <h3 class="category-card__title">${this.escapeHtml(category.name)}</h3>

          ${hasProductCount ? `
            <p class="category-card__count">${category.productCount} ${category.productCount === 1 ? 'product' : 'products'}</p>
          ` : ''}

          ${hasDescription ? `
            <p class="category-card__description">${this.escapeHtml(category.description)}</p>
          ` : ''}
        </div>

        <span class="category-card__arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
      </a>
    `;
  }

  /**
   * Bind events
   * @param {Object} state - Grid state
   */
  bindEvents(state) {
    const { element } = state;

    // Category card click analytics (optional)
    element.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', (e) => {
        // Could track category clicks here
        const categoryName = card.querySelector('.category-card__title')?.textContent;
        console.log('Category clicked:', categoryName);
      });
    });

    // Keyboard navigation enhancement
    element.addEventListener('keydown', (e) => {
      const cards = Array.from(element.querySelectorAll('.category-card'));
      const currentIndex = cards.indexOf(document.activeElement);

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % cards.length;
        cards[nextIndex]?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + cards.length) % cards.length;
        cards[prevIndex]?.focus();
      }
    });
  }

  /**
   * Load categories from API
   * @param {string} gridId - Grid ID
   */
  async loadCategories(gridId) {
    const state = this.grids.get(gridId);
    if (!state) return;

    try {
      const response = await api.categories.getAll();
      state.categories = response.data;
      state.config.categories = response.data;
      this.render(state);
    } catch (error) {
      console.error('Failed to load categories:', error);
      this.renderError(state);
    }
  }

  /**
   * Render error state
   * @param {Object} state - Grid state
   */
  renderError(state) {
    const { element } = state;
    element.innerHTML = `
      <div class="category-grid__error" role="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>Failed to load categories. Please try again later.</p>
      </div>
    `;
  }

  /**
   * Update grid categories
   * @param {string} gridId - Grid ID
   * @param {Array} categories - New categories
   */
  updateCategories(gridId, categories) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.categories = categories;
    state.config.categories = categories;
    this.render(state);
  }

  /**
   * Add category to grid
   * @param {string} gridId - Grid ID
   * @param {Object} category - Category to add
   */
  addCategory(gridId, category) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.categories.push(category);
    this.render(state);
  }

  /**
   * Remove category from grid
   * @param {string} gridId - Grid ID
   * @param {string} categoryId - Category ID to remove
   */
  removeCategory(gridId, categoryId) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.categories = state.categories.filter(cat => cat.id !== categoryId);
    this.render(state);
  }

  /**
   * Destroy grid
   * @param {string} gridId - Grid ID
   */
  destroy(gridId) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.element.innerHTML = '';
    state.element.classList.remove('category-grid--initialized');
    this.grids.delete(gridId);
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
}

// Singleton instance
export const categoryGrid = new CategoryGridComponent();

export default categoryGrid;