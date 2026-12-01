/**
 * Fatur Store - State Management
 * Central store with localStorage persistence
 */

const STORAGE_KEYS = {
  CART: 'fatur_cart',
  WISHLIST: 'fatur_wishlist',
  USER: 'fatur_user',
  PRODUCTS: 'fatur_products',
  CATEGORIES: 'fatur_categories',
  BRANDS: 'fatur_brands',
  VOUCHERS: 'fatur_vouchers',
  SHIPPING: 'fatur_shipping',
  ORDERS: 'fatur_orders',
  ADDRESSES: 'fatur_addresses',
  NOTIFICATIONS: 'fatur_notifications',
  SETTINGS: 'fatur_settings',
  RECENTLY_VIEWED: 'fatur_recently_viewed',
  COMPARE: 'fatur_compare',
  THEME: 'fatur_theme',
  LANGUAGE: 'fatur_language',
  CURRENCY: 'fatur_currency',
  REFERRAL: 'fatur_referral'
};

// Default Data
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    sku: 'FTR-001',
    name: 'Wireless Noise-Cancelling Headphones Pro',
    slug: 'wireless-noise-cancelling-headphones-pro',
    description: '<p>Experience premium sound quality with our flagship wireless headphones. Featuring industry-leading noise cancellation, 30-hour battery life, and premium comfort.</p><h3>Key Features</h3><ul><li>Active Noise Cancellation up to 40dB</li><li>30-hour battery with quick charge</li><li>Hi-Res Audio certified</li><li>Multipoint Bluetooth 5.3</li><li>Wear detection & auto pause</li></ul>',
    shortDescription: 'Premium wireless headphones with ANC and 30hr battery',
    price: 299.99,
    originalPrice: 399.99,
    cost: 150.00,
    images: ['assets/images/products/headphones-1.jpg', 'assets/images/products/headphones-2.jpg', 'assets/images/products/headphones-3.jpg'],
    thumbnail: 'assets/images/products/headphones-1.jpg',
    categoryId: 1,
    brandId: 1,
    variants: [
      { id: 1, name: 'Color', value: 'Midnight Black', sku: 'FTR-001-BLK', price: 0, stock: 45 },
      { id: 2, name: 'Color', value: 'Silver', sku: 'FTR-001-SLV', price: 0, stock: 32 },
      { id: 3, name: 'Color', value: 'Space Gray', sku: 'FTR-001-SGY', price: 0, stock: 28 }
    ],
    attributes: { weight: '254g', dimensions: '187 x 168 x 84mm', connectivity: 'Bluetooth 5.3', battery: '30 hours', charging: 'USB-C', warranty: '2 years' },
    tags: ['bestseller', 'premium', 'audio'],
    rating: 4.8,
    reviewCount: 2847,
    salesCount: 12543,
    isActive: true,
    isFeatured: true,
    isNew: false,
    isSale: true,
    saleEndDate: '2026-12-31',
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-11-20T14:30:00Z'
  },
  {
    id: 2,
    sku: 'FTR-002',
    name: 'Ultra-Slim Mechanical Keyboard RGB',
    slug: 'ultra-slim-mechanical-keyboard-rgb',
    description: '<p>Low-profile mechanical keyboard with per-key RGB lighting. Hot-swappable switches, aluminum frame, and wireless connectivity.</p><h3>Specifications</h3><ul><li>Low-profile mechanical switches (Red/Brown/Blue)</li><li>Per-key RGB with 16.8M colors</li><li>Bluetooth 5.1 + 2.4GHz + USB-C</li><li>75% layout with knob</li><li>8000mAh battery, 200 hours</li></ul>',
    shortDescription: 'Low-profile mechanical keyboard with RGB and wireless',
    price: 179.99,
    originalPrice: 229.99,
    cost: 85.00,
    images: ['assets/images/products/keyboard-1.jpg', 'assets/images/products/keyboard-2.jpg'],
    thumbnail: 'assets/images/products/keyboard-1.jpg',
    categoryId: 2,
    brandId: 2,
    variants: [
      { id: 4, name: 'Switch Type', value: 'Linear Red', sku: 'FTR-002-RED', price: 0, stock: 56 },
      { id: 5, name: 'Switch Type', value: 'Tactile Brown', sku: 'FTR-002-BRN', price: 0, stock: 43 },
      { id: 6, name: 'Switch Type', value: 'Clicky Blue', sku: 'FTR-002-BLU', price: 0, stock: 31 }
    ],
    attributes: { weight: '780g', dimensions: '320 x 135 x 18mm', switches: 'Hot-swappable', layout: '75%', battery: '8000mAh', warranty: '1 year' },
    tags: ['gaming', 'mechanical', 'wireless'],
    rating: 4.7,
    reviewCount: 1567,
    salesCount: 8934,
    isActive: true,
    isFeatured: true,
    isNew: true,
    isSale: true,
    saleEndDate: '2026-12-25',
    createdAt: '2026-02-20T10:00:00Z',
    updatedAt: '2026-11-15T10:00:00Z'
  },
  {
    id: 3,
    sku: 'FTR-003',
    name: '4K UltraWide Curved Monitor 34"',
    slug: '4k-ultrawide-curved-monitor-34',
    description: '<p>Immersive 34-inch curved display with 4K resolution, 144Hz refresh rate, and HDR1000. Perfect for gaming and professional work.</p><h3>Features</h3><ul><li>34" 1500R curved VA panel</li><li>3440 x 1440 WQHD resolution</li><li>144Hz refresh rate, 1ms response</li><li>HDR1000, 95% DCI-P3</li><li>USB-C 90W PD, KVM switch</li></ul>',
    shortDescription: '34" curved 4K monitor with 144Hz and HDR1000',
    price: 899.99,
    originalPrice: 1199.99,
    cost: 520.00,
    images: ['assets/images/products/monitor-1.jpg', 'assets/images/products/monitor-2.jpg', 'assets/images/products/monitor-3.jpg'],
    thumbnail: 'assets/images/products/monitor-1.jpg',
    categoryId: 3,
    brandId: 3,
    variants: [
      { id: 7, name: 'Color', value: 'Black', sku: 'FTR-003-BLK', price: 0, stock: 18 },
      { id: 8, name: 'Color', value: 'White', sku: 'FTR-003-WHT', price: 50, stock: 12 }
    ],
    attributes: { size: '34 inch', curvature: '1500R', resolution: '3440x1440', refreshRate: '144Hz', panel: 'VA', hdr: 'HDR1000', ports: 'HDMI 2.1 x2, DP 1.4 x2, USB-C 90W', warranty: '3 years' },
    tags: ['monitor', 'gaming', 'professional', 'curved'],
    rating: 4.9,
    reviewCount: 892,
    salesCount: 3456,
    isActive: true,
    isFeatured: true,
    isNew: false,
    isSale: true,
    saleEndDate: '2026-12-31',
    createdAt: '2026-03-10T10:00:00Z',
    updatedAt: '2026-11-10T16:00:00Z'
  },
  {
    id: 4,
    sku: 'FTR-004',
    name: 'Ergonomic Office Chair Mesh Pro',
    slug: 'ergonomic-office-chair-mesh-pro',
    description: '<p>Premium ergonomic chair with adjustable lumbar support, 4D armrests, and breathable mesh. Designed for all-day comfort.</p><h3>Features</h3><ul><li>Dynamic lumbar support system</li><li>4D adjustable armrests</li><li>Breathable premium mesh</li><li>Synchronous tilt mechanism</li><li>Weight capacity: 150kg</li><li>10-year warranty</li></ul>',
    shortDescription: 'Ergonomic mesh chair with dynamic lumbar support',
    price: 549.99,
    originalPrice: 699.99,
    cost: 280.00,
    images: ['assets/images/products/chair-1.jpg', 'assets/images/products/chair-2.jpg'],
    thumbnail: 'assets/images/products/chair-1.jpg',
    categoryId: 4,
    brandId: 4,
    variants: [
      { id: 9, name: 'Frame Color', value: 'Black', sku: 'FTR-004-BLK', price: 0, stock: 25 },
      { id: 10, name: 'Frame Color', value: 'White', sku: 'FTR-004-WHT', price: 30, stock: 18 },
      { id: 11, name: 'Headrest', value: 'With Headrest', sku: 'FTR-004-HR', price: 79.99, stock: 15 }
    ],
    attributes: { weight: '22kg', dimensions: '70 x 70 x 115-125cm', material: 'Mesh + Aluminum', warranty: '10 years', capacity: '150kg', certifications: 'BIFMA, Greenguard' },
    tags: ['office', 'ergonomic', 'chair', 'mesh'],
    rating: 4.6,
    reviewCount: 2134,
    salesCount: 5678,
    isActive: true,
    isFeatured: false,
    isNew: false,
    isSale: true,
    saleEndDate: '2026-12-20',
    createdAt: '2026-01-05T10:00:00Z',
    updatedAt: '2026-11-05T12:00:00Z'
  },
  {
    id: 5,
    sku: 'FTR-005',
    name: 'Smart Watch Series 8 GPS + Cellular',
    slug: 'smart-watch-series-8-gps-cellular',
    description: '<p>Advanced health monitoring with ECG, blood oxygen, temperature tracking. Always-on Retina display, crash detection, and cellular connectivity.</p><h3>Health Features</h3><ul><li>ECG app & irregular rhythm notifications</li><li>Blood oxygen & temperature sensing</li><li>Sleep stages & cycle tracking</li><li>Crash & fall detection</li><li>50m water resistance</li></ul>',
    shortDescription: 'Advanced smartwatch with ECG, SpO2, and cellular',
    price: 429.99,
    originalPrice: 499.99,
    cost: 210.00,
    images: ['assets/images/products/watch-1.jpg', 'assets/images/products/watch-2.jpg', 'assets/images/products/watch-3.jpg'],
    thumbnail: 'assets/images/products/watch-1.jpg',
    categoryId: 5,
    brandId: 5,
    variants: [
      { id: 12, name: 'Size', value: '41mm', sku: 'FTR-005-41', price: 0, stock: 67 },
      { id: 13, name: 'Size', value: '45mm', sku: 'FTR-005-45', price: 0, stock: 54 },
      { id: 14, name: 'Case', value: 'Aluminum', sku: 'FTR-005-AL', price: 0, stock: 45 },
      { id: 15, name: 'Case', value: 'Stainless Steel', sku: 'FTR-005-SS', price: 100, stock: 23 },
      { id: 16, name: 'Band', value: 'Sport Loop', sku: 'FTR-005-SL', price: 0, stock: 78 },
      { id: 17, name: 'Band', value: 'Leather Link', sku: 'FTR-005-LL', price: 49.99, stock: 34 }
    ],
    attributes: { display: 'Always-on Retina LTPO OLED', chip: 'S8 SiP', connectivity: 'GPS + Cellular', battery: '18 hours', water: '50m', os: 'watchOS 9', warranty: '1 year' },
    tags: ['wearable', 'health', 'fitness', 'cellular'],
    rating: 4.8,
    reviewCount: 5672,
    salesCount: 18934,
    isActive: true,
    isFeatured: true,
    isNew: false,
    isSale: false,
    createdAt: '2026-04-15T10:00:00Z',
    updatedAt: '2026-11-18T09:00:00Z'
  },
  {
    id: 6,
    sku: 'FTR-006',
    name: 'Portable SSD 2TB USB 3.2 Gen 2x2',
    slug: 'portable-ssd-2tb-usb-3-2-gen-2x2',
    description: '<p>Ultra-fast portable storage with up to 2000MB/s read/write. Rugged design with IP65 rating and hardware encryption.</p><h3>Performance</h3><ul><li>Up to 2000 MB/s sequential read/write</li><li>USB 3.2 Gen 2x2 (20Gbps)</li><li>AES 256-bit hardware encryption</li><li>IP65 water & dust resistant</li><li>3m drop protection</li><li>5-year warranty</li></ul>',
    shortDescription: '2TB portable SSD with 2000MB/s speed',
    price: 189.99,
    originalPrice: 249.99,
    cost: 110.00,
    images: ['assets/images/products/ssd-1.jpg', 'assets/images/products/ssd-2.jpg'],
    thumbnail: 'assets/images/products/ssd-1.jpg',
    categoryId: 6,
    brandId: 6,
    variants: [
      { id: 18, name: 'Capacity', value: '1TB', sku: 'FTR-006-1TB', price: -70, stock: 89 },
      { id: 19, name: 'Capacity', value: '2TB', sku: 'FTR-006-2TB', price: 0, stock: 67 },
      { id: 20, name: 'Capacity', value: '4TB', sku: 'FTR-006-4TB', price: 150, stock: 34 }
    ],
    attributes: { interface: 'USB 3.2 Gen 2x2', maxRead: '2000 MB/s', maxWrite: '2000 MB/s', encryption: 'AES 256-bit', durability: 'IP65, 3m drop', dimensions: '98 x 52 x 9.5mm', weight: '42g', warranty: '5 years' },
    tags: ['storage', 'ssd', 'portable', 'fast'],
    rating: 4.7,
    reviewCount: 1234,
    salesCount: 7890,
    isActive: true,
    isFeatured: false,
    isNew: true,
    isSale: true,
    saleEndDate: '2026-12-28',
    createdAt: '2026-05-20T10:00:00Z',
    updatedAt: '2026-11-22T11:00:00Z'
  },
  {
    id: 7,
    sku: 'FTR-007',
    name: 'True Wireless Earbuds Pro ANC',
    slug: 'true-wireless-earbuds-pro-anc',
    description: '<p>Premium true wireless earbuds with adaptive ANC, spatial audio, and 30-hour total battery. IPX4 water resistance.</p><h3>Features</h3><ul><li>Adaptive ANC up to 45dB</li><li>Spatial audio with head tracking</li><li>6 hours + 24 hours case</li><li>Wireless charging case</li><li>IPX4 sweat resistance</li><li>Multipoint connection</li></ul>',
    shortDescription: 'TWS earbuds with adaptive ANC and spatial audio',
    price: 199.99,
    originalPrice: 279.99,
    cost: 95.00,
    images: ['assets/images/products/earbuds-1.jpg', 'assets/images/products/earbuds-2.jpg'],
    thumbnail: 'assets/images/products/earbuds-1.jpg',
    categoryId: 1,
    brandId: 1,
    variants: [
      { id: 21, name: 'Color', value: 'Graphite', sku: 'FTR-007-GPH', price: 0, stock: 89 },
      { id: 22, name: 'Color', value: 'White', sku: 'FTR-007-WHT', price: 0, stock: 76 },
      { id: 23, name: 'Color', value: 'Sage Green', sku: 'FTR-007-SGN', price: 0, stock: 45 }
    ],
    attributes: { driver: '11mm dynamic', anc: 'Adaptive 45dB', battery: '6h buds / 30h case', charging: 'USB-C + Wireless', bluetooth: '5.3', water: 'IPX4', warranty: '1 year' },
    tags: ['audio', 'wireless', 'anc', 'earbuds'],
    rating: 4.6,
    reviewCount: 3421,
    salesCount: 15678,
    isActive: true,
    isFeatured: true,
    isNew: false,
    isSale: true,
    saleEndDate: '2026-12-31',
    createdAt: '2026-02-28T10:00:00Z',
    updatedAt: '2026-11-12T15:00:00Z'
  },
  {
    id: 8,
    sku: 'FTR-008',
    name: 'Gaming Mouse Wireless Ultra-Light',
    slug: 'gaming-mouse-wireless-ultra-light',
    description: '<p>Sub-60g wireless gaming mouse with 26K DPI sensor, optical switches, and 100-hour battery. Competitive esports grade.</p><h3>Specs</h3><ul><li>26,000 DPI optical sensor</li><li>Optical switches (70M clicks)</li><li>59g ultra-lightweight</li><li>100-hour battery life</li><li>2.4GHz + Bluetooth 5.2</li><li>PTFE feet</li></ul>',
    shortDescription: '59g wireless gaming mouse with 26K DPI',
    price: 89.99,
    originalPrice: 129.99,
    cost: 42.00,
    images: ['assets/images/products/mouse-1.jpg', 'assets/images/products/mouse-2.jpg'],
    thumbnail: 'assets/images/products/mouse-1.jpg',
    categoryId: 2,
    brandId: 7,
    variants: [
      { id: 24, name: 'Color', value: 'Matte Black', sku: 'FTR-008-BLK', price: 0, stock: 123 },
      { id: 25, name: 'Color', value: 'White', sku: 'FTR-008-WHT', price: 0, stock: 98 },
      { id: 26, name: 'Color', value: 'Pink', sku: 'FTR-008-PNK', price: 0, stock: 45 }
    ],
    attributes: { sensor: 'PAW3395 26K DPI', switches: 'Optical 70M', weight: '59g', battery: '100 hours', connectivity: '2.4GHz / BT 5.2 / USB-C', feet: 'PTFE', warranty: '2 years' },
    tags: ['gaming', 'mouse', 'wireless', 'lightweight'],
    rating: 4.8,
    reviewCount: 2876,
    salesCount: 12345,
    isActive: true,
    isFeatured: false,
    isNew: true,
    isSale: true,
    saleEndDate: '2026-12-24',
    createdAt: '2026-06-10T10:00:00Z',
    updatedAt: '2026-11-25T10:00:00Z'
  }
];

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Audio', slug: 'audio', description: 'Headphones, earbuds, speakers', image: 'assets/images/categories/audio.jpg', parentId: null, sortOrder: 1, isActive: true, productCount: 15 },
  { id: 2, name: 'Computing', slug: 'computing', description: 'Keyboards, mice, accessories', image: 'assets/images/categories/computing.jpg', parentId: null, sortOrder: 2, isActive: true, productCount: 28 },
  { id: 3, name: 'Monitors', slug: 'monitors', description: 'Gaming & professional displays', image: 'assets/images/categories/monitors.jpg', parentId: null, sortOrder: 3, isActive: true, productCount: 12 },
  { id: 4, name: 'Furniture', slug: 'furniture', description: 'Chairs, desks, ergonomic', image: 'assets/images/categories/furniture.jpg', parentId: null, sortOrder: 4, isActive: true, productCount: 8 },
  { id: 5, name: 'Wearables', slug: 'wearables', description: 'Smartwatches, fitness trackers', image: 'assets/images/categories/wearables.jpg', parentId: null, sortOrder: 5, isActive: true, productCount: 10 },
  { id: 6, name: 'Storage', slug: 'storage', description: 'SSDs, HDDs, NAS', image: 'assets/images/categories/storage.jpg', parentId: null, sortOrder: 6, isActive: true, productCount: 14 },
  { id: 7, name: 'Headphones', slug: 'headphones', description: 'Over-ear, on-ear headphones', image: null, parentId: 1, sortOrder: 1, isActive: true, productCount: 8 },
  { id: 8, name: 'Earbuds', slug: 'earbuds', description: 'True wireless earbuds', image: null, parentId: 1, sortOrder: 2, isActive: true, productCount: 7 },
  { id: 9, name: 'Keyboards', slug: 'keyboards', description: 'Mechanical, membrane keyboards', image: null, parentId: 2, sortOrder: 1, isActive: true, productCount: 15 },
  { id: 10, name: 'Mice', slug: 'mice', description: 'Gaming, productivity mice', image: null, parentId: 2, sortOrder: 2, isActive: true, productCount: 13 }
];

