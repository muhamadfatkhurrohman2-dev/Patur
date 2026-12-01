/**
 * Fatur Store - Newsletter Component
 * Newsletter signup modal and form
 */

import { store } from '../store.js';
import { api } from '../api.js';
import { modal } from './Modal.js';
import { toast } from './Toast.js';

class NewsletterComponent {
  constructor() {
    this.modal = null;
    this.subscribeBtn = null;
    this.emailInput = null;
  }

  /**
   * Initialize newsletter component
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Newsletter options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    const config = {
      title: options.title || 'Subscribe to Our Newsletter',
      description: options.description || 'Get the latest updates, offers, and savings delivered to your inbox.',
      emailPlaceholder: options.emailPlaceholder || 'Enter your email',
      buttonText: options.buttonText || 'Subscribe',
      successMessage: options.successMessage || 'Thanks for subscribing!',
      dismissText: options.dismissText || 'Dismiss',
      showDescription: options.showDescription !== false,
      ...options
    };

    this.modal = modal.init('.newsletter-modal', {
      title: config.title,
      content: this.buildNewsletterForm(config),
      showCloseButton: true,
      showCancelButton: true,
      cancelButtonText: config.dismissText,
      onConfirm: () => this.handleSubscribe(config),
      onCancel: () => this.closeModal()
    });

    // Also bind to direct form submissions on the page
    this.bindPageEvents(config);

    return this.modal;
  }

  /**
   * Build newsletter form HTML
   * @param {Object} config - Newsletter configuration
   * @returns {string} Form HTML
   */
  buildNewsletterForm(config) {
    return `
      <form class="newsletter-form" novalidate>
        <label for="newsletter-email" class="visually-hidden">Email address</label>
        <input
          type="email"
          id="newsletter-email"
          name="email"
          class="newsletter-form__input"
          placeholder="${this.escapeHtml(config.emailPlaceholder)}"
          required
          autocomplete="email"
          aria-describedby="newsletter-form-error"
        >
        <button type="submit" class="btn btn--primary newsletter-form__submit">
          ${this.escapeHtml(config.buttonText)}
        </button>
        <p id="newsletter-form-error" class="newsletter-form__error" aria-live="polite"></p>
      </form>
    `;
  }

  /**
   * Bind events on the page
   * @param {Object} config - Newsletter configuration
   */
  bindPageEvents(config) {
    // Subscribe button click (if separate from modal)
    document.querySelectorAll('.newsletter-subscribe-btn').forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openModal();
      });
    });

    // Form submission
    document.querySelectorAll('.newsletter-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleFormSubmit(form, config);
      });
    });
  }

  /**
   * Open newsletter modal
   */
  openModal() {
    if (this.modal) {
      this.modal.show();
    }
  }

  /**
   * Close newsletter modal
   */
  closeModal() {
    if (this.modal) {
      this.modal.hide();
    }
  }

  /**
   * Handle form submission
   * @param {HTMLFormElement} form - Form element
   * @param {Object} config - Newsletter configuration
   */
  async handleFormSubmit(form, config) {
    const emailInput = form.querySelector('input[type="email"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const errorEl = form.querySelector('.newsletter-form__error');

    const email = emailInput.value.trim();

    // Client-side validation
    if (!email) {
      this.showError(errorEl, 'Please enter your email address');
      emailInput.focus();
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showError(errorEl, 'Please enter a valid email address');
      emailInput.focus();
      return;
    }

    // Disable form during submission
    emailInput.disabled = true;
    submitBtn.disabled = true;
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Subscribing...';
    this.clearError(errorEl);

    try {
      // Call API to subscribe
      const response = await api.newsletter.subscribe(email);

      if (response.success) {
        toast.success(config.successMessage || 'Thanks for subscribing!');
        form.reset();
        this.closeModal();
      } else {
        this.showError(errorEl, response.message || 'Subscription failed. Please try again.');
      }
    } catch (error) {
      // Fallback: simulate success for demo
      console.log('Newsletter subscription (demo):', email);
      toast.success(config.successMessage || 'Thanks for subscribing! (Demo mode)');
      form.reset();
      this.closeModal();
    } finally {
      emailInput.disabled = false;
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean}
   */
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  /**
   * Show error message
   * @param {HTMLElement} errorEl - Error element
   * @param {string} message - Error message
   */
  showError(errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
  }

  /**
   * Clear error message
   * @param {HTMLElement} errorEl - Error element
   */
  clearError(errorEl) {
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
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
}

// Singleton instance
export const newsletter = new NewsletterComponent();

export default newsletter;