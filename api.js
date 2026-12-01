/**
 * Fatur Store - Mock API Layer
 * Simulates backend API calls with localStorage persistence
 * Provides consistent interface for future backend integration
 */

import { store } from './store.js';

const API_DELAY = 300; // Simulated network delay
const API_ERROR_RATE = 0; // Set to 0.1 for 10% error simulation

class ApiError extends Error {
  constructor(message, code = 'API_ERROR', status = 500) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function simulateError() {
  if (Math.random() < API_ERROR_RATE) {
    throw new ApiError('Network error. Please try again.', 'NETWORK_ERROR', 503);
  }
}

function createResponse(data, meta = {}) {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  };
}

function createErrorResponse(message, code = 'API_ERROR', status = 500) {
  return {
    success: false,
    error: {
      message,
      code,
      status
    }
  };
}

/**
 * Products API
 */
export const productsApi = {
  async getAll(params = {}) {
    await delay(API_DELAY);
    simulateError();

    let products = store.getProducts();

    // Filter by category
    if (params.category) {
      products = products.filter(p => p.category === params.category);
    }

    // Filter by brand
    if (params.brand) {
      products = products.filter(p => p.brand === params.brand);
    }

    // Filter by status
    if (params.status) {
      products = products.filter(p => p.status === params.status);
    }

    // Search
    if (params.search) {
      const search = params.search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }

    // Sort
    if (params.sort) {
      switch (params.sort) {
        case 'price_asc':
          products.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          products.sort((a, b) => b.price - a.price);
          break;
        case 'newest':
          products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          break;
        case 'popular':
          products.sort((a, b) => (b.rating?.count || 0) - (a.rating?.count || 0));
          break;
        case 'name_asc':
          products.sort((a, b) => a.name.localeCompare(b.name));
          break;
      }
    }

    // Pagination
    const page = params.page || 1;
    const limit = params.limit || 12;
    const total = products.length;
    const totalPages = Math.ceil(total / limit);
    const paginatedProducts = products.slice((page - 1) * limit, page * limit);

    return createResponse(paginatedProducts, { page, limit, total, totalPages });
  },

  async getById(id) {
    await delay(API_DELAY);
    simulateError();

    const product = store.getProductById(id);
    if (!product) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }
    return createResponse(product);
  },

  async getBySlug(slug) {
    await delay(API_DELAY);
    simulateError();

    const product = store.getProductBySlug(slug);
    if (!product) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }
    return createResponse(product);
  },

  async getFeatured(limit = 8) {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getFeaturedProducts(limit));
  },

  async getNewArrivals(limit = 8) {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getNewArrivals(limit));
  },

  async getOnSale(limit = 8) {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getOnSaleProducts(limit));
  },

  async getBestsellers(limit = 8) {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getBestSellers(limit));
  },

  async getRelated(productId, limit = 4) {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getRelatedProducts(productId, limit));
  },

  async create(productData) {
    await delay(API_DELAY);
    simulateError();

    const product = store.addProduct(productData);
    return createResponse(product, { action: 'created' });
  },

  async update(id, productData) {
    await delay(API_DELAY);
    simulateError();

    const product = store.updateProduct(id, productData);
    if (!product) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }
    return createResponse(product, { action: 'updated' });
  },

  async delete(id) {
    await delay(API_DELAY);
    simulateError();

    const success = store.deleteProduct(id);
    if (!success) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  },

  async updateStock(id, quantity) {
    await delay(API_DELAY);
    simulateError();

    const product = store.getProductById(id);
    if (!product) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }

    const newStock = Math.max(0, (product.stock || 0) + quantity);
    const updated = store.updateProduct(id, { stock: newStock });
    return createResponse(updated, { action: 'stock_updated' });
  }
};

/**
 * Categories API
 */