const DEFAULT_BRANDS = [
  { id: 1, name: 'Sony', slug: 'sony', logo: 'assets/images/brands/sony.svg', description: 'Premium audio and electronics', isActive: true, productCount: 24 },
  { id: 2, name: 'Keychron', slug: 'keychron', logo: 'assets/images/brands/keychron.svg', description: 'Mechanical keyboards for creators', isActive: true, productCount: 18 },
  { id: 3, name: 'LG', slug: 'lg', logo: 'assets/images/brands/lg.svg', description: 'Life\'s Good - displays and appliances', isActive: true, productCount: 12 },
  { id: 4, name: 'Herman Miller', slug: 'herman-miller', logo: 'assets/images/brands/herman-miller.svg', description: 'Iconic ergonomic furniture', isActive: true, productCount: 6 },
  { id: 5, name: 'Apple', slug: 'apple', logo: 'assets/images/brands/apple.svg', description: 'Designed in California', isActive: true, productCount: 15 },
  { id: 6, name: 'Samsung', slug: 'samsung', logo: 'assets/images/brands/samsung.svg', description: 'Innovation in storage & mobile', isActive: true, productCount: 22 },
  { id: 7, name: 'Logitech', slug: 'logitech', logo: 'assets/images/brands/logitech.svg', description: 'Gaming and productivity peripherals', isActive: true, productCount: 31 },
  { id: 8, name: 'Razer', slug: 'razer', logo: 'assets/images/brands/razer.svg', description: 'For gamers, by gamers', isActive: true, productCount: 19 }
];

