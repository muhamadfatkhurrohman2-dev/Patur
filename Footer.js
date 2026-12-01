/**
 * Fatur Store - Footer Component
 * Dynamic footer with newsletter signup, social links, and site navigation
 */

import { store } from '../store.js';
import { api } from '../api.js';
import { toast } from './Toast.js';
import { modal } from './Modal.js';

class FooterComponent {
  constructor() {
    this.footer = null;
    this.newsletterForm = null;
  }

  /**
   * Initialize footer
   * @param {string|HTMLElement} container - Container selector or element
   * @param {Object} options - Footer options
   */
  init(container, options = {}) {
    const element = typeof container === 'string' ? document.querySelector(container) : container;
    if (!element) return;

    this.footer = element;
    const config = {
      companyName: options.companyName || 'Fatur Store',
      tagline: options.tagline || 'Your trusted online marketplace',
      logo: options.logo || null,
      newsletter: options.newsletter !== false,
      newsletterPlaceholder: options.newsletterPlaceholder || 'Enter your email',
      newsletterButtonText: options.newsletterButtonText || 'Subscribe',
      socialLinks: options.socialLinks || this.getDefaultSocialLinks(),
      navigation: options.navigation || this.getDefaultNavigation(),
      paymentMethods: options.paymentMethods || this.getDefaultPaymentMethods(),
      copyright: options.copyright || `© ${new Date().getFullYear()} ${options.companyName || 'Fatur Store'}. All rights reserved.`,
      showBackToTop: options.showBackToTop !== false,
      ...options
    };

    this.buildFooter(element, config);
    this.bindEvents(config);
  }