export const categoriesApi = {
  async getAll(params = {}) {
    await delay(API_DELAY);
    simulateError();

    let categories = store.getCategories();

    if (params.rootOnly) {
      categories = categories.filter(c => !c.parent);
    }

    if (params.parent) {
      categories = categories.filter(c => c.parent === params.parent);
    }

    return createResponse(categories);
  },

  async getById(id) {
    await delay(API_DELAY);
    simulateError();

    const category = store.getCategoryById(id);
    if (!category) {
      throw new ApiError('Category not found', 'NOT_FOUND', 404);
    }
    return createResponse(category);
  },

  async getBySlug(slug) {
    await delay(API_DELAY);
    simulateError();

    const category = store.getCategoryBySlug(slug);
    if (!category) {
      throw new ApiError('Category not found', 'NOT_FOUND', 404);
    }
    return createResponse(category);
  },

  async getTree() {
    await delay(API_DELAY);
    simulateError();

    const categories = store.getCategories();
    const roots = categories.filter(c => !c.parent);

    const buildTree = (parentId) => {
      return categories
        .filter(c => c.parent === parentId)
        .map(c => ({
          ...c,
          children: buildTree(c.id)
        }));
    };

    return createResponse(roots.map(r => ({
      ...r,
      children: buildTree(r.id)
    })));
  },

  async create(categoryData) {
    await delay(API_DELAY);
    simulateError();

    const category = store.addCategory(categoryData);
    return createResponse(category, { action: 'created' });
  },

  async update(id, categoryData) {
    await delay(API_DELAY);
    simulateError();

    const category = store.updateCategory(id, categoryData);
    if (!category) {
      throw new ApiError('Category not found', 'NOT_FOUND', 404);
    }
    return createResponse(category, { action: 'updated' });
  },

  async delete(id) {
    await delay(API_DELAY);
    simulateError();

    const success = store.deleteCategory(id);
    if (!success) {
      throw new ApiError('Category not found or has children', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  }
};

/**
 * Brands API
 */
export const brandsApi = {
  async getAll() {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getBrands());
  },

  async getById(id) {
    await delay(API_DELAY);
    simulateError();

    const brand = store.getBrandById(id);
    if (!brand) {
      throw new ApiError('Brand not found', 'NOT_FOUND', 404);
    }
    return createResponse(brand);
  },

  async create(brandData) {
    await delay(API_DELAY);
    simulateError();

    const brand = store.addBrand(brandData);
    return createResponse(brand, { action: 'created' });
  },

  async update(id, brandData) {
    await delay(API_DELAY);
    simulateError();

    const brand = store.updateBrand(id, brandData);
    if (!brand) {
      throw new ApiError('Brand not found', 'NOT_FOUND', 404);
    }
    return createResponse(brand, { action: 'updated' });
  },

  async delete(id) {
    await delay(API_DELAY);
    simulateError();

    const success = store.deleteBrand(id);
    if (!success) {
      throw new ApiError('Brand not found', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  }
};

/**
 * Cart API
 */
export const cartApi = {
  async get() {
    await delay(API_DELAY);
    simulateError();

    const items = store.getCart();
    const subtotal = store.getCartSubtotal();
    const count = store.getCartCount();

    return createResponse({ items, subtotal, count });
  },

  async add(productId, quantity = 1, variantId = null) {
    await delay(API_DELAY);
    simulateError();

    const product = store.getProductById(productId);
    if (!product) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }

    // Check stock
    let availableStock = product.stock || 0;
    if (variantId) {
      const variant = product.variants?.find(v => v.id === variantId);
      if (variant) {
        availableStock = variant.stock || 0;
      }
    }

    const currentInCart = store.getCart().find(item =>
      item.productId === productId && item.variantId === variantId
    );
    const currentQty = currentInCart?.quantity || 0;

    if (currentQty + quantity > availableStock) {
      throw new ApiError('Insufficient stock', 'INSUFFICIENT_STOCK', 400);
    }

    store.addToCart(productId, quantity, variantId);
    const items = store.getCart();
    const subtotal = store.getCartSubtotal();
    const count = store.getCartCount();

    return createResponse({ items, subtotal, count }, { action: 'added' });
  },

  async update(productId, quantity, variantId = null) {
    await delay(API_DELAY);
    simulateError();

    if (quantity <= 0) {
      return this.remove(productId, variantId);
    }

    const product = store.getProductById(productId);
    if (!product) {
      throw new ApiError('Product not found', 'NOT_FOUND', 404);
    }

    let availableStock = product.stock || 0;
    if (variantId) {
      const variant = product.variants?.find(v => v.id === variantId);
      if (variant) {
        availableStock = variant.stock || 0;
      }
    }

    if (quantity > availableStock) {
      throw new ApiError('Insufficient stock', 'INSUFFICIENT_STOCK', 400);
    }

    store.updateCartQuantity(productId, quantity, variantId);
    const items = store.getCart();
    const subtotal = store.getCartSubtotal();
    const count = store.getCartCount();

    return createResponse({ items, subtotal, count }, { action: 'updated' });
  },

  async remove(productId, variantId = null) {
    await delay(API_DELAY);
    simulateError();

    store.removeFromCart(productId, variantId);
    const items = store.getCart();
    const subtotal = store.getCartSubtotal();
    const count = store.getCartCount();

    return createResponse({ items, subtotal, count }, { action: 'removed' });
  },

  async clear() {
    await delay(API_DELAY);
    simulateError();

    store.clearCart();
    return createResponse({ items: [], subtotal: 0, count: 0 }, { action: 'cleared' });
  },

  async applyVoucher(code) {
    await delay(API_DELAY);
    simulateError();

    const cart = store.getCart();
    const subtotal = store.getCartSubtotal();

    const validation = store.validateVoucher(code, subtotal);
    if (!validation.valid) {
      throw new ApiError(validation.message, 'INVALID_VOUCHER', 400);
    }

    return createResponse({
      code,
      discount: validation.discount,
      discountType: validation.voucher.type,
      message: validation.message
    }, { action: 'voucher_applied' });
  }
};

/**
 * Orders API
 */
export const ordersApi = {
  async getAll(params = {}) {
    await delay(API_DELAY);
    simulateError();

    let orders = store.getOrders();

    if (params.userId) {
      orders = orders.filter(o => o.userId === params.userId);
    }

    if (params.status) {
      orders = orders.filter(o => o.status === params.status);
    }

    // Sort by newest first
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const page = params.page || 1;
    const limit = params.limit || 10;
    const total = orders.length;
    const totalPages = Math.ceil(total / limit);
    const paginatedOrders = orders.slice((page - 1) * limit, page * limit);

    return createResponse(paginatedOrders, { page, limit, total, totalPages });
  },

  async getById(id) {
    await delay(API_DELAY);
    simulateError();

    const order = store.getOrderById(id);
    if (!order) {
      throw new ApiError('Order not found', 'NOT_FOUND', 404);
    }
    return createResponse(order);
  },

  async create(orderData) {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('User not logged in', 'UNAUTHORIZED', 401);
    }

    const cart = store.getCart();
    if (cart.length === 0) {
      throw new ApiError('Cart is empty', 'EMPTY_CART', 400);
    }

    const subtotal = store.getCartSubtotal();
    const voucher = orderData.voucher ? store.validateVoucher(orderData.voucher, subtotal) : null;
    const discount = voucher?.valid ? voucher.discount : 0;

    const shippingOption = store.getShippingOptions().find(s => s.id === orderData.shippingId);
    const shippingCost = shippingOption ? shippingOption.cost : 0;

    const total = subtotal - discount + shippingCost;

    const order = store.createOrder({
      userId: user.id,
      items: cart.map(item => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
        image: item.image,
        variant: item.variant
      })),
      subtotal,
      discount,
      shippingCost,
      total,
      shippingAddress: orderData.shippingAddress,
      billingAddress: orderData.billingAddress || orderData.shippingAddress,
      shippingMethod: shippingOption?.name || 'Standard Shipping',
      paymentMethod: orderData.paymentMethod,
      voucher: orderData.voucher || null,
      notes: orderData.notes || ''
    });

    // Clear cart after successful order
    store.clearCart();

    // Reduce stock
    for (const item of cart) {
      const product = store.getProductById(item.productId);
      if (product) {
        if (item.variantId) {
          const variant = product.variants.find(v => v.id === item.variantId);
          if (variant) {
            variant.stock = Math.max(0, (variant.stock || 0) - item.quantity);
          }
        } else {
          product.stock = Math.max(0, (product.stock || 0) - item.quantity);
        }
        store.updateProduct(product.id, { stock: product.stock, variants: product.variants });
      }
    }

    return createResponse(order, { action: 'created' });
  },

  async updateStatus(id, status) {
    await delay(API_DELAY);
    simulateError();

    const order = store.updateOrderStatus(id, status);
    if (!order) {
      throw new ApiError('Order not found', 'NOT_FOUND', 404);
    }
    return createResponse(order, { action: 'status_updated' });
  },

  async cancel(id) {
    await delay(API_DELAY);
    simulateError();

    const order = store.getOrderById(id);
    if (!order) {
      throw new ApiError('Order not found', 'NOT_FOUND', 404);
    }

    if (['delivered', 'cancelled', 'refunded'].includes(order.status)) {
      throw new ApiError('Cannot cancel this order', 'INVALID_STATUS', 400);
    }

    const updated = store.updateOrderStatus(id, 'cancelled');

    // Restore stock
    for (const item of order.items) {
      const product = store.getProductById(item.productId);
      if (product) {
        if (item.variantId) {
          const variant = product.variants.find(v => v.id === item.variantId);
          if (variant) {
            variant.stock = (variant.stock || 0) + item.quantity;
          }
        } else {
          product.stock = (product.stock || 0) + item.quantity;
        }
        store.updateProduct(product.id, { stock: product.stock, variants: product.variants });
      }
    }

    return createResponse(updated, { action: 'cancelled' });
  }
};