const DEFAULT_VOUCHERS = [
  { id: 1, code: 'WELCOME10', name: 'Welcome 10% Off', description: '10% discount for new customers', type: 'percentage', value: 10, minOrder: 50, maxDiscount: 50, usageLimit: 1000, usedCount: 234, userLimit: 1, validFrom: '2026-01-01', validUntil: '2026-12-31', applicableCategories: [], applicableProducts: [], isActive: true, isFirstOrderOnly: true },
  { id: 2, code: 'SAVE20', name: 'Save $20', description: '$20 off orders over $200', type: 'fixed', value: 20, minOrder: 200, maxDiscount: 20, usageLimit: 500, usedCount: 89, userLimit: 2, validFrom: '2026-11-01', validUntil: '2026-12-31', applicableCategories: [], applicableProducts: [], isActive: true, isFirstOrderOnly: false },
  { id: 3, code: 'FREESHIP', name: 'Free Shipping', description: 'Free standard shipping', type: 'shipping', value: 0, minOrder: 100, maxDiscount: 15, usageLimit: 2000, usedCount: 1567, userLimit: 5, validFrom: '2026-01-01', validUntil: '2026-12-31', applicableCategories: [], applicableProducts: [], isActive: true, isFirstOrderOnly: false },
  { id: 4, code: 'BLACKFRIDAY', name: 'Black Friday 25%', description: '25% off sitewide', type: 'percentage', value: 25, minOrder: 0, maxDiscount: 200, usageLimit: 100, usedCount: 45, userLimit: 1, validFrom: '2026-11-25', validUntil: '2026-11-30', applicableCategories: [], applicableProducts: [], isActive: true, isFirstOrderOnly: false },
  { id: 5, code: 'STUDENT15', name: 'Student 15% Off', description: '15% discount for students', type: 'percentage', value: 15, minOrder: 0, maxDiscount: 100, usageLimit: 0, usedCount: 678, userLimit: 1, validFrom: '2026-01-01', validUntil: '2026-12-31', applicableCategories: [], applicableProducts: [], isActive: true, isFirstOrderOnly: false }
];

