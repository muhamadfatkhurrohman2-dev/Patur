/**
 * Fatur Store - Features Component
 * Displays featured store features/badges in a responsive grid
 */

import { store } from '../store.js';
import { api } from '../api.js';

class FeaturesComponent {
  constructor() {
    this.grids = new Map();
  }

  /**
   * Initialize features grid
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Features options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    const gridId = element.id || `features-${Date.now()}`;
    element.id = gridId;

    const config = {
      features: options.features || [],
      columns: options.columns || 3,
      showImages: options.showImages !== false,
      showDescription: options.showDescription || false,
      variant: options.variant || 'default', // default, compact, large
      ...options
    };

    const state = {
      element,
      config,
      features: config.features
    };

    this.grids.set(gridId, state);
    this.render(state);

    if (!config.features.length) {
      this.loadFeatures(gridId);
    }

    return gridId;
  }

  /**
   * Render features grid
   * @param {Object} state - Grid state
   */
  render(state) {
    const { element, config, features } = state;

    element.innerHTML = `
      <div class="features-grid features-grid--${config.variant}"
           style="--grid-columns: ${config.columns}"
           role="list">
        ${features.map((feature, index) => this.renderFeature(feature, index, config)).join('')}
      </div>
    `;

    element.classList.add('features-grid--initialized');
    this.bindEvents(state);
  }

  /**
   * Render single feature item
   * @param {Object} feature - Feature data
   * @param {number} index - Feature index
   * @param {Object} config - Grid configuration
   * @returns {string} Feature HTML
   */
  renderFeature(feature, index, config) {
    const hasImage = config.showImages && feature.image;
    const hasDescription = config.showDescription && feature.description;

    return `
      <div class="feature-item feature-item--${config.variant}"
           role="listitem"
           aria-label="${this.escapeHtml(feature.title)}${hasDescription ? `: ${this.escapeHtml(feature.description)}` : ''}">

        ${hasImage ? `
          <div class="feature-item__image-wrapper">
            <img src="${feature.image}"
                 alt="${this.escapeHtml(feature.title)}"
                 class="feature-item__image"
                 loading="lazy"
                 onerror="this.parentElement.classList.add('feature-item__image-wrapper--error')">
          </div>
        ` : `
          <div class="feature-item__placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="2" y1="2" x2="22" y2="22"/>
              <line x1="2" y1="22" x2="22" y2="2"/>
            </svg>
          </div>
        `}

        <div class="feature-item__content">
          <h3 class="feature-item__title">${this.escapeHtml(feature.title)}</h3>

          ${hasDescription ? `
            <p class="feature-item__description">${this.escapeHtml(feature.description)}</p>
          ` : ''}
        </div>

        <span class="feature-item__check" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
      </div>
    `;
  }

  /**
   * Bind events
   * @param {Object} state - Grid state
   */
  bindEvents(state) {
    const { element } = state;

    // Feature item click analytics
    element.querySelectorAll('.feature-item').forEach((item, index) => {
      item.addEventListener('click', () => {
        const title = item.querySelector('.feature-item__title')?.textContent;
        console.log('Feature clicked:', title);
      });
    });
  }

  /**
   * Load features from API
   * @param {string} gridId - Grid ID
   */
  async loadFeatures(gridId) {
    const state = this.grids.get(gridId);
    if (!state) return;

    try {
      const response = await api.features.getAll();
      state.features = response.data;
      state.config.features = response.data;
      this.render(state);
    } catch (error) {
      console.error('Failed to load features:', error);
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
      <div class="features-grid__error" role="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>Failed to load features. Please try again later.</p>
      </div>
    `;
  }

  /**
   * Update features
   * @param {string} gridId - Grid ID
   * @param {Array} features - New features
   */
  updateFeatures(gridId, features) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.features = features;
    state.config.features = features;
    this.render(state);
  }

  /**
   * Add feature to grid
   * @param {string} gridId - Grid ID
   * @param {Object} feature - Feature to add
   */
  addFeature(gridId, feature) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.features.push(feature);
    this.render(state);
  }

  /**
   * Remove feature from grid
   * @param {string} gridId - Grid ID
   * @param {string} featureId - Feature ID to remove
   */
  removeFeature(gridId, featureId) {
    const state = this.grids.get(gridId);
    if (!state) return;

    state.features = state.features.filter(feat => feat.id !== featureId);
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
    state.element.classList.remove('features-grid--initialized');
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
export const features = new FeaturesComponent();

export default features;