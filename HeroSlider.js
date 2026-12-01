/**
 * Fatur Store - Hero Slider Component
 * Full-featured slider with autoplay, navigation, pagination, and keyboard support
 */

import { store } from '../store.js';
import { api } from '../api.js';

class HeroSliderComponent {
  constructor() {
    this.sliders = new Map();
    this.autoplayTimers = new Map();
  }

  /**
   * Initialize a hero slider
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Slider options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    const sliderId = element.id || `hero-slider-${Date.now()}`;
    element.id = sliderId;

    const config = {
      slides: options.slides || [],
      autoplay: options.autoplay !== false,
      autoplayInterval: options.autoplayInterval || 5000,
      pauseOnHover: options.pauseOnHover !== false,
      showArrows: options.showArrows !== false,
      showPagination: options.showPagination !== false,
      showProgress: options.showProgress !== false,
      loop: options.loop !== false,
      keyboardNav: options.keyboardNav !== false,
      swipeEnabled: options.swipeEnabled !== false,
      animationDuration: options.animationDuration || 500,
      ...options
    };

    // Build slider HTML if slides provided
    if (config.slides.length > 0) {
      this.buildSlider(element, config);
    }

    // Initialize slider state
    const state = {
      element,
      config,
      currentIndex: 0,
      isAnimating: false,
      autoplayTimer: null,
      isPaused: false,
      touchStartX: 0,
      touchEndX: 0
    };

    this.sliders.set(sliderId, state);
    this.bindEvents(state);
    this.updateSlider(state);

    // Start autoplay
    if (config.autoplay && !config.slides.length) {
      this.startAutoplay(state);
    }

    return sliderId;
  }

  /**
   * Build slider HTML structure
   * @param {HTMLElement} element - Slider container
   * @param {Object} config - Slider configuration
   */
  buildSlider(element, config) {
    const slidesHtml = config.slides.map((slide, index) => `
      <div class="hero-slide ${index === 0 ? 'active' : ''}" data-slide-index="${index}" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${config.slides.length}">
        ${slide.image ? `
          <div class="hero-slide__background" style="background-image: url('${slide.image}')"></div>
        ` : ''}
        <div class="hero-slide__content">
          <div class="container">
            <div class="hero-slide__inner">
              ${slide.badge ? `<span class="hero-slide__badge">${this.escapeHtml(slide.badge)}</span>` : ''}
              ${slide.title ? `<h1 class="hero-slide__title">${this.escapeHtml(slide.title)}</h1>` : ''}
              ${slide.subtitle ? `<p class="hero-slide__subtitle">${this.escapeHtml(slide.subtitle)}</p>` : ''}
              ${slide.description ? `<p class="hero-slide__description">${this.escapeHtml(slide.description)}</p>` : ''}
              ${slide.cta ? `
                <div class="hero-slide__actions">
                  ${slide.cta.primary ? `
                    <a href="${slide.cta.primary.url}" class="btn btn--primary btn--lg hero-slide__cta">
                      ${slide.cta.primary.icon ? `<svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${slide.cta.primary.icon}</svg>` : ''}
                      ${this.escapeHtml(slide.cta.primary.text)}
                    </a>
                  ` : ''}
                  ${slide.cta.secondary ? `
                    <a href="${slide.cta.secondary.url}" class="btn btn--outline btn--lg hero-slide__cta">
                      ${this.escapeHtml(slide.cta.secondary.text)}
                    </a>
                  ` : ''}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `).join('');

    const paginationHtml = config.showPagination ? `
      <nav class="hero-slider__pagination" aria-label="Slide navigation">
        ${config.slides.map((_, index) => `
          <button class="hero-slider__page ${index === 0 ? 'active' : ''}"
                  type="button"
                  data-slide-index="${index}"
                  aria-label="Go to slide ${index + 1}"
                  aria-current="${index === 0 ? 'true' : 'false'}"></button>
        `).join('')}
      </nav>
    ` : '';

    const arrowsHtml = config.showArrows && config.slides.length > 1 ? `
      <button class="hero-slider__arrow hero-slider__arrow--prev" type="button" aria-label="Previous slide">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <button class="hero-slider__arrow hero-slider__arrow--next" type="button" aria-label="Next slide">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    ` : '';

    const progressHtml = config.showProgress ? `
      <div class="hero-slider__progress" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" aria-label="Slide progress">
        <div class="hero-slider__progress-bar"></div>
      </div>
    ` : '';

    element.innerHTML = `
      <div class="hero-slider__track" role="list">
        ${slidesHtml}
      </div>
      ${arrowsHtml}
      ${paginationHtml}
      ${progressHtml}
    `;

    element.classList.add('hero-slider');
  }

  /**
   * Bind events to slider
   * @param {Object} state - Slider state
   */
  bindEvents(state) {
    const { element, config } = state;

    // Arrow navigation
    const prevBtn = element.querySelector('.hero-slider__arrow--prev');
    const nextBtn = element.querySelector('.hero-slider__arrow--next');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prev(state));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.next(state));
    }

    // Pagination
    element.querySelectorAll('.hero-slider__page').forEach((btn, index) => {
      btn.addEventListener('click', () => this.goTo(state, index));
    });

    // Pause on hover
    if (config.pauseOnHover) {
      element.addEventListener('mouseenter', () => this.pauseAutoplay(state));
      element.addEventListener('mouseleave', () => this.resumeAutoplay(state));
    }

    // Keyboard navigation
    if (config.keyboardNav) {
      element.addEventListener('keydown', (e) => this.handleKeydown(state, e));
    }

    // Touch/swipe support
    if (config.swipeEnabled) {
      this.bindTouchEvents(state);
    }

    // Visibility change - pause when tab not visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseAutoplay(state);
      } else {
        this.resumeAutoplay(state);
      }
    });

    // Focus management for accessibility
    element.addEventListener('focusin', () => this.pauseAutoplay(state));
    element.addEventListener('focusout', () => this.resumeAutoplay(state));
  }

  /**
   * Bind touch events for swipe
   * @param {Object} state - Slider state
   */
  bindTouchEvents(state) {
    const { element } = state;
    let startX = 0;
    let startY = 0;
    let isSwiping = false;

    element.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isSwiping = true;
      this.pauseAutoplay(state);
    }, { passive: true });

    element.addEventListener('touchmove', (e) => {
      if (!isSwiping) return;
      const diffX = e.touches[0].clientX - startX;
      const diffY = e.touches[0].clientY - startY;

      // Only prevent scroll if horizontal swipe is dominant
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
        e.preventDefault();
      }
    }, { passive: false });

    element.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      isSwiping = false;

      const endX = e.changedTouches[0].clientX;
      const diffX = endX - startX;

      if (Math.abs(diffX) > 50) {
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
   * @param {Object} state - Slider state
   * @param {KeyboardEvent} e - Keyboard event
   */
  handleKeydown(state, e) {
    const { config } = state;
    if (config.loop || state.currentIndex > 0) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.prev(state);
      }
    }
    if (config.loop || state.currentIndex < config.slides.length - 1) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.next(state);
      }
    }
    if (e.key === 'Home') {
      e.preventDefault();
      this.goTo(state, 0);
    }
    if (e.key === 'End') {
      e.preventDefault();
      this.goTo(state, config.slides.length - 1);
    }
  }

  /**
   * Go to specific slide
   * @param {Object} state - Slider state
   * @param {number} index - Slide index
   */
  goTo(state, index) {
    const { config, element, currentIndex, isAnimating } = state;
    if (isAnimating || index === currentIndex || index < 0 || index >= config.slides.length) return;

    state.isAnimating = true;
    state.currentIndex = index;
    this.updateSlider(state);

    // Reset animation flag after transition
    setTimeout(() => {
      state.isAnimating = false;
    }, config.animationDuration);
  }

  /**
   * Go to next slide
   * @param {Object} state - Slider state
   */
  next(state) {
    const { config, currentIndex } = state;
    const nextIndex = currentIndex + 1;
    if (nextIndex >= config.slides.length) {
      if (config.loop) {
        this.goTo(state, 0);
      }
    } else {
      this.goTo(state, nextIndex);
    }
  }

  /**
   * Go to previous slide
   * @param {Object} state - Slider state
   */
  prev(state) {
    const { config, currentIndex } = state;
    const prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      if (config.loop) {
        this.goTo(state, config.slides.length - 1);
      }
    } else {
      this.goTo(state, prevIndex);
    }
  }

  /**
   * Update slider UI
   * @param {Object} state - Slider state
   */
  updateSlider(state) {
    const { element, config, currentIndex } = state;

    // Update slides
    element.querySelectorAll('.hero-slide').forEach((slide, index) => {
      slide.classList.toggle('active', index === currentIndex);
      slide.setAttribute('aria-current', index === currentIndex ? 'true' : 'false');
    });

    // Update pagination
    element.querySelectorAll('.hero-slider__page').forEach((page, index) => {
      page.classList.toggle('active', index === currentIndex);
      page.setAttribute('aria-current', index === currentIndex ? 'true' : 'false');
    });

    // Update arrows
    const prevBtn = element.querySelector('.hero-slider__arrow--prev');
    const nextBtn = element.querySelector('.hero-slider__arrow--next');

    if (prevBtn && !config.loop) {
      prevBtn.disabled = currentIndex === 0;
      prevBtn.setAttribute('aria-disabled', currentIndex === 0);
    }
    if (nextBtn && !config.loop) {
      nextBtn.disabled = currentIndex === config.slides.length - 1;
      nextBtn.setAttribute('aria-disabled', currentIndex === config.slides.length - 1);
    }

    // Update progress bar
    this.updateProgress(state);
  }

  /**
   * Update progress bar
   * @param {Object} state - Slider state
   */
  updateProgress(state) {
    const { element, config, currentIndex } = state;
    const progressBar = element.querySelector('.hero-slider__progress-bar');
    const progressEl = element.querySelector('.hero-slider__progress');

    if (!progressBar || !config.showProgress) return;

    const progress = ((currentIndex + 1) / config.slides.length) * 100;
    progressBar.style.width = `${progress}%`;
    if (progressEl) {
      progressEl.setAttribute('aria-valuenow', Math.round(progress));
    }
  }

  /**
   * Start autoplay
   * @param {Object} state - Slider state
   */
  startAutoplay(state) {
    const { config, element } = state;
    if (!config.autoplay || config.slides.length <= 1) return;

    this.stopAutoplay(state);

    state.autoplayTimer = setInterval(() => {
      if (!state.isPaused && !document.hidden && element.matches(':hover') === false) {
        this.next(state);
      }
    }, config.autoplayInterval);

    // Animate progress bar
    this.animateProgress(state);
  }

  /**
   * Stop autoplay
   * @param {Object} state - Slider state
   */
  stopAutoplay(state) {
    if (state.autoplayTimer) {
      clearInterval(state.autoplayTimer);
      state.autoplayTimer = null;
    }
  }

  /**
   * Pause autoplay
   * @param {Object} state - Slider state
   */
  pauseAutoplay(state) {
    state.isPaused = true;
  }

  /**
   * Resume autoplay
   * @param {Object} state - Slider state
   */
  resumeAutoplay(state) {
    state.isPaused = false;
  }

  /**
   * Animate progress bar for current slide
   * @param {Object} state - Slider state
   */
  animateProgress(state) {
    const { config, element } = state;
    const progressBar = element.querySelector('.hero-slider__progress-bar');
    if (!progressBar || !config.showProgress) return;

    // Reset progress bar
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';

    // Force reflow
    progressBar.offsetHeight;

    // Animate to full
    progressBar.style.transition = `width ${config.autoplayInterval}ms linear`;
    progressBar.style.width = '100%';
  }

  /**
   * Load slides dynamically from API
   * @param {string} sliderId - Slider ID
   * @param {Object} options - Load options
   */
  async loadSlides(sliderId, options = {}) {
    const state = this.sliders.get(sliderId);
    if (!state) return;

    try {
      const response = await api.heroSlides.getAll(options);
      const slides = response.data;

      state.config.slides = slides;
      this.buildSlider(state.element, state.config);
      this.bindEvents(state);
      this.updateSlider(state);
      this.startAutoplay(state);
    } catch (error) {
      console.error('Failed to load hero slides:', error);
    }
  }

  /**
   * Destroy slider
   * @param {string} sliderId - Slider ID
   */
  destroy(sliderId) {
    const state = this.sliders.get(sliderId);
    if (!state) return;

    this.stopAutoplay(state);
    state.element.innerHTML = '';
    state.element.classList.remove('hero-slider');
    this.sliders.delete(sliderId);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Singleton instance
export const heroSlider = new HeroSliderComponent();

export default heroSlider;