const DEFAULT_SHIPPING = [
  { id: 1, name: 'Standard Shipping', description: '3-5 business days', type: 'standard', price: 9.99, freeThreshold: 100, estimatedDaysMin: 3, estimatedDaysMax: 5, zones: ['US', 'CA'], isActive: true, sortOrder: 1 },
  { id: 2, name: 'Express Shipping', description: '1-2 business days', type: 'express', price: 19.99, freeThreshold: 250, estimatedDaysMin: 1, estimatedDaysMax: 2, zones: ['US', 'CA'], isActive: true, sortOrder: 2 },
  { id: 3, name: 'Next Day Delivery', description: 'Next business day', type: 'overnight', price: 29.99, freeThreshold: 500, estimatedDaysMin: 1, estimatedDaysMax: 1, zones: ['US'], isActive: true, sortOrder: 3 },
  { id: 4, name: 'International Standard', description: '7-14 business days', type: 'international', price: 24.99, freeThreshold: 300, estimatedDaysMin: 7, estimatedDaysMax: 14, zones: ['EU', 'UK', 'AU', 'JP', 'SG'], isActive: true, sortOrder: 4 },
  { id: 5, name: 'International Express', description: '3-5 business days', type: 'international-express', price: 49.99, freeThreshold: 500, estimatedDaysMin: 3, estimatedDaysMax: 5, zones: ['EU', 'UK', 'AU', 'JP', 'SG'], isActive: true, sortOrder: 5 },
  { id: 6, name: 'Store Pickup', description: 'Pick up at nearest store', type: 'pickup', price: 0, freeThreshold: 0, estimatedDaysMin: 0, estimatedDaysMax: 0, zones: ['US'], isActive: true, sortOrder: 6 }
];