/**
 * Vouchers API
 */
export const vouchersApi = {
  async getAll(params = {}) {
    await delay(API_DELAY);
    simulateError();

    let vouchers = store.getVouchers();

    if (params.activeOnly) {
      const now = new Date();
      vouchers = vouchers.filter(v =>
        v.isActive &&
        new Date(v.validFrom) <= now &&
        new Date(v.validUntil) >= now
      );
    }

    return createResponse(vouchers);
  },

  async getById(id) {
    await delay(API_DELAY);
    simulateError();

    const voucher = store.getVoucherById(id);
    if (!voucher) {
      throw new ApiError('Voucher not found', 'NOT_FOUND', 404);
    }
    return createResponse(voucher);
  },

  async validate(code, cartTotal) {
    await delay(API_DELAY);
    simulateError();

    const validation = store.validateVoucher(code, cartTotal);
    return createResponse(validation);
  },

  async create(voucherData) {
    await delay(API_DELAY);
    simulateError();

    const voucher = store.addVoucher(voucherData);
    return createResponse(voucher, { action: 'created' });
  },

  async update(id, voucherData) {
    await delay(API_DELAY);
    simulateError();

    const voucher = store.updateVoucher(id, voucherData);
    if (!voucher) {
      throw new ApiError('Voucher not found', 'NOT_FOUND', 404);
    }
    return createResponse(voucher, { action: 'updated' });
  },

  async delete(id) {
    await delay(API_DELAY);
    simulateError();

    const success = store.deleteVoucher(id);
    if (!success) {
      throw new ApiError('Voucher not found', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  }
};

/**
 * Shipping API
 */
export const shippingApi = {
  async getOptions() {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getShippingOptions());
  },

  async calculate(cartTotal, shippingId) {
    await delay(API_DELAY);
    simulateError();

    const options = store.getShippingOptions();
    const selected = options.find(s => s.id === shippingId);

    if (!selected) {
      throw new ApiError('Shipping option not found', 'NOT_FOUND', 404);
    }

    const isFree = cartTotal >= (selected.freeThreshold || Infinity);
    const cost = isFree ? 0 : selected.cost;

    return createResponse({
      shippingId: selected.id,
      name: selected.name,
      cost,
      estimatedDays: selected.estimatedDays,
      isFree,
      freeThreshold: selected.freeThreshold
    });
  },

  async create(shippingData) {
    await delay(API_DELAY);
    simulateError();

    const shipping = store.addShippingOption(shippingData);
    return createResponse(shipping, { action: 'created' });
  },

  async update(id, shippingData) {
    await delay(API_DELAY);
    simulateError();

    const shipping = store.updateShippingOption(id, shippingData);
    if (!shipping) {
      throw new ApiError('Shipping option not found', 'NOT_FOUND', 404);
    }
    return createResponse(shipping, { action: 'updated' });
  },

  async delete(id) {
    await delay(API_DELAY);
    simulateError();

    const success = store.deleteShippingOption(id);
    if (!success) {
      throw new ApiError('Shipping option not found', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  }
};

/**
 * User API
 */
export const userApi = {
  async getCurrent() {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('Not authenticated', 'UNAUTHORIZED', 401);
    }
    return createResponse(user);
  },

  async login(email, password) {
    await delay(API_DELAY);
    simulateError();

    // In real app, this would validate against backend
    // For demo, accept any email/password
    const user = store.login({ email, name: email.split('@')[0] });
    return createResponse(user, { action: 'login' });
  },

  async register(userData) {
    await delay(API_DELAY);
    simulateError();

    const user = store.login({
      email: userData.email,
      name: userData.name,
      phone: userData.phone
    });
    return createResponse(user, { action: 'register' });
  },

  async logout() {
    await delay(API_DELAY);
    simulateError();

    store.logout();
    return createResponse({ success: true }, { action: 'logout' });
  },

  async update(userData) {
    await delay(API_DELAY);
    simulateError();

    const user = store.updateUser(userData);
    if (!user) {
      throw new ApiError('User not found', 'NOT_FOUND', 404);
    }
    return createResponse(user, { action: 'updated' });
  },

  async getAddresses() {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('Not authenticated', 'UNAUTHORIZED', 401);
    }

    return createResponse(store.getAddresses());
  },

  async getDefaultAddress() {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('Not authenticated', 'UNAUTHORIZED', 401);
    }

    return createResponse(store.getDefaultAddress());
  },

  async addAddress(addressData) {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('Not authenticated', 'UNAUTHORIZED', 401);
    }

    const address = store.addAddress(addressData);
    return createResponse(address, { action: 'created' });
  },

  async updateAddress(id, addressData) {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('Not authenticated', 'UNAUTHORIZED', 401);
    }

    const address = store.updateAddress(id, addressData);
    if (!address) {
      throw new ApiError('Address not found', 'NOT_FOUND', 404);
    }
    return createResponse(address, { action: 'updated' });
  },

  async deleteAddress(id) {
    await delay(API_DELAY);
    simulateError();

    const user = store.getUser();
    if (!user) {
      throw new ApiError('Not authenticated', 'UNAUTHORIZED', 401);
    }

    const success = store.deleteAddress(id);
    if (!success) {
      throw new ApiError('Address not found', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  }
};

/**
 * Wishlist API
 */
export const wishlistApi = {
  async get() {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getWishlist());
  },

  async toggle(productId) {
    await delay(API_DELAY);
    simulateError();

    const result = store.toggleWishlist(productId);
    return createResponse(result, { action: result.added ? 'added' : 'removed' });
  },

  async clear() {
    await delay(API_DELAY);
    simulateError();

    store.clearWishlist();
    return createResponse([], { action: 'cleared' });
  }
};

