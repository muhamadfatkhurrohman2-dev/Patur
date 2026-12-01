/**
 * Fatur Store - Toast Notification Component
 * Accessible toast notifications with multiple types and positions
 */

import { store } from '../store.js';

class ToastComponent {
  constructor() {
    this.container = null;
    this.toasts = new Map();
    this.idCounter = 0;
    this.defaultDuration = 5000;
    this.maxToasts = 5;
  }

  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'toast-container';
      this.container.setAttribute('role', 'region');
      this.container.setAttribute('aria-label', 'Notifications');
      this.container.setAttribute('aria-live', 'polite');
      this.container.setAttribute('aria-atomic', 'false');
      document.body.appendChild(this.container);
    }

    // Listen for store toast events
    this.bindStoreEvents();
  }

  bindStoreEvents() {
    // Override store's showToast to use our component
    const originalShowToast = store.showToast.bind(store);
    store.showToast = (message, type = 'info', duration = this.defaultDuration) => {
      this.show(message, type, duration);
      return originalShowToast(message, type, duration);
    };
  }

  show(message, type = 'info', duration = this.defaultDuration) {
    // Limit number of toasts
    if (this.toasts.size >= this.maxToasts) {
      const oldestId = this.toasts.keys().next().value;
      this.dismiss(oldestId);
    }

    const id = ++this.idCounter;
    const toast = this.createToast(id, message, type);

    this.toasts.set(id, { element: toast, timeout: null });
    this.container.appendChild(toast);

    // Force reflow for animation
    requestAnimationFrame(() => {
      toast.classList.add('toast--visible');
    });

    // Auto dismiss
    if (duration > 0) {
      const timeout = setTimeout(() => this.dismiss(id), duration);
      this.toasts.get(id).timeout = timeout;
    }

    // Pause on hover
    toast.addEventListener('mouseenter', () => this.pause(id));
    toast.addEventListener('mouseleave', () => this.resume(id));

    // Announce to screen readers
    this.announce(message, type);

    return id;
  }

  createToast(id, message, type) {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('data-toast-id', id);

    const icons = {
      success: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    toast.innerHTML = `
      <div class="toast__icon-wrapper" aria-hidden="true">
        ${icons[type] || icons.info}
      </div>
      <div class="toast__content">
        <p class="toast__message">${this.escapeHtml(message)}</p>
      </div>
      <button class="toast__close" aria-label="Dismiss notification" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="toast__progress" aria-hidden="true"></div>
    `;

    // Close button handler
    const closeBtn = toast.querySelector('.toast__close');
    closeBtn.addEventListener('click', () => this.dismiss(id));

    // Keyboard support
    toast.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        this.dismiss(id);
      }
    });

    return toast;
  }

  dismiss(id) {
    const toastData = this.toasts.get(id);
    if (!toastData) return;

    if (toastData.timeout) {
      clearTimeout(toastData.timeout);
    }

    toastData.element.classList.remove('toast--visible');
    toastData.element.classList.add('toast--hiding');

    toastData.element.addEventListener('transitionend', () => {
      if (toastData.element.parentNode) {
        toastData.element.parentNode.removeChild(toastData.element);
      }
      this.toasts.delete(id);
    }, { once: true });
  }

  pause(id) {
    const toastData = this.toasts.get(id);
    if (toastData && toastData.timeout) {
      clearTimeout(toastData.timeout);
      toastData.timeout = null;
      toastData.element.classList.add('toast--paused');
    }
  }

  resume(id) {
    const toastData = this.toasts.get(id);
    if (toastData && !toastData.timeout) {
      toastData.element.classList.remove('toast--paused');
      toastData.timeout = setTimeout(() => this.dismiss(id), this.defaultDuration);
    }
  }

  dismissAll() {
    this.toasts.forEach((_, id) => this.dismiss(id));
  }

  announce(message, type) {
    // Create a live region for screen readers
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.textContent = `${type}: ${message}`;
    document.body.appendChild(liveRegion);

    setTimeout(() => {
      if (liveRegion.parentNode) {
        liveRegion.parentNode.removeChild(liveRegion);
      }
    }, 1000);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Convenience methods
  success(message, duration) { return this.show(message, 'success', duration); }
  error(message, duration) { return this.show(message, 'error', duration); }
  warning(message, duration) { return this.show(message, 'warning', duration); }
  info(message, duration) { return this.show(message, 'info', duration); }
}

// Singleton instance
export const toast = new ToastComponent();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => toast.init());
} else {
  toast.init();
}

export default toast;