const DEFAULT_ORDERS = [
  {
    id: 'ORD-20261120-001',
    userId: 1,
    status: 'delivered',
    items: [
      { productId: 1, variantId: 1, quantity: 1, price: 299.99, name: 'Wireless Noise-Cancelling Headphones Pro', sku: 'FTR-001-BLK', image: 'assets/images/products/headphones-1.jpg' },
      { productId: 4, variantId: 9, quantity: 1, price: 549.99, name: 'Ergonomic Office Chair Mesh Pro', sku: 'FTR-004-BLK', image: 'assets/images/products/chair-1.jpg' }
    ],
    subtotal: 849.98,
    shipping: 0,
    tax: 76.50,
    discount: 50.00,
    discountCode: 'SAVE20',
    total: 876.48,
    currency: 'USD',
    shippingAddress: { firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '+1-555-0123', address1: '123 Main St', address2: 'Apt 4B', city: 'New York', state: 'NY', postalCode: '10001', country: 'US' },
    billingAddress: { firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '+1-555-0123', address1: '123 Main St', address2: 'Apt 4B', city: 'New York', state: 'NY', postalCode: '10001', country: 'US' },
    shippingMethod: { id: 1, name: 'Standard Shipping', price: 0 },
    paymentMethod: { type: 'card', last4: '4242', brand: 'Visa' },
    notes: 'Please leave at door',
    trackingNumber: '1Z999AA10123456784',
    trackingUrl: 'https://track.example.com/1Z999AA10123456784',
    createdAt: '2026-11-20T14:30:00Z',
    updatedAt: '2026-11-23T09:15:00Z',
    shippedAt: '2026-11-21T10:00:00Z',
    deliveredAt: '2026-11-23T09:15:00Z'
  },
  {
    id: 'ORD-20261122-002',
    userId: 1,
    status: 'shipped',
    items: [
      { productId: 3, variantId: 7, quantity: 1, price: 899.99, name: '4K UltraWide Curved Monitor 34"', sku: 'FTR-003-BLK', image: 'assets/images/products/monitor-1.jpg' }
    ],
    subtotal: 899.99,
    shipping: 19.99,
    tax: 82.80,
    discount: 0,
    discountCode: null,
    total: 1002.78,
    currency: 'USD',
    shippingAddress: { firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '+1-555-0123', address1: '123 Main St', address2: 'Apt 4B', city: 'New York', state: 'NY', postalCode: '10001', country: 'US' },
    billingAddress: { firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '+1-555-0123', address1: '123 Main St', address2: 'Apt 4B', city: 'New York', state: 'NY', postalCode: '10001', country: 'US' },
    shippingMethod: { id: 2, name: 'Express Shipping', price: 19.99 },
    paymentMethod: { type: 'paypal', email: 'john@example.com' },
    notes: '',
    trackingNumber: '1Z999AA10123456785',
    trackingUrl: 'https://track.example.com/1Z999AA10123456785',
    createdAt: '2026-11-22T16:45:00Z',
    updatedAt: '2026-11-23T08:00:00Z',
    shippedAt: '2026-11-23T08:00:00Z',
    deliveredAt: null
  }
];

const DEFAULT_ADDRESSES = [
  { id: 1, userId: 1, type: 'shipping', isDefault: true, firstName: 'John', lastName: 'Doe', company: '', address1: '123 Main St', address2: 'Apt 4B', city: 'New York', state: 'NY', postalCode: '10001', country: 'US', phone: '+1-555-0123' },
  { id: 2, userId: 1, type: 'billing', isDefault: true, firstName: 'John', lastName: 'Doe', company: '', address1: '123 Main St', address2: 'Apt 4B', city: 'New York', state: 'NY', postalCode: '10001', country: 'US', phone: '+1-555-0123' },
  { id: 3, userId: 1, type: 'shipping', isDefault: false, firstName: 'John', lastName: 'Doe', company: 'Acme Corp', address1: '456 Business Ave', address2: 'Suite 100', city: 'San Francisco', state: 'CA', postalCode: '94102', country: 'US', phone: '+1-555-0456' }
];

const DEFAULT_NOTIFICATIONS = [
  { id: 1, userId: 1, type: 'order', title: 'Order Delivered', message: 'Your order ORD-20261120-001 has been delivered.', read: true, actionUrl: '/orders/ORD-20261120-001', createdAt: '2026-11-23T09:15:00Z' },
  { id: 2, userId: 1, type: 'shipping', title: 'Order Shipped', message: 'Your order ORD-20261122-002 is on the way!', read: false, actionUrl: '/orders/ORD-20261122-002', createdAt: '2026-11-23T08:00:00Z' },
  { id: 3, userId: 1, type: 'promo', title: 'Black Friday Sale!', message: 'Up to 50% off sitewide. Use code BLACKFRIDAY.', read: false, actionUrl: '/category/all', createdAt: '2026-11-20T00:00:00Z' },
  { id: 4, userId: 1, type: 'system', title: 'Welcome to Fatur Store!', message: 'Thanks for joining. Use code WELCOME10 for 10% off your first order.', read: true, actionUrl: '/', createdAt: '2026-11-01T10:00:00Z' }
];

const DEFAULT_SETTINGS = {
  theme: 'system',
  language: 'en',
  currency: 'USD',
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  marketingEmails: true,
  orderUpdates: true,
  priceDropAlerts: true,
  backInStockAlerts: true
};

const DEFAULT_REFERRAL = {
  code: 'JOHN2026',
  totalReferrals: 12,
  successfulReferrals: 8,
  totalEarned: 240.00,
  pendingEarnings: 60.00,
  tier: 'gold',
  tierProgress: 0.8,
  nextTier: 'platinum',
  nextTierThreshold: 15
};

// Store Class
class Store {
  constructor() {
    this.state = {
      cart: [],
      wishlist: [],
      user: null,
      products: [],
      categories: [],
      brands: [],
      vouchers: [],
      shipping: [],
      orders: [],
      addresses: [],
      notifications: [],
      settings: {},
      recentlyViewed: [],
      compare: [],
      referral: {}
    };
    this.listeners = new Map();
    this.initialized = false;
  }