/**
 * Notifications API
 */
export const notificationsApi = {
  async getAll(params = {}) {
    await delay(API_DELAY);
    simulateError();

    let notifications = store.getNotifications();

    if (params.unreadOnly) {
      notifications = notifications.filter(n => !n.read);
    }

    return createResponse(notifications);
  },

  async markAsRead(id) {
    await delay(API_DELAY);
    simulateError();

    const notification = store.markNotificationRead(id);
    if (!notification) {
      throw new ApiError('Notification not found', 'NOT_FOUND', 404);
    }
    return createResponse(notification, { action: 'marked_read' });
  },

  async markAllAsRead() {
    await delay(API_DELAY);
    simulateError();

    const notifications = store.getNotifications();
    notifications.forEach(n => store.markNotificationRead(n.id));
    return createResponse(notifications, { action: 'all_marked_read' });
  },

  async delete(id) {
    await delay(API_DELAY);
    simulateError();

    const success = store.deleteNotification(id);
    if (!success) {
      throw new ApiError('Notification not found', 'NOT_FOUND', 404);
    }
    return createResponse({ id }, { action: 'deleted' });
  }
};

/**
 * Settings API
 */
export const settingsApi = {
  async get() {
    await delay(API_DELAY);
    simulateError();
    return createResponse(store.getSettings());
  },

  async update(settingsData) {
    await delay(API_DELAY);
    simulateError();

    const settings = store.updateSettings(settingsData);
    return createResponse(settings, { action: 'updated' });
  }
};