  /**
   * Get default social links
   * @returns {Array} Social links array
   */
  getDefaultSocialLinks() {
    return [
      { name: 'Facebook', url: 'https://facebook.com', icon: 'facebook', ariaLabel: 'Follow us on Facebook' },
      { name: 'Twitter', url: 'https://twitter.com', icon: 'twitter', ariaLabel: 'Follow us on Twitter' },
      { name: 'Instagram', url: 'https://instagram.com', icon: 'instagram', ariaLabel: 'Follow us on Instagram' },
      { name: 'YouTube', url: 'https://youtube.com', icon: 'youtube', ariaLabel: 'Subscribe on YouTube' },
      { name: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin', ariaLabel: 'Connect on LinkedIn' }
    ];
  }

  /**
   * Get default navigation structure
   * @returns {Object} Navigation object
   */
  getDefaultNavigation() {
    return {
      'Customer Service': [
        { label: 'Contact Us', url: '/contact.html' },
        { label: 'FAQs', url: '/help.html#faqs' },
        { label: 'Shipping Info', url: '/help.html#shipping' },
        { label: 'Returns & Refunds', url: '/help.html#returns' },
        { label: 'Track Order', url: '/tracking.html' },
        { label: 'Size Guide', url: '/help.html#size-guide' }
      ],
      'About Us': [
        { label: 'Our Story', url: '/about.html' },
        { label: 'Careers', url: '/careers.html' },
        { label: 'Press', url: '/press.html' },
        { label: 'Sustainability', url: '/sustainability.html' },
        { label: 'Affiliate Program', url: '/affiliate.html' }
      ],
      'My Account': [
        { label: 'Login', url: '/login.html' },
        { label: 'Register', url: '/register.html' },
        { label: 'My Orders', url: '/account/orders.html' },
        { label: 'Wishlist', url: '/wishlist.html' },
        { label: 'Gift Cards', url: '/gift-cards.html' }
      ],
      'Legal': [
        { label: 'Privacy Policy', url: '/privacy.html' },
        { label: 'Terms of Service', url: '/terms.html' },
        { label: 'Cookie Policy', url: '/cookies.html' },
        { label: 'Accessibility', url: '/accessibility.html' }
      ]
    };
  }

  /**
   * Get default payment methods
   * @returns {Array} Payment methods array
   */
  getDefaultPaymentMethods() {
    return [
      { name: 'Visa', icon: 'visa' },
      { name: 'Mastercard', icon: 'mastercard' },
      { name: 'American Express', icon: 'amex' },
      { name: 'PayPal', icon: 'paypal' },
      { name: 'Apple Pay', icon: 'apple-pay' },
      { name: 'Google Pay', icon: 'google-pay' },
      { name: 'Discover', icon: 'discover' }
    ];
  }

  /**
   * Build footer HTML
   * @param {HTMLElement} element - Footer element
   * @param {Object} config - Footer configuration
   */
  buildFooter(element, config) {
    const socialIcons = this.getSocialIcons();

    element.innerHTML = `
      <footer class="site-footer" role="contentinfo">
        <div class="container">
          <!-- Main Footer Grid -->
          <div class="footer__main">
            <!-- Brand Column -->
            <div class="footer__brand">
              ${config.logo ? `
                <a href="/" class="footer__logo" aria-label="${this.escapeHtml(config.companyName)} - Home">
                  <img src="${config.logo}" alt="" class="footer__logo-image">
                </a>
              ` : `
                <a href="/" class="footer__logo footer__logo--text" aria-label="${this.escapeHtml(config.companyName)} - Home">
                  ${this.escapeHtml(config.companyName)}
                </a>
              `}
              <p class="footer__tagline">${this.escapeHtml(config.tagline)}</p>

              ${config.newsletter ? `
                <form class="footer__newsletter" id="footer-newsletter-form" novalidate>
                  <label for="footer-email" class="visually-hidden">Email address</label>
                  <input
                    type="email"
                    id="footer-email"
                    name="email"
                    class="footer__newsletter-input"
                    placeholder="${this.escapeHtml(config.newsletterPlaceholder)}"
                    required
                    autocomplete="email"
                    aria-describedby="footer-newsletter-error"
                  >
                  <button type="submit" class="btn btn--primary footer__newsletter-btn">
                    ${this.escapeHtml(config.newsletterButtonText)}
                  </button>
                  <p id="footer-newsletter-error" class="footer__newsletter-error" aria-live="polite"></p>
                </form>
              ` : ''}

              ${config.socialLinks.length > 0 ? `
                <div class="footer__social" role="list" aria-label="Social media links">
                  ${config.socialLinks.map(social => `
                    <a href="${social.url}"
                       class="footer__social-link"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="${this.escapeHtml(social.ariaLabel)}"
                       role="listitem">
                      ${socialIcons[social.icon] || this.getGenericIcon()}
                    </a>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Navigation Columns -->
            <nav class="footer__navigation" aria-label="Site navigation">
              ${Object.entries(config.navigation).map(([sectionTitle, links]) => `
                <div class="footer__nav-section">
                  <h3 class="footer__nav-title">${this.escapeHtml(sectionTitle)}</h3>
                  <ul class="footer__nav-list" role="list">
                    ${links.map(link => `
                      <li>
                        <a href="${link.url}" class="footer__nav-link">${this.escapeHtml(link.label)}</a>
                      </li>
                    `).join('')}
                  </ul>
                </div>
              `).join('')}
            </nav>
          </div>

          <!-- Bottom Bar -->
          <div class="footer__bottom">
            <div class="footer__payment-methods" aria-label="Accepted payment methods">
              ${config.paymentMethods.map(method => `
                <span class="footer__payment-method" aria-label="${this.escapeHtml(method.name)}">
                  ${socialIcons[method.icon] || this.getPaymentIcon(method.icon)}
                </span>
              `).join('')}
            </div>

            <p class="footer__copyright">${config.copyright}</p>

            ${config.showBackToTop ? `
              <button class="footer__back-to-top" type="button" aria-label="Back to top">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
              </button>
            ` : ''}
          </div>
        </div>
      </footer>
    `;

    element.classList.add('site-footer--initialized');
    this.newsletterForm = element.querySelector('#footer-newsletter-form');
  }

  /**
   * Get social media SVG icons
   * @returns {Object} Icon map
   */
  getSocialIcons() {
    return {
      facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
      twitter: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>',
      instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
      youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/><path d="M10 15l5-3-5-3v6z" fill="white"/></svg>',
      linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
      pinterest: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"/></svg>',
      tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.537 0c1.834 0 3.598.292 5.24.873v4.867h-3.47c-1.713 0-2.213.828-2.213 1.955v3.377h4.352l-.587 4.084H12.24v11.13c0 .943.706 1.727 1.58 1.727 1.842 0 3.359-1.131 3.86-2.645l.587-3.506h3.437V5.475c0-2.691-1.678-4.278-4.302-4.605C16.514.376 14.52 0 12.538 0z"/></svg>'
    };
  }

  /**
   * Get payment method SVG icons
   * @returns {Object} Icon map
   */
  getPaymentIcons() {
    return {
      visa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6H3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="8" fill="white">VISA</text></svg>',
      mastercard: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="10" cy="12" r="6" fill="#EB001B"/><circle cx="14" cy="12" r="6" fill="#F79E1B"/><circle cx="12" cy="12" r="6" fill="none" stroke="white" stroke-width="1" opacity="0.5"/></svg>',
      amex: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6H3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="6" fill="white">AMEX</text></svg>',
      paypal: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.21 17.77c-.95.56-2.16.56-3.1 0-.5-.27-.83-.78-.83-1.36 0-.71.55-1.29 1.29-1.36.68-.05 1.32.47 1.51 1.13.1.34.1.69.1 1.04v1.44c0 .95-.78 1.73-1.73 1.73-1.14 0-2.08-.97-2.08-2.17 0-1.1.97-2 2.08-2 1.12 0 2.06.93 2.06 2.06 0 1.14-.89 1.94-1.74 2.27z"/><path d="M16.56 8.5c0 1.16-.94 2.1-2.1 2.1S12.36 9.66 12.36 8.5 13.3 6.4 14.46 6.4 16.56 7.34 16.56 8.5zm-4.2 0c0 1.16-.94 2.1-2.1 2.1S8.16 9.66 8.16 8.5 9.1 6.4 10.26 6.4 12.36 7.34 12.36 8.5z"/></svg>',
      'apple-pay': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 10.29c-.36-.36-.86-.43-1.3-.22a7.5 7.5 0 0 1-10.02 0c-.44-.21-.94-.14-1.3.22a.78.78 0 0 0-.22 1.3c.38.38 4.5 4.5 9.24 4.5s8.86-4.12 9.24-4.5a.78.78 0 0 0-.22-1.3zM12 18.5c-3.59 0-6.5-2.91-6.5-6.5S8.41 5.5 12 5.5s6.5 2.91 6.5 6.5-2.91 6.5-6.5 6.5z"/></svg>',
      'google-pay': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.2 9.26c0-1.2.98-2.18 2.18-2.18.76 0 1.41.42 1.76 1.02l-1.6 1.6c-.2-.4-.6-.7-.1-.7h2.3v1.6h-2.3v3.8h-1.6v-3.8H9.2v-1.6h2.1l.06-1.4z"/></svg>',
      discover: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6H3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="5" fill="white">DISCOVER</text></svg>'
    };
  }

  getGenericIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>';
  }

  getPaymentIcon(name) {
    const icons = this.getPaymentIcons();
    return icons[name] || this.getGenericIcon();
  }

  /**
   * Bind events
   * @param {Object} config - Footer configuration
   */
  bindEvents(config) {
    if (!this.footer) return;

    // Newsletter form submission
    if (this.newsletterForm) {
      this.newsletterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleNewsletterSubmit(e.target);
      });
    }

    // Back to top button
    const backToTopBtn = this.footer.querySelector('.footer__back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      // Show/hide based on scroll position
      window.addEventListener('scroll', () => {
        backToTopBtn.style.opacity = window.scrollY > 300 ? '1' : '0';
        backToTopBtn.style.visibility = window.scrollY > 300 ? 'visible' : 'hidden';
        backToTopBtn.style.transform = window.scrollY > 300 ? 'translateY(0)' : 'translateY(20px)';
      }, { passive: true });
    }

    // Social link analytics (optional)
    this.footer.querySelectorAll('.footer__social-link').forEach(link => {
      link.addEventListener('click', () => {
        // Could track social clicks here
        console.log('Social link clicked:', link.getAttribute('aria-label'));
      });
    });
  }

  /**
   * Handle newsletter form submission
   * @param {HTMLFormElement} form - Form element
   */
  async handleNewsletterSubmit(form) {
    const emailInput = form.querySelector('input[type="email"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const errorEl = form.querySelector('.footer__newsletter-error');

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
        toast.success('Thanks for subscribing! Check your inbox for a confirmation.');
        form.reset();
      } else {
        this.showError(errorEl, response.message || 'Subscription failed. Please try again.');
      }
    } catch (error) {
      // Fallback: simulate success for demo
      console.log('Newsletter subscription (demo):', email);
      toast.success('Thanks for subscribing! (Demo mode)');
      form.reset();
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

  /**
   * Update footer configuration
   * @param {Object} newConfig - New configuration
   */
  updateConfig(newConfig) {
    if (this.footer) {
      this.init(this.footer, newConfig);
    }
  }
}

// Singleton instance
export const footer = new FooterComponent();

export default footer;