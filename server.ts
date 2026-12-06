import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import type {
  ActiveStatus,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  PakistanProvince,
  Product,
} from './src/types.ts';
import { calculatePakistanShipping, PAKISTAN_PROVINCES } from './server/shipping.ts';
import {
  adminSessions,
  createAdminSession,
  getEnvAdminPasscode,
  getStore,
  hashPassword,
  isValidAdminToken,
  pendingCheckoutSessions,
  saveStore,
  timingSafeStringMatch,
  verifyPasswordHash,
} from './server/store.ts';

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Dispatched',
  'Delivered',
  'Cancelled',
  'Refunded',
];

function sanitizeText(val: unknown, maxLen = 240): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/src/assets/') || url.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validatePakistanPhone(mobile: string): boolean {
  const digits = mobile.replace(/[\s\-()+]/g, '');
  return /^(03\d{9}|923\d{9})$/.test(digits);
}

function extractBearerToken(req: express.Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const token = extractBearerToken(req);
  if (!isValidAdminToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function buildOrderReference(): string {
  const suffix = crypto.randomInt(1000, 9999);
  return `NF-2026-${suffix}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', currency: 'PKR' });
  });

  // Public catalog: active products + categories
  app.get('/api/catalog', (req, res) => {
    const store = getStore();
    const includeArchived = req.query.includeArchived === 'true' && isValidAdminToken(extractBearerToken(req));
    const products = includeArchived
      ? store.products
      : store.products.filter((p) => p.active_status === 'active');

    res.json({
      categories: store.categories,
      products,
    });
  });

  app.get('/api/products/:id', (req, res) => {
    const store = getStore();
    const product = store.products.find((p) => p.product_id === req.params.id);
    if (!product || product.active_status === 'archived') {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  });

  // Pakistan shipping calculator
  app.post('/api/shipping/quote', (req, res) => {
    const store = getStore();
    const province = sanitizeText(req.body?.province, 60) as PakistanProvince;
    const city = sanitizeText(req.body?.city, 80);
    const itemsRaw = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!PAKISTAN_PROVINCES.includes(province)) {
      res.status(400).json({ error: 'Please select a valid Pakistan province or territory.' });
      return;
    }
    if (!city) {
      res.status(400).json({ error: 'Please select or enter a delivery city.' });
      return;
    }
    if (itemsRaw.length === 0) {
      res.status(400).json({ error: 'Cart is empty.' });
      return;
    }

    const lines: { product: Product; quantity: number }[] = [];
    for (const item of itemsRaw) {
      const pid = sanitizeText(item?.product_id, 60);
      const qty = Math.max(1, Math.min(50, Math.floor(Number(item?.quantity) || 0)));
      const product = store.products.find(
        (p) => p.product_id === pid && p.active_status === 'active'
      );
      if (!product) {
        res.status(400).json({ error: `Product ${pid} is unavailable.` });
        return;
      }
      lines.push({ product, quantity: qty });
    }

    const quote = calculatePakistanShipping(province, city, lines);
    res.json({ quote });
  });

  // Shared helper to validate and prepare an order from checkout payload
  function prepareValidatedOrder(body: Record<string, unknown>) {
    const store = getStore();
    const fullName = sanitizeText(body.full_name, 100);
    const mobile = sanitizeText(body.mobile, 30);
    const email = sanitizeText(body.email, 120);
    const province = sanitizeText(body.province, 60) as PakistanProvince;
    const city = sanitizeText(body.city, 80);
    const area = sanitizeText(body.area, 100);
    const streetAddress = sanitizeText(body.street_address, 220);
    const postalCode = sanitizeText(body.postal_code, 16);
    const deliveryNotes = sanitizeText(body.delivery_notes, 300);
    const itemsRaw = Array.isArray(body.items) ? body.items : [];

    if (fullName.length < 2) return { error: 'Full name is required.' };
    if (!validatePakistanPhone(mobile)) {
      return { error: 'Enter a valid Pakistan mobile number (e.g. 0300-1234567).' };
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: 'Enter a valid email address or leave email blank.' };
    }
    if (!PAKISTAN_PROVINCES.includes(province)) {
      return { error: 'Select a valid Pakistan province or territory.' };
    }
    if (city.length < 2) return { error: 'City is required.' };
    if (area.length < 2) return { error: 'Area or sector is required.' };
    if (streetAddress.length < 5) return { error: 'Complete street address is required.' };
    if (itemsRaw.length === 0) return { error: 'Your cart is empty.' };

    const lines: { product: Product; quantity: number }[] = [];
    for (const raw of itemsRaw) {
      const pid = sanitizeText((raw as { product_id?: string })?.product_id, 60);
      const qty = Math.floor(Number((raw as { quantity?: number })?.quantity) || 0);
      if (qty < 1 || qty > 50) {
        return { error: 'Invalid item quantity.' };
      }
      const product = store.products.find(
        (p) => p.product_id === pid && p.active_status === 'active'
      );
      if (!product) {
        return { error: 'One or more products in your cart are no longer available.' };
      }
      if (product.stock_quantity < qty) {
        return {
          error: `Insufficient stock for ${product.name} (${product.stock_quantity} remaining).`,
        };
      }
      lines.push({ product, quantity: qty });
    }

    const quote = calculatePakistanShipping(province, city, lines);
    if (!quote.serviceable) {
      return { error: quote.serviceability_reason || 'Address is currently unserviceable.' };
    }

    const subtotal = lines.reduce((sum, l) => sum + l.product.price_pkr * l.quantity, 0);
    const total = subtotal + quote.delivery_fee;

    const orderId = `ord_${crypto.randomUUID().slice(0, 8)}`;
    const customerId = `cust_${crypto.randomUUID().slice(0, 8)}`;
    const addressId = `addr_${crypto.randomUUID().slice(0, 8)}`;
    const orderRef = buildOrderReference();

    const orderItems: OrderItem[] = lines.map((l, idx) => ({
      order_item_id: `${orderId}_i${idx + 1}`,
      order_id: orderId,
      product_id: l.product.product_id,
      product_name: l.product.name,
      SKU: l.product.SKU,
      image: l.product.images[0] || '',
      quantity: l.quantity,
      unit_price_pkr: l.product.price_pkr,
      line_total: l.product.price_pkr * l.quantity,
    }));

    return {
      lines,
      quote,
      orderBase: {
        order_id: orderId,
        order_reference: orderRef,
        customer: {
          customer_id: customerId,
          full_name: fullName,
          mobile,
          email,
        },
        address: {
          address_id: addressId,
          customer_id: customerId,
          province,
          city,
          area,
          street_address: streetAddress,
          postal_code: postalCode,
          delivery_notes: deliveryNotes,
        },
        items: orderItems,
        subtotal,
        delivery_fee: quote.delivery_fee,
        total,
        delivery_estimate: quote.estimated_window,
        freight_note: quote.freight_note,
      },
    };
  }

  // Cash on Delivery order placement
  app.post('/api/orders/cod', (req, res) => {
    const prepared = prepareValidatedOrder(req.body || {});
    if ('error' in prepared) {
      res.status(400).json({ error: prepared.error });
      return;
    }

    if (!prepared.quote.cod_available) {
      res.status(400).json({
        error:
          prepared.quote.cod_restriction_reason ||
          'Cash on Delivery is not available for this order.',
      });
      return;
    }

    const store = getStore();
    // Decrement stock atomically
    for (const line of prepared.lines) {
      line.product.stock_quantity = Math.max(0, line.product.stock_quantity - line.quantity);
    }

    const order: Order = {
      ...prepared.orderBase,
      payment_method: 'COD',
      payment: {
        payment_id: `pay_${crypto.randomUUID().slice(0, 8)}`,
        order_id: prepared.orderBase.order_id,
        provider: 'Cash on Delivery (COD)',
        transaction_reference: `COD-${prepared.orderBase.order_reference}`,
        amount: prepared.orderBase.total,
        payment_status: 'pending',
      },
      order_status: 'Confirmed',
      created_at: new Date().toISOString(),
    };

    store.orders.unshift(order);
    saveStore();
    res.status(201).json({ order });
  });

  // Hosted Card Payment: Step 1 - create checkout session (never accepts card PAN/CVV!)
  app.post('/api/checkout/session', (req, res) => {
    const prepared = prepareValidatedOrder(req.body || {});
    if ('error' in prepared) {
      res.status(400).json({ error: prepared.error });
      return;
    }

    const store = getStore();
    const order: Order = {
      ...prepared.orderBase,
      payment_method: 'CARD',
      payment: {
        payment_id: `pay_${crypto.randomUUID().slice(0, 8)}`,
        order_id: prepared.orderBase.order_id,
        provider: 'SafePay Hosted Checkout (PCI DSS)',
        transaction_reference: '',
        amount: prepared.orderBase.total,
        payment_status: 'pending',
      },
      order_status: 'Pending',
      created_at: new Date().toISOString(),
    };

    store.orders.unshift(order);
    saveStore();

    const sessionId = `sess_${crypto.randomUUID().slice(0, 12)}`;
    pendingCheckoutSessions.set(sessionId, {
      session_id: sessionId,
      order_id: order.order_id,
      created_at: new Date().toISOString(),
      expires_at: Date.now() + 1000 * 60 * 30,
    });

    res.status(201).json({
      session_id: sessionId,
      order_reference: order.order_reference,
      amount_pkr: order.total,
    });
  });

  // Hosted Card Payment: Step 2 - tokenized gateway callback (only stores token ref, masked brand/last4, status)
  app.post('/api/payments/callback', (req, res) => {
    const sessionId = sanitizeText(req.body?.session_id, 80);
    const outcome = sanitizeText(req.body?.outcome, 20) as 'paid' | 'failed' | 'cancelled';
    const cardBrand = sanitizeText(req.body?.card_brand, 24) || 'Visa';
    const cardLast4Raw = sanitizeText(req.body?.card_last4, 4);
    const cardLast4 = /^\d{4}$/.test(cardLast4Raw) ? cardLast4Raw : '4242';

    const session = pendingCheckoutSessions.get(sessionId);
    if (!session || Date.now() > session.expires_at) {
      res.status(404).json({ error: 'Payment session expired or not found.' });
      return;
    }

    const store = getStore();
    const order = store.orders.find((o) => o.order_id === session.order_id);
    if (!order) {
      res.status(404).json({ error: 'Order associated with payment session not found.' });
      return;
    }

    if (order.payment.payment_status === 'paid') {
      res.json({ order });
      return;
    }

    const txRef = `TXN-PK-${crypto.randomInt(100000, 999999)}`;

    if (outcome === 'paid') {
      // Re-verify stock before finalizing paid order
      for (const item of order.items) {
        const prod = store.products.find((p) => p.product_id === item.product_id);
        if (!prod || prod.stock_quantity < item.quantity) {
          order.payment.payment_status = 'failed';
          order.payment.transaction_reference = txRef;
          order.order_status = 'Cancelled';
          saveStore();
          res.status(409).json({
            error: `Stock became unavailable for ${item.product_name}. Payment was not captured.`,
            order,
          });
          return;
        }
      }

      for (const item of order.items) {
        const prod = store.products.find((p) => p.product_id === item.product_id);
        if (prod) {
          prod.stock_quantity = Math.max(0, prod.stock_quantity - item.quantity);
        }
      }

      order.payment.payment_status = 'paid';
      order.payment.transaction_reference = txRef;
      order.payment.card_brand = cardBrand;
      order.payment.card_last4 = cardLast4;
      order.order_status = 'Confirmed';
      pendingCheckoutSessions.delete(sessionId);
      saveStore();
      res.json({ order });
      return;
    }

    // Failed or cancelled payment MUST NOT mark order as paid or deduct stock
    order.payment.payment_status = outcome === 'cancelled' ? 'cancelled' : 'failed';
    order.payment.transaction_reference = txRef;
    order.order_status = outcome === 'cancelled' ? 'Cancelled' : 'Pending';
    saveStore();
    res.json({ order });
  });

  // Order lookup by reference (for customer confirmation/tracking)
  app.get('/api/orders/:reference', (req, res) => {
    const store = getStore();
    const ref = sanitizeText(req.params.reference, 40).toUpperCase();
    const order = store.orders.find((o) => o.order_reference.toUpperCase() === ref);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  });

  // ---------------- ADMIN AUTH ----------------
  app.get('/api/admin/auth-status', (req, res) => {
    const store = getStore();
    const envPass = getEnvAdminPasscode();
    const needsClaim = !envPass && !store.adminCredentialHash;
    const authenticated = isValidAdminToken(extractBearerToken(req));
    res.json({
      configured: Boolean(envPass || store.adminCredentialHash),
      needsClaim,
      authenticated,
    });
  });

  // First-run admin password claim (only when ADMIN_PASSCODE env is unset and no hash exists yet)
  app.post('/api/admin/claim', (req, res) => {
    const store = getStore();
    const envPass = getEnvAdminPasscode();
    if (envPass || store.adminCredentialHash) {
      res.status(403).json({ error: 'Admin access is already configured. Please sign in.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }
    store.adminCredentialHash = hashPassword(password);
    saveStore();
    const token = createAdminSession();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const store = getStore();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPass = getEnvAdminPasscode();

    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    let valid = false;
    if (envPass) {
      valid = timingSafeStringMatch(password, envPass);
    } else if (store.adminCredentialHash) {
      valid = verifyPasswordHash(password, store.adminCredentialHash);
    } else {
      res.status(400).json({ error: 'Admin password has not been claimed yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    const token = createAdminSession();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) adminSessions.delete(token);
    res.json({ ok: true });
  });

  // ---------------- ADMIN PRODUCTS & CATEGORIES (FR-09) ----------------
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const store = getStore();
    const categoryName = sanitizeText(req.body?.category_name, 60);
    const description = sanitizeText(req.body?.description, 240);

    if (categoryName.length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }

    const slug = categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const cat: Category = {
      category_id: `cat_${crypto.randomUUID().slice(0, 6)}`,
      category_name: categoryName,
      slug,
      description,
    };
    store.categories.push(cat);
    saveStore();
    res.status(201).json({ category: cat });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const store = getStore();
    const name = sanitizeText(req.body?.name, 120);
    const categoryId = sanitizeText(req.body?.category_id, 60);
    const description = sanitizeText(req.body?.description, 600);
    const pricePkr = Math.round(Number(req.body?.price_pkr) || 0);
    const stockQuantity = Math.max(0, Math.floor(Number(req.body?.stock_quantity) || 0));
    const sku = sanitizeText(req.body?.SKU, 40) || `NF-${crypto.randomInt(100, 999)}`;
    const imageUrl = sanitizeText(req.body?.image_url, 300);
    const weightKg = Math.max(0.2, Number(req.body?.weight_kg) || 5);
    const freightClass = req.body?.freight_class === 'heavy' ? 'heavy' : 'standard';
    const warranty = sanitizeText(req.body?.warranty, 160) || '1-Year Standard Warranty';
    const featured = Boolean(req.body?.featured);

    if (name.length < 2) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    if (!store.categories.some((c) => c.category_id === categoryId)) {
      res.status(400).json({ error: 'Select a valid category.' });
      return;
    }
    if (pricePkr <= 0) {
      res.status(400).json({ error: 'Price in PKR must be greater than zero.' });
      return;
    }
    if (imageUrl && !isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Image URL must be an http/https URL or local asset path.' });
      return;
    }

    const fallbackImage = '/src/assets/images/equip_benches_racks_1796562542663.jpg';
    const product: Product = {
      product_id: `prod_${crypto.randomUUID().slice(0, 6)}`,
      name,
      category_id: categoryId,
      description: description || 'Commercial-grade gym equipment engineered for daily strength training.',
      price_pkr: pricePkr,
      stock_quantity: stockQuantity,
      SKU: sku,
      images: [imageUrl || fallbackImage],
      visual_variant: 'custom',
      specifications:
        req.body?.specifications && typeof req.body.specifications === 'object'
          ? req.body.specifications
          : { Weight: `${weightKg} kg`, SKU: sku },
      warranty,
      weight_kg: weightKg,
      freight_class: freightClass,
      cod_eligible: freightClass === 'standard',
      featured,
      active_status: 'active',
    };

    store.products.unshift(product);
    saveStore();
    res.status(201).json({ product });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const product = store.products.find((p) => p.product_id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (typeof req.body?.name === 'string' && req.body.name.trim().length >= 2) {
      product.name = sanitizeText(req.body.name, 120);
    }
    if (typeof req.body?.description === 'string') {
      product.description = sanitizeText(req.body.description, 600);
    }
    if (typeof req.body?.category_id === 'string') {
      if (store.categories.some((c) => c.category_id === req.body.category_id)) {
        product.category_id = req.body.category_id;
      }
    }
    if (req.body?.price_pkr !== undefined) {
      const nextPrice = Math.round(Number(req.body.price_pkr));
      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        res.status(400).json({ error: 'Price must be a positive number.' });
        return;
      }
      product.price_pkr = nextPrice;
    }
    if (req.body?.stock_quantity !== undefined) {
      const nextStock = Math.floor(Number(req.body.stock_quantity));
      if (!Number.isFinite(nextStock) || nextStock < 0) {
        res.status(400).json({ error: 'Stock quantity cannot be negative.' });
        return;
      }
      product.stock_quantity = nextStock;
    }
    if (req.body?.active_status === 'active' || req.body?.active_status === 'archived') {
      product.active_status = req.body.active_status as ActiveStatus;
    }
    if (req.body?.featured !== undefined) {
      product.featured = Boolean(req.body.featured);
    }
    if (typeof req.body?.image_url === 'string' && req.body.image_url.trim()) {
      const url = sanitizeText(req.body.image_url, 300);
      if (!isSafeImageUrl(url)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }
      product.images = [url];
    }

    saveStore();
    res.json({ product });
  });

  // ---------------- ADMIN ORDERS (FR-10) ----------------
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({ orders: store.orders });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const store = getStore();
    const order = store.orders.find((o) => o.order_id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const nextStatus = sanitizeText(req.body?.order_status, 30) as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.order_status = nextStatus;
    if (nextStatus === 'Delivered' && order.payment_method === 'COD') {
      order.payment.payment_status = 'paid';
    } else if (nextStatus === 'Refunded') {
      order.payment.payment_status = 'refunded';
    }
    saveStore();
    res.json({ order });
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NeonFit Gym Store server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