/**
 * Analytics API (Dashboard)
 */
export const analyticsApi = {
  async getDashboardStats() {
    await delay(API_DELAY);
    simulateError();

    const products = store.getProducts();
    const orders = store.getOrders();
    const users = JSON.parse(localStorage.getItem('fatur_users') || '[]');

    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const thisMonthOrders = orders.filter(o => new Date(o.createdAt) >= thisMonth);
    const lastMonthOrders = orders.filter(o =>
      new Date(o.createdAt) >= lastMonth && new Date(o.createdAt) < thisMonth
    );

    const thisMonthRevenue = thisMonthOrders.reduce((sum, o) => sum + o.total, 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + o.total, 0);

    const revenueTrend = lastMonthRevenue > 0
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : 100;

    const ordersTrend = lastMonthOrders.length > 0
      ? ((thisMonthOrders.length - lastMonthOrders.length) / lastMonthOrders.length * 100).toFixed(1)
      : 100;

    return createResponse({
      totalProducts: products.length,
      totalOrders: orders.length,
      totalUsers: users.length,
      totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
      thisMonthRevenue,
      lastMonthRevenue,
      revenueTrend: parseFloat(revenueTrend),
      ordersTrend: parseFloat(ordersTrend),
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      processingOrders: orders.filter(o => o.status === 'processing').length,
      lowStockProducts: products.filter(p => (p.stock || 0) < 10).length,
      outOfStockProducts: products.filter(p => (p.stock || 0) === 0).length
    });
  },

  async getRevenueChart(period = 'month') {
    await delay(API_DELAY);
    simulateError();

    const orders = store.getOrders();
    const now = new Date();
    let labels = [];
    let data = [];

    if (period === 'week') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        labels.push(date.toLocaleDateString('id-ID', { weekday: 'short' }));
        const dayOrders = orders.filter(o =>
          new Date(o.createdAt).toDateString() === date.toDateString()
        );
        data.push(dayOrders.reduce((sum, o) => sum + o.total, 0));
      }
    } else if (period === 'month') {
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(date.toLocaleDateString('id-ID', { month: 'short' }));
        const monthOrders = orders.filter(o =>
          new Date(o.createdAt).getMonth() === date.getMonth() &&
          new Date(o.createdAt).getFullYear() === date.getFullYear()
        );
        data.push(monthOrders.reduce((sum, o) => sum + o.total, 0));
      }
    } else if (period === 'year') {
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        labels.push(year.toString());
        const yearOrders = orders.filter(o => new Date(o.createdAt).getFullYear() === year);
        data.push(yearOrders.reduce((sum, o) => sum + o.total, 0));
      }
    }

    return createResponse({ labels, data });
  },

  async getOrdersChart(period = 'month') {
    await delay(API_DELAY);
    simulateError();

    const orders = store.getOrders();
    const now = new Date();
    let labels = [];
    let data = [];

    if (period === 'week') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        labels.push(date.toLocaleDateString('id-ID', { weekday: 'short' }));
        const dayOrders = orders.filter(o =>
          new Date(o.createdAt).toDateString() === date.toDateString()
        );
        data.push(dayOrders.length);
      }
    } else if (period === 'month') {
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(date.toLocaleDateString('id-ID', { month: 'short' }));
        const monthOrders = orders.filter(o =>
          new Date(o.createdAt).getMonth() === date.getMonth() &&
          new Date(o.createdAt).getFullYear() === date.getFullYear()
        );
        data.push(monthOrders.length);
      }
    }

    return createResponse({ labels, data });
  },

  async getTopProducts(limit = 5) {
    await delay(API_DELAY);
    simulateError();

    const orders = store.getOrders();
    const products = store.getProducts();
    const productSales = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = { quantity: 0, revenue: 0 };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.entries(productSales)
      .sort((a, b) => b[1].quantity - a[1].quantity)
      .slice(0, limit)
      .map(([productId, stats]) => {
        const product = products.find(p => p.id === productId);
        return {
          id: productId,
          name: product?.name || 'Unknown',
          image: product?.images?.[0] || '',
          ...stats
        };
      });

    return createResponse(topProducts);
  },

  async getRecentOrders(limit = 10) {
    await delay(API_DELAY);
    simulateError();

    const orders = store.getOrders()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);

    return createResponse(orders);
  }
};

/**
 * Unified API object for easy importing
 */
export const api = {
  products: productsApi,
  categories: categoriesApi,
  brands: brandsApi,
  cart: cartApi,
  orders: ordersApi,
  vouchers: vouchersApi,
  shipping: shippingApi,
  user: userApi,
  wishlist: wishlistApi,
  notifications: notificationsApi,
  settings: settingsApi,
  analytics: analyticsApi
};

export { ApiError };
export default api;