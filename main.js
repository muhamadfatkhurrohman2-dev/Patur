/**
 * Fatur Store - Main Application
 * Application initialization, routing, and global event handling
 */

import { store } from './store.js';
import { api } from './api.js';
import { heroSlider } from './components/HeroSlider.js';
import { productCarousel } from './components/ProductCarousel.js';
import { categoryGrid } from './components/CategoryGrid.js';
import { flashSale } from './components/FlashSale.js';
import { brands } from './components/Brands.js';
import { features } from './components/Features.js';
import { newsletter } from './components/Newsletter.js';
import { footer } from './components/Footer.js';
import { toast } from './components/Toast.js';

// Application state
const App = {
  initialized: false,
  currentPage: null,

  /**
   * Initialize the application
   */
  async init() {
    if (this.initialized) return;
    this.initialized = true;

    // Initialize store from localStorage
    await store.initialize();

    // Set up API base URL
    api.configure();

    // Initialize components
    this.initComponents();

    // Set up page routing
    this.setupRouting();

    // Initialize event listeners
    this.initEventListeners();

    // Show welcome toast
    toast.success('Welcome to Fatur Store!');
  },

  /**
   * Initialize all components
   */
  initComponents() {
    // Initialize hero slider
    heroSlider.init('#hero-slider', {
      autoplay: true,
      autoplayInterval: 6000,
      pauseOnHover: true,
      showArrows: true,
      showPagination: true,
      showProgress: true,
      loop: true
    });

    // Initialize product carousel (featured products)
    productCarousel.init('#product-carousel', {
      autoplay: true,
      autoplayInterval: 4000,
      pauseOnHover: true,
      swipeEnabled: true,
      keyboardNav: true,
      responsive: {
        1200: { slidesToShow: 5 },
        992: { slidesToShow: 4 },
        768: { slidesToShow: 3 },
        576: { slidesToShow: 2 },
        0: { slidesToShow: 1 }
      }
    });

    // Initialize category grid
    categoryGrid.init('#category-grid', {
      columns: 4,
      showImages: true,
      showProductCount: true,
      variant: 'default'
    });

    // Initialize flash sale
    flashSale.init('#flash-sale', {
      title: 'Flash Sale',
      subtitle: 'Limited time offers ending soon',
      showCountdown: true,
      showProgressBar: true,
      totalStock: 50,
      soldCount: 12
    });

    // Initialize brands slider
    brands.init('#brands-slider', {
      columns: 5,
      showLogos: true,
      autoplay: true,
      autoplayInterval: 3000,
      loop: true
    });

    // Initialize features grid
    features.init('#features-grid', {
      columns: 3,
      showImages: true,
      showDescription: true,
      variant: 'default'
    });

    // Initialize newsletter
    newsletter.init('#newsletter-modal', {
      title: 'Subscribe to Our Newsletter',
      description: 'Get the latest updates, offers, and savings delivered to your inbox.',
      showDescription: true
    });

    // Initialize footer
    footer.init('footer', {
      companyName: 'Fatur Store',
      tagline: 'Your trusted online marketplace',
      showBackToTop: true
    });
  },

  /**
   * Set up page routing based on current URL
   */
  setupRouting() {
    const path = window.location.pathname;
    const page = this.getPageFromPath(path);

    this.currentPage = page;

    // Hide all page containers
    document.querySelectorAll('[data-page]').forEach(el => {
      el.classList.add('hidden');
    });

    // Show current page
    const currentContainer = document.querySelector(`[data-page="${page}"]`);
    if (currentContainer) {
      currentContainer.classList.remove('hidden');
    }

    // Update nav active state
    this.updateNavActive(page);
  },

  /**
   * Get page name from path
   * @param {string} path - URL path
   * @returns {string} Page name
   */
  getPageFromPath(path) {
    const pages = {
      '/': 'home',
      '/home.html': 'home',
      '/products.html': 'products',
      '/product.html': 'product',
      '/cart.html': 'cart',
      '/checkout.html': 'checkout',
      '/category.html': 'category',
      '/wishlist.html': 'wishlist',
      '/account/orders.html': 'orders',
      '/account/profile.html': 'profile',
      '/checkout.html': 'checkout',
      '/tracking.html': 'tracking',
      '/help.html': 'help',
      '/contact.html': 'contact',
      '/about.html': 'about',
      '/privacy.html': 'privacy',
      '/terms.html': 'terms',
      '/cookies.html': 'cookies',
      '/accessibility.html': 'accessibility',
      '/sustainability.html': 'sustainability',
      '/affiliate.html': 'affiliate',
      '/careers.html': 'careers',
      '/gift-cards.html': 'gift-cards',
      '/login.html': 'login',
      '/register.html': 'register'
    };

    return pages[path] || 'home';
  },

  /**
   * Update navigation active state
   * @param {string} page - Current page
   */
  updateNavActive(page) {
    const navLinks = document.querySelectorAll('.header__nav-link, .footer__nav-link');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && (href === window.location.pathname || (window.location.pathname === '/' && href === '/'))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  },

  /**
   * Initialize global event listeners
   */
  initEventListeners() {
    // Search form
    const searchForm = document.querySelector('.header__search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchForm.querySelector('input').value.trim();
        if (query) {
          this.navigateToProducts(query);
        }
      });
    }

    // Cart count update
    this.updateCartCount();

    // Scroll reveal for elements
    this.initScrollReveal();

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // Cart quantity inputs
    document.querySelectorAll('.cart__quantity-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const newQuantity = parseInt(e.target.value, 10);
        if (newQuantity >= 1) {
          // Could update cart via API
          toast.info(`Quantity updated to ${newQuantity}`);
        } else {
          e.target.value = 1;
        }
      });
    });

    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.hide();
        }
      });
    });
  },

  /**
   * Update cart count in header
   */
  async updateCartCount() {
    try {
      const cartCount = await store.getCartCount();
      const cartCountElements = document.querySelectorAll('.header__cart-count, .cart-icon__count');
      cartCountElements.forEach(el => {
        el.textContent = cartCount;
        el.style.display = cartCount > 0 ? 'block' : 'none';
      });
    } catch (error) {
      console.error('Failed to update cart count:', error);
    }
  },

  /**
   * Navigate to products page with search query
   * @param {string} query - Search query
   */
  navigateToProducts(query) {
    const searchTerm = encodeURIComponent(query);
    window.location.href = `/products.html?search=${searchTerm}`;
  },

  /**
   * Initialize scroll reveal animations
   */
  initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      revealObserver.observe(el);
    });
  }
};

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}

export { App };