  // Initialize store with data from localStorage or defaults
  init() {
    if (this.initialized) return Promise.resolve();

    this.state.cart = this.getFromStorage(STORAGE_KEYS.CART, []);
    this.state.wishlist = this.getFromStorage(STORAGE_KEYS.WISHLIST, []);
    this.state.user = this.getFromStorage(STORAGE_KEYS.USER, null);
    this.state.products = this.getFromStorage(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    this.state.categories = this.getFromStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    this.state.brands = this.getFromStorage(STORAGE_KEYS.BRANDS, DEFAULT_BRANDS);
    this.state.vouchers = this.getFromStorage(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
    this.state.shipping = this.getFromStorage(STORAGE_KEYS.SHIPPING, DEFAULT_SHIPPING);
    this.state.orders = this.getFromStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
    this.state.addresses = this.getFromStorage(STORAGE_KEYS.ADDRESSES, DEFAULT_ADDRESSES);
    this.state.notifications = this.getFromStorage(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    this.state.settings = this.getFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    this.state.recentlyViewed = this.getFromStorage(STORAGE_KEYS.RECENTLY_VIEWED, []);
    this.state.compare = this.getFromStorage(STORAGE_KEYS.COMPARE, []);
    this.state.referral = this.getFromStorage(STORAGE_KEYS.REFERRAL, DEFAULT_REFERRAL);

    // Apply theme
    this.applyTheme(this.state.settings.theme || 'system');

    this.initialized = true;
    this.emit('init', this.state);
    return Promise.resolve();
  }

  // Get data from localStorage with fallback
  getFromStorage(key, defaultValue) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  // Save data to localStorage
  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  // Subscribe to state changes
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key).add(callback);
    return () => this.unsubscribe(key, callback);
  }

  unsubscribe(key, callback) {
    if (this.listeners.has(key)) {
      this.listeners.get(key).delete(callback);
    }
  }

  emit(key, data) {
    if (this.listeners.has(key)) {
      this.listeners.get(key).forEach(cb => cb(data));
    }
    // Also emit global change event
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => cb(key, data));
    }
  }

  // Get state slice
  get(key) {
    return this.state[key];
  }

  // Set state slice
  set(key, value) {
    this.state[key] = value;
    this.saveToStorage(STORAGE_KEYS[key.toUpperCase()], value);
    this.emit(key, value);
  }

  // ==================== CART METHODS ====================

  getCart() {
    return this.state.cart;
  }

  addToCart(product, variant = null, quantity = 1) {
    const cart = [...this.state.cart];
    const variantId = variant?.id || product.variants?.[0]?.id || null;
    const variantKey = variantId ? `${product.id}-${variantId}` : product.id.toString();

    const existingIndex = cart.findIndex(item => item.variantKey === variantKey);

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += quantity;
    } else {
      const price = variant?.price !== undefined ? variant.price : product.price;
      const originalPrice = variant?.originalPrice !== undefined ? variant.originalPrice : product.originalPrice;
      const stock = variant?.stock !== undefined ? variant.stock : product.stock || 999;

      cart.push({
        variantKey,
        productId: product.id,
        variantId,
        quantity,
        price,
        originalPrice,
        name: product.name,
        sku: variant?.sku || product.sku,
        image: product.thumbnail || product.images?.[0],
        stock,
        maxQuantity: stock,
        addedAt: new Date().toISOString()
      });
    }

    this.set('cart', cart);
    this.showToast(`${product.name} added to cart`, 'success');
    return cart;
  }

  updateCartQuantity(variantKey, quantity) {
    const cart = this.state.cart.map(item => {
      if (item.variantKey === variantKey) {
        return { ...item, quantity: Math.max(1, Math.min(quantity, item.maxQuantity || 999)) };
      }
      return item;
    });
    this.set('cart', cart);
    return cart;
  }

  removeFromCart(variantKey) {
    const cart = this.state.cart.filter(item => item.variantKey !== variantKey);
    this.set('cart', cart);
    return cart;
  }

  clearCart() {
    this.set('cart', []);
  }

  getCartCount() {
    return this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  getCartSubtotal() {
    return this.state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  getCartItemCount() {
    return this.state.cart.length;
  }

  // ==================== WISHLIST METHODS ====================

  getWishlist() {
    return this.state.wishlist;
  }

  toggleWishlist(product) {
    const wishlist = [...this.state.wishlist];
    const exists = wishlist.find(item => item.productId === product.id);

    if (exists) {
      const filtered = wishlist.filter(item => item.productId !== product.id);
      this.set('wishlist', filtered);
      this.showToast(`${product.name} removed from wishlist`, 'info');
      return { added: false, wishlist: filtered };
    } else {
      wishlist.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.thumbnail || product.images?.[0],
        addedAt: new Date().toISOString()
      });
      this.set('wishlist', wishlist);
      this.showToast(`${product.name} added to wishlist`, 'success');
      return { added: true, wishlist };
    }
  }

  isInWishlist(productId) {
    return this.state.wishlist.some(item => item.productId === productId);
  }

  clearWishlist() {
    this.set('wishlist', []);
  }

  // ==================== USER METHODS ====================

  getUser() {
    return this.state.user;
  }

  login(userData) {
    const user = { ...userData, loggedInAt: new Date().toISOString() };
    this.set('user', user);
    this.showToast('Welcome back!', 'success');
    return user;
  }

  logout() {
    this.set('user', null);
    this.showToast('You have been logged out', 'info');
  }

  updateUser(updates) {
    if (!this.state.user) return null;
    const user = { ...this.state.user, ...updates };
    this.set('user', user);
    return user;
  }

  isLoggedIn() {
    return !!this.state.user;
  }

  // ==================== PRODUCT METHODS ====================

  getProducts() {
    return this.state.products;
  }

  getProductById(id) {
    return this.state.products.find(p => p.id === parseInt(id));
  }

  getProductBySlug(slug) {
    return this.state.products.find(p => p.slug === slug);
  }

  getProductsByCategory(categoryId) {
    return this.state.products.filter(p => p.categoryId === parseInt(categoryId) && p.isActive);
  }

  getProductsByBrand(brandId) {
    return this.state.products.filter(p => p.brandId === parseInt(brandId) && p.isActive);
  }

  getFeaturedProducts(limit = 8) {
    return this.state.products.filter(p => p.isFeatured && p.isActive).slice(0, limit);
  }

  getNewProducts(limit = 8) {
    return this.state.products.filter(p => p.isNew && p.isActive).slice(0, limit);
  }

  getSaleProducts(limit = 8) {
    return this.state.products.filter(p => p.isSale && p.isActive && new Date(p.saleEndDate) > new Date()).slice(0, limit);
  }

  getBestsellerProducts(limit = 8) {
    return [...this.state.products]
      .filter(p => p.isActive)
      .sort((a, b) => b.salesCount - a.salesCount)
      .slice(0, limit);
  }

  getRelatedProducts(productId, limit = 4) {
    const product = this.getProductById(productId);
    if (!product) return [];
    return this.state.products
      .filter(p => p.id !== productId && p.categoryId === product.categoryId && p.isActive)
      .slice(0, limit);
  }

  searchProducts(query) {
    const q = query.toLowerCase();
    return this.state.products.filter(p =>
      p.isActive && (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q)
      )
    );
  }

  addProduct(product) {
    const newProduct = {
      ...product,
      id: Date.now(),
      sku: product.sku || `FTR-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rating: 0,
      reviewCount: 0,
      salesCount: 0
    };
    const products = [...this.state.products, newProduct];
    this.set('products', products);
    return newProduct;
  }

  updateProduct(id, updates) {
    const products = this.state.products.map(p =>
      p.id === parseInt(id) ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    );
    this.set('products', products);
    return products.find(p => p.id === parseInt(id));
  }

  deleteProduct(id) {
    const products = this.state.products.filter(p => p.id !== parseInt(id));
    this.set('products', products);
  }

  // ==================== CATEGORY METHODS ====================

  getCategories() {
    return this.state.categories;
  }

  getCategoryById(id) {
    return this.state.categories.find(c => c.id === parseInt(id));
  }

  getCategoryBySlug(slug) {
    return this.state.categories.find(c => c.slug === slug);
  }

  getRootCategories() {
    return this.state.categories.filter(c => c.parentId === null && c.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getChildCategories(parentId) {
    return this.state.categories.filter(c => c.parentId === parseInt(parentId) && c.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  addCategory(category) {
    const newCategory = { ...category, id: Date.now(), productCount: 0 };
    const categories = [...this.state.categories, newCategory];
    this.set('categories', categories);
    return newCategory;
  }

  updateCategory(id, updates) {
    const categories = this.state.categories.map(c =>
      c.id === parseInt(id) ? { ...c, ...updates } : c
    );
    this.set('categories', categories);
    return categories.find(c => c.id === parseInt(id));
  }

  deleteCategory(id) {
    const categories = this.state.categories.filter(c => c.id !== parseInt(id));
    this.set('categories', categories);
  }

  // ==================== BRAND METHODS ====================

  getBrands() {
    return this.state.brands;
  }

  getBrandById(id) {
    return this.state.brands.find(b => b.id === parseInt(id));
  }

  getBrandBySlug(slug) {
    return this.state.brands.find(b => b.slug === slug);
  }

  addBrand(brand) {
    const newBrand = { ...brand, id: Date.now(), productCount: 0 };
    const brands = [...this.state.brands, newBrand];
    this.set('brands', brands);
    return newBrand;
  }

  updateBrand(id, updates) {
    const brands = this.state.brands.map(b =>
      b.id === parseInt(id) ? { ...b, ...updates } : b
    );
    this.set('brands', brands);
    return brands.find(b => b.id === parseInt(id));
  }

  deleteBrand(id) {
    const brands = this.state.brands.filter(b => b.id !== parseInt(id));
    this.set('brands', brands);
  }

  // ==================== VOUCHER METHODS ====================

  getVouchers() {
    return this.state.vouchers;
  }

  getVoucherByCode(code) {
    return this.state.vouchers.find(v => v.code === code.toUpperCase() && v.isActive);
  }

  validateVoucher(code, cartSubtotal, userId = null) {
    const voucher = this.getVoucherByCode(code);
    if (!voucher) return { valid: false, message: 'Invalid voucher code' };

    const now = new Date();
    if (new Date(voucher.validFrom) > now) return { valid: false, message: 'Voucher not yet valid' };
    if (new Date(voucher.validUntil) < now) return { valid: false, message: 'Voucher has expired' };
    if (voucher.usageLimit > 0 && voucher.usedCount >= voucher.usageLimit) return { valid: false, message: 'Voucher usage limit reached' };
    if (cartSubtotal < voucher.minOrder) return { valid: false, message: `Minimum order $${voucher.minOrder} required` };

    // Check user limit
    if (userId && voucher.userLimit > 0) {
      const userOrders = this.state.orders.filter(o => o.userId === userId && o.discountCode === voucher.code);
      if (userOrders.length >= voucher.userLimit) {
        return { valid: false, message: 'You have already used this voucher' };
      }
    }

    if (voucher.isFirstOrderOnly && userId) {
      const hasOrders = this.state.orders.some(o => o.userId === userId);
      if (hasOrders) return { valid: false, message: 'Voucher valid for first order only' };
    }

    return { valid: true, voucher };
  }

  applyVoucher(code, cartSubtotal, userId = null) {
    const validation = this.validateVoucher(code, cartSubtotal, userId);
    if (!validation.valid) return { success: false, message: validation.message };

    const voucher = validation.voucher;
    let discount = 0;

    switch (voucher.type) {
      case 'percentage':
        discount = cartSubtotal * (voucher.value / 100);
        if (voucher.maxDiscount) discount = Math.min(discount, voucher.maxDiscount);
        break;
      case 'fixed':
        discount = Math.min(voucher.value, cartSubtotal);
        break;
      case 'shipping':
        discount = 0; // Handled separately
        break;
    }

    return { success: true, discount: Math.round(discount * 100) / 100, voucher };
  }

  addVoucher(voucher) {
    const newVoucher = { ...voucher, id: Date.now(), usedCount: 0, code: voucher.code.toUpperCase() };
    const vouchers = [...this.state.vouchers, newVoucher];
    this.set('vouchers', vouchers);
    return newVoucher;
  }

  updateVoucher(id, updates) {
    const vouchers = this.state.vouchers.map(v =>
      v.id === parseInt(id) ? { ...v, ...updates } : v
    );
    this.set('vouchers', vouchers);
    return vouchers.find(v => v.id === parseInt(id));
  }

  deleteVoucher(id) {
    const vouchers = this.state.vouchers.filter(v => v.id !== parseInt(id));
    this.set('vouchers', vouchers);
  }

  // ==================== SHIPPING METHODS ====================

  getShippingOptions() {
    return this.state.shipping.filter(s => s.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getShippingById(id) {
    return this.state.shipping.find(s => s.id === parseInt(id));
  }

  calculateShipping(subtotal, country = 'US', methodId = null) {
    const options = this.getShippingOptions().filter(s => s.zones.includes(country));
    if (!methodId) return options[0] || null;

    const method = options.find(s => s.id === parseInt(methodId));
    if (!method) return null;

    if (subtotal >= method.freeThreshold) return { ...method, price: 0 };
    return method;
  }

  addShipping(shipping) {
    const newShipping = { ...shipping, id: Date.now() };
    const shippingOptions = [...this.state.shipping, newShipping];
    this.set('shipping', shippingOptions);
    return newShipping;
  }

  updateShipping(id, updates) {
    const shipping = this.state.shipping.map(s =>
      s.id === parseInt(id) ? { ...s, ...updates } : s
    );
    this.set('shipping', shipping);
    return shipping.find(s => s.id === parseInt(id));
  }

  deleteShipping(id) {
    const shipping = this.state.shipping.filter(s => s.id !== parseInt(id));
    this.set('shipping', shipping);
  }

  // ==================== ORDER METHODS ====================

  getOrders(userId = null) {
    if (userId) return this.state.orders.filter(o => o.userId === userId);
    return this.state.orders;
  }

  getOrderById(id) {
    return this.state.orders.find(o => o.id === id);
  }

  createOrder(orderData) {
    const order = {
      id: `ORD-${Date.now()}`,
      ...orderData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const orders = [order, ...this.state.orders];
    this.set('orders', orders);

    // Update voucher usage
    if (order.discountCode) {
      const voucher = this.state.vouchers.find(v => v.code === order.discountCode);
      if (voucher) {
        this.updateVoucher(voucher.id, { usedCount: voucher.usedCount + 1 });
      }
    }

    // Update product sales count
    order.items.forEach(item => {
      const product = this.state.products.find(p => p.id === item.productId);
      if (product) {
        this.updateProduct(product.id, { salesCount: product.salesCount + item.quantity });
      }
    });

    // Clear cart
    this.clearCart();

    // Add notification
    this.addNotification({
      userId: order.userId,
      type: 'order',
      title: 'Order Confirmed',
      message: `Your order ${order.id} has been confirmed.`,
      actionUrl: `/orders/${order.id}`
    });

    return order;
  }

  updateOrderStatus(id, status, trackingNumber = null) {
    const updates = { status, updatedAt: new Date().toISOString() };
    if (status === 'shipped') updates.shippedAt = new Date().toISOString();
    if (status === 'delivered') updates.deliveredAt = new Date().toISOString();
    if (trackingNumber) updates.trackingNumber = trackingNumber;

    const order = this.state.orders.find(o => o.id === id);
    if (order) {
      const updatedOrder = { ...order, ...updates };
      const orders = this.state.orders.map(o => o.id === id ? updatedOrder : o);
      this.set('orders', orders);

      // Add notification
      let title, message;
      if (status === 'shipped') {
        title = 'Order Shipped';
        message = `Your order ${id} has been shipped.`;
      } else if (status === 'delivered') {
        title = 'Order Delivered';
        message = `Your order ${id} has been delivered.`;
      } else {
        title = 'Order Update';
        message = `Your order ${id} status: ${status}.`;
      }

      this.addNotification({
        userId: order.userId,
        type: 'shipping',
        title,
        message,
        actionUrl: `/orders/${id}`
      });

      return updatedOrder;
    }
    return null;
  }

  // ==================== ADDRESS METHODS ====================

  getAddresses(userId = null) {
    if (userId) return this.state.addresses.filter(a => a.userId === userId);
    return this.state.addresses;
  }

  getDefaultAddress(userId, type = 'shipping') {
    return this.state.addresses.find(a => a.userId === userId && a.type === type && a.isDefault);
  }

  addAddress(address) {
    const newAddress = { ...address, id: Date.now() };
    // If this is default, unset other defaults
    if (newAddress.isDefault) {
      this.state.addresses.forEach(a => {
        if (a.userId === newAddress.userId && a.type === newAddress.type) {
          a.isDefault = false;
        }
      });
    }
    const addresses = [...this.state.addresses, newAddress];
    this.set('addresses', addresses);
    return newAddress;
  }

  updateAddress(id, updates) {
    const addresses = this.state.addresses.map(a => {
      if (a.id === parseInt(id)) {
        const updated = { ...a, ...updates };
        // If setting as default, unset others
        if (updated.isDefault) {
          this.state.addresses.forEach(other => {
            if (other.id !== updated.id && other.userId === updated.userId && other.type === updated.type) {
              other.isDefault = false;
            }
          });
        }
        return updated;
      }
      return a;
    });
    this.set('addresses', addresses);
    return addresses.find(a => a.id === parseInt(id));
  }

  deleteAddress(id) {
    const addresses = this.state.addresses.filter(a => a.id !== parseInt(id));
    this.set('addresses', addresses);
  }

  // ==================== NOTIFICATION METHODS ====================

  getNotifications(userId = null) {
    if (userId) return this.state.notifications.filter(n => n.userId === userId);
    return this.state.notifications;
  }

  getUnreadCount(userId) {
    return this.state.notifications.filter(n => n.userId === userId && !n.read).length;
  }

  addNotification(notification) {
    const newNotification = { ...notification, id: Date.now(), read: false, createdAt: new Date().toISOString() };
    const notifications = [newNotification, ...this.state.notifications];
    this.set('notifications', notifications);
    return newNotification;
  }

  markNotificationRead(id) {
    const notifications = this.state.notifications.map(n =>
      n.id === parseInt(id) ? { ...n, read: true } : n
    );
    this.set('notifications', notifications);
  }

  markAllNotificationsRead(userId) {
    const notifications = this.state.notifications.map(n =>
      n.userId === userId ? { ...n, read: true } : n
    );
    this.set('notifications', notifications);
  }

  deleteNotification(id) {
    const notifications = this.state.notifications.filter(n => n.id !== parseInt(id));
    this.set('notifications', notifications);
  }

  // ==================== SETTINGS METHODS ====================

  getSettings() {
    return this.state.settings;
  }

  updateSettings(updates) {
    const settings = { ...this.state.settings, ...updates };
    this.set('settings', settings);

    // Apply theme immediately if changed
    if (updates.theme) {
      this.applyTheme(updates.theme);
    }

    return settings;
  }

  applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'system') {
      root.removeAttribute('data-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.setAttribute('data-theme', theme);
      root.classList.toggle('dark', theme === 'dark');
    }
  }

  // ==================== RECENTLY VIEWED ====================

  getRecentlyViewed(limit = 10) {
    return this.state.recentlyViewed.slice(0, limit);
  }

  addToRecentlyViewed(product) {
    const viewed = this.state.recentlyViewed.filter(p => p.id !== product.id);
    viewed.unshift({ id: product.id, name: product.name, image: product.thumbnail, price: product.price, viewedAt: new Date().toISOString() });
    this.set('recentlyViewed', viewed.slice(0, 20));
  }

  // ==================== COMPARE ====================

  getCompare() {
    return this.state.compare;
  }

  addToCompare(product) {
    if (this.state.compare.length >= 4) return { success: false, message: 'Maximum 4 products for comparison' };
    if (this.state.compare.some(p => p.id === product.id)) return { success: false, message: 'Already in comparison' };
    const compare = [...this.state.compare, { id: product.id, name: product.name, image: product.thumbnail, price: product.price }];
    this.set('compare', compare);
    return { success: true, compare };
  }

  removeFromCompare(productId) {
    const compare = this.state.compare.filter(p => p.id !== productId);
    this.set('compare', compare);
    return compare;
  }

  clearCompare() {
    this.set('compare', []);
  }

  // ==================== REFERRAL ====================

  getReferral() {
    return this.state.referral;
  }

  // ==================== UTILITY ====================

  showToast(message, type = 'info', title = null) {
    this.emit('toast', { message, type, title });
  }

  formatPrice(price, currency = 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);
  }

  generateOrderId() {
    return `ORD-${Date.now()}`;
  }

  generateSku(prefix = 'FTR') {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
  }
}

// Create singleton instance
const store = new Store();

// Export for modules
export default store;
export { STORAGE_KEYS, DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, DEFAULT_BRANDS, DEFAULT_VOUCHERS, DEFAULT_SHIPPING, DEFAULT_ORDERS, DEFAULT_ADDRESSES, DEFAULT_NOTIFICATIONS, DEFAULT_SETTINGS, DEFAULT_REFERRAL };