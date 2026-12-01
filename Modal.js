/**
 * Fatur Store - Modal Component
 * Accessible modal dialogs with focus trapping, animations, and multiple instances
 */

class ModalComponent {
  constructor() {
    this.modals = new Map();
    this.activeModal = null;
    this.bodyOverflow = '';
    this.focusStack = [];
    this.idCounter = 0;
  }

  init() {
    // Create modal container if not exists
    let container = document.getElementById('modal-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'modal-container';
      container.className = 'modal-container';
      document.body.appendChild(container);
    }

    // Handle escape key globally
    document.addEventListener('keydown', (e) => this.handleKeydown(e));

    // Handle backdrop clicks
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal__backdrop')) {
        this.closeTopModal();
      }
    });
  }

  /**
   * Create a new modal
   * @param {Object} options - Modal options
   * @param {string} options.title - Modal title
   * @param {string|HTMLElement} options.content - Modal content (HTML string or element)
   * @param {string} options.size - Modal size: 'sm', 'md', 'lg', 'xl', 'full'
   * @param {boolean} options.closable - Show close button
   * @param {boolean} options.backdropClose - Close on backdrop click
   * @param {boolean} options.escapeClose - Close on escape key
   * @param {Array} options.actions - Action buttons [{label, variant, handler, closeOnClick}]
   * @param {Function} options.onOpen - Callback when modal opens
   * @param {Function} options.onClose - Callback when modal closes
   * @param {Function} options.onBeforeClose - Callback before close (return false to prevent)
   * @returns {string} Modal ID
   */
  create(options = {}) {
    const id = `modal-${++this.idCounter}`;
    const {
      title = '',
      content = '',
      size = 'md',
      closable = true,
      backdropClose = true,
      escapeClose = true,
      actions = [],
      onOpen,
      onClose,
      onBeforeClose
    } = options;

    const modal = document.createElement('div');
    modal.className = `modal modal--${size}`;
    modal.id = id;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', `${id}-title`);
    modal.setAttribute('tabindex', '-1');

    const backdrop = document.createElement('div');
    backdrop.className = 'modal__backdrop';
    backdrop.setAttribute('data-modal-id', id);
    if (!backdropClose) {
      backdrop.style.pointerEvents = 'none';
    }

    const dialog = document.createElement('div');
    dialog.className = 'modal__dialog';
    dialog.setAttribute('role', 'document');

    let headerHtml = '';
    if (title || closable) {
      headerHtml = `
        <header class="modal__header">
          ${title ? `<h2 class="modal__title" id="${id}-title">${this.escapeHtml(title)}</h2>` : ''}
          ${closable ? `
            <button class="modal__close" type="button" aria-label="Close modal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          ` : ''}
        </header>
      `;
    }

    let actionsHtml = '';
    if (actions.length > 0) {
      actionsHtml = `
        <footer class="modal__footer">
          ${actions.map((action, index) => `
            <button
              class="btn btn--${action.variant || 'secondary'} modal__action"
              type="button"
              data-action-index="${index}"
              ${action.disabled ? 'disabled' : ''}
            >
              ${action.loading ? '<span class="btn__spinner"></span>' : ''}
              ${this.escapeHtml(action.label)}
            </button>
          `).join('')}
        </footer>
      `;
    }

    dialog.innerHTML = `
      ${headerHtml}
      <div class="modal__body" id="${id}-body">
        ${typeof content === 'string' ? content : ''}
      </div>
      ${actionsHtml}
    `;

    // Append content if it's an element
    if (content instanceof HTMLElement) {
      const body = dialog.querySelector('.modal__body');
      body.innerHTML = '';
      body.appendChild(content);
    }

    modal.appendChild(backdrop);
    modal.appendChild(dialog);

    // Store modal data
    const modalData = {
      id,
      element: modal,
      dialog,
      backdrop,
      options: { title, size, closable, backdropClose, escapeClose, actions, onOpen, onClose, onBeforeClose },
      previousActiveElement: null,
      focusableElements: [],
      firstFocusable: null,
      lastFocusable: null
    };

    this.modals.set(id, modalData);

    // Bind events
    this.bindModalEvents(modalData);

    return id;
  }

  bindModalEvents(modalData) {
    const { element, dialog, options } = modalData;

    // Close button
    const closeBtn = dialog.querySelector('.modal__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close(modalData.id));
    }

    // Action buttons
    const actionBtns = dialog.querySelectorAll('.modal__action');
    actionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.currentTarget.dataset.actionIndex, 10);
        const action = options.actions[index];
        if (action && action.handler) {
          const result = action.handler(e, this);
          if (result !== false && action.closeOnClick !== false) {
            this.close(modalData.id);
          }
        } else if (action.closeOnClick !== false) {
          this.close(modalData.id);
        }
      });
    });

    // Prevent closing when clicking inside dialog
    dialog.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  open(id) {
    const modalData = this.modals.get(id);
    if (!modalData || this.activeModal === id) return;

    // Close any existing modal first (stack behavior)
    if (this.activeModal) {
      this.close(this.activeModal, false);
    }

    const { element, dialog, options } = modalData;

    // Store previous active element for focus restoration
    modalData.previousActiveElement = document.activeElement;

    // Add to DOM
    document.body.appendChild(element);

    // Prevent body scroll
    this.disableBodyScroll();

    // Calculate focusable elements
    this.updateFocusableElements(modalData);

    // Focus management
    this.trapFocus(modalData);

    // Trigger animation
    requestAnimationFrame(() => {
      element.classList.add('modal--open');
      dialog.classList.add('modal__dialog--open');
    });

    // Call onOpen callback
    if (options.onOpen) {
      options.onOpen(modalData);
    }

    this.activeModal = id;
  }

  close(id, triggerCallback = true) {
    const modalData = this.modals.get(id);
    if (!modalData) return;

    const { element, dialog, options, previousActiveElement } = modalData;

    // Check beforeClose callback
    if (triggerCallback && options.onBeforeClose) {
      const shouldClose = options.onBeforeClose(modalData);
      if (shouldClose === false) return;
    }

    // Start closing animation
    element.classList.remove('modal--open');
    dialog.classList.remove('modal__dialog--open');

    // Wait for animation
    const handleTransitionEnd = () => {
      element.removeEventListener('transitionend', handleTransitionEnd);

      // Remove from DOM
      if (element.parentNode) {
        element.parentNode.removeChild(element);
      }

      // Restore body scroll if no more modals
      if (this.activeModal === id) {
        this.activeModal = null;
        this.enableBodyScroll();
      }

      // Restore focus
      if (previousActiveElement && previousActiveElement.focus) {
        previousActiveElement.focus();
      }

      // Call onClose callback
      if (triggerCallback && options.onClose) {
        options.onClose(modalData);
      }

      // Clean up if not keeping in stack
      if (!modalData.keepInStack) {
        this.destroy(id);
      }
    };

    element.addEventListener('transitionend', handleTransitionEnd);

    // Fallback in case transition doesn't fire
    setTimeout(handleTransitionEnd, 300);
  }

  closeTopModal() {
    if (this.activeModal) {
      this.close(this.activeModal);
    }
  }

  closeAll() {
    const ids = Array.from(this.modals.keys());
    ids.forEach(id => this.close(id));
  }

  destroy(id) {
    const modalData = this.modals.get(id);
    if (modalData) {
      this.modals.delete(id);
    }
  }

  updateFocusableElements(modalData) {
    const { dialog } = modalData;
    const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = Array.from(dialog.querySelectorAll(focusableSelector))
      .filter(el => !el.disabled && !el.hidden && el.offsetParent !== null);

    modalData.focusableElements = focusableElements;
    modalData.firstFocusable = focusableElements[0] || dialog;
    modalData.lastFocusable = focusableElements[focusableElements.length - 1] || dialog;
  }

  trapFocus(modalData) {
    const { dialog, firstFocusable, lastFocusable } = modalData;

    // Focus first focusable element
    setTimeout(() => {
      if (firstFocusable && firstFocusable.focus) {
        firstFocusable.focus();
      }
    }, 100);

    // Handle tab key
    const handleTab = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable?.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable?.focus();
        }
      }
    };

    dialog.addEventListener('keydown', handleTab);
    modalData.focusTrapHandler = handleTab;
  }

  untrapFocus(modalData) {
    if (modalData.focusTrapHandler) {
      modalData.dialog.removeEventListener('keydown', modalData.focusTrapHandler);
    }
  }

  handleKeydown(e) {
    if (e.key === 'Escape' && this.activeModal) {
      const modalData = this.modals.get(this.activeModal);
      if (modalData?.options.escapeClose !== false) {
        this.close(this.activeModal);
      }
    }
  }

  disableBodyScroll() {
    if (document.body.style.overflow !== 'hidden') {
      this.bodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
    }
  }

  enableBodyScroll() {
    if (this.activeModal === null) {
      document.body.style.overflow = this.bodyOverflow;
      document.body.style.paddingRight = '';
    }
  }

  updateContent(id, content) {
    const modalData = this.modals.get(id);
    if (!modalData) return;

    const body = modalData.dialog.querySelector('.modal__body');
    if (body) {
      if (typeof content === 'string') {
        body.innerHTML = content;
      } else if (content instanceof HTMLElement) {
        body.innerHTML = '';
        body.appendChild(content);
      }
      this.updateFocusableElements(modalData);
    }
  }

  updateTitle(id, title) {
    const modalData = this.modals.get(id);
    if (!modalData) return;

    const titleEl = modalData.dialog.querySelector('.modal__title');
    if (titleEl) {
      titleEl.textContent = title;
    }
  }

  setActionLoading(id, index, loading) {
    const modalData = this.modals.get(id);
    if (!modalData) return;

    const btn = modalData.dialog.querySelector(`.modal__action[data-action-index="${index}"]`);
    if (btn) {
      btn.disabled = loading;
      if (loading) {
        btn.innerHTML = '<span class="btn__spinner"></span>' + btn.textContent.trim();
      } else {
        // Restore original text (would need to store it)
        const action = modalData.options.actions[index];
        if (action) {
          btn.innerHTML = this.escapeHtml(action.label);
        }
      }
    }
  }

  setActionDisabled(id, index, disabled) {
    const modalData = this.modals.get(id);
    if (!modalData) return;

    const btn = modalData.dialog.querySelector(`.modal__action[data-action-index="${index}"]`);
    if (btn) {
      btn.disabled = disabled;
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Convenience methods for common modal types
  alert(message, title = 'Alert') {
    return this.create({
      title,
      content: `<div class="modal__alert"><p>${this.escapeHtml(message)}</p></div>`,
      size: 'sm',
      actions: [{ label: 'OK', variant: 'primary' }]
    });
  }

  confirm(message, title = 'Confirm', onConfirm, onCancel) {
    return this.create({
      title,
      content: `<div class="modal__confirm"><p>${this.escapeHtml(message)}</p></div>`,
      size: 'sm',
      actions: [
        { label: 'Cancel', variant: 'ghost', handler: onCancel },
        { label: 'Confirm', variant: 'danger', handler: onConfirm }
      ]
    });
  }

  prompt(message, title = 'Input', defaultValue = '', onConfirm, onCancel) {
    const id = this.create({
      title,
      content: `
        <div class="modal__prompt">
          <p>${this.escapeHtml(message)}</p>
          <input type="text" class="form-input modal__prompt-input" value="${this.escapeHtml(defaultValue)}" autofocus>
        </div>
      `,
      size: 'sm',
      actions: [
        { label: 'Cancel', variant: 'ghost', handler: onCancel },
        {
          label: 'OK',
          variant: 'primary',
          handler: (e, modal) => {
            const input = modal.dialog.querySelector('.modal__prompt-input');
            if (onConfirm) onConfirm(input?.value || '');
          }
        }
      ],
      onOpen: (modalData) => {
        const input = modalData.dialog.querySelector('.modal__prompt-input');
        if (input) {
          input.focus();
          input.select();
        }
      }
    });
    return id;
  }
}

// Singleton instance
export const modal = new ModalComponent();

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => modal.init());
} else {
  modal.init();
}

export default modal;