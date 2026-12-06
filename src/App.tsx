import { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { CartItem, Category, Order, PakistanProvince, Product } from './types.ts';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutPage } from './components/CheckoutPage.tsx';
import { Footer } from './components/Footer.tsx';
import { Header, type AppView } from './components/Header.tsx';
import { HomePage } from './components/HomePage.tsx';
import { OrderConfirmationPage } from './components/OrderConfirmationPage.tsx';
import { ProductDetailPage } from './components/ProductDetailPage.tsx';
import { ShopPage } from './components/ShopPage.tsx';
import { SupportPages } from './components/SupportPages.tsx';
import { TrackOrderPage } from './components/TrackOrderPage.tsx';
import { AdminPage } from './components/AdminPage.tsx';

const CART_STORAGE_KEY = 'neonfit_cart_v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [shopSearchInit, setShopSearchInit] = useState('');
  const [shopCategoryInit, setShopCategoryInit] = useState('all');

  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastText, setToastText] = useState('');

  const [checkoutProvince, setCheckoutProvince] = useState<PakistanProvince>('Punjab');
  const [checkoutCity, setCheckoutCity] = useState('Lahore');
  const [latestOrder, setLatestOrder] = useState<Order | null>(null);

  const fetchCatalog = useCallback(async () => {
    try {
      setCatalogError('');
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Failed to load catalogue');
      const data = await res.json();
      setCategories(data.categories || []);
      setProducts(data.products || []);
    } catch {
      setCatalogError('Unable to load NeonFit equipment catalogue. Please refresh.');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota issues
    }
  }, [cart]);

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProduct = (productId: string) => {
    setSelectedProductId(productId);
    navigate('product');
  };

  const handleAddToCart = (productId: string, quantity = 1) => {
    const product = products.find((p) => p.product_id === productId);
    if (!product || product.stock_quantity <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.product_id === productId);
      if (existing) {
        const nextQty = Math.min(product.stock_quantity, existing.quantity + quantity);
        return prev.map((i) => (i.product_id === productId ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, { product_id: productId, quantity: Math.min(product.stock_quantity, quantity) }];
    });

    setToastText(`Added ${product.name} to cart`);
    setTimeout(() => setToastText(''), 2200);
  };

  const handleUpdateQty = (productId: string, quantity: number) => {
    const product = products.find((p) => p.product_id === productId);
    const max = product ? product.stock_quantity : 50;
    const clamped = Math.max(1, Math.min(max, quantity));
    setCart((prev) =>
      prev.map((i) => (i.product_id === productId ? { ...i, quantity: clamped } : i))
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const handleProceedCheckout = (province: PakistanProvince, city: string) => {
    setCheckoutProvince(province);
    setCheckoutCity(city);
    setCartDrawerOpen(false);
    navigate('checkout');
  };

  const handleOrderCompleted = async (order: Order, clearCart: boolean) => {
    setLatestOrder(order);
    if (clearCart) {
      setCart([]);
    }
    await fetchCatalog();
    navigate('confirmation');
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const selectedProduct = products.find((p) => p.product_id === selectedProductId);
  const relatedProducts = selectedProduct
    ? products
        .filter(
          (p) =>
            p.category_id === selectedProduct.category_id &&
            p.product_id !== selectedProduct.product_id
        )
        .slice(0, 3)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#10141C] text-[#F4F6F8]">
      <Header
        currentView={view}
        cartCount={cartCount}
        onNavigate={(next) => {
          if (next === 'shop') {
            setShopSearchInit('');
            setShopCategoryInit('all');
          }
          navigate(next);
        }}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      <main className="flex-1">
        {loadingCatalog ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-sm text-[#A5AFBD]">
            Loading NeonFit equipment catalogue...
          </div>
        ) : catalogError ? (
          <div className="max-w-xl mx-auto px-4 py-20 text-center">
            <p className="text-sm text-rose-300">{catalogError}</p>
            <button
              type="button"
              onClick={fetchCatalog}
              className="mt-4 px-5 py-2.5 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {view === 'home' && (
              <HomePage
                categories={categories}
                products={products}
                onSearchSubmit={(query) => {
                  setShopSearchInit(query);
                  setShopCategoryInit('all');
                  navigate('shop');
                }}
                onSelectCategory={(catId) => {
                  setShopSearchInit('');
                  setShopCategoryInit(catId);
                  navigate('shop');
                }}
                onSelectProduct={handleOpenProduct}
                onAddToCart={(pid) => handleAddToCart(pid, 1)}
                onNavigate={navigate}
              />
            )}

            {view === 'shop' && (
              <ShopPage
                key={`${shopSearchInit}-${shopCategoryInit}`}
                categories={categories}
                products={products}
                initialSearch={shopSearchInit}
                initialCategoryId={shopCategoryInit}
                onSelectProduct={handleOpenProduct}
                onAddToCart={(pid) => handleAddToCart(pid, 1)}
              />
            )}

            {view === 'product' && selectedProduct && (
              <ProductDetailPage
                key={selectedProduct.product_id}
                product={selectedProduct}
                category={categories.find((c) => c.category_id === selectedProduct.category_id)}
                relatedProducts={relatedProducts}
                categories={categories}
                onBackToShop={() => navigate('shop')}
                onSelectProduct={handleOpenProduct}
                onAddToCart={handleAddToCart}
              />
            )}

            {view === 'checkout' && (
              <CheckoutPage
                cart={cart}
                products={products}
                initialProvince={checkoutProvince}
                initialCity={checkoutCity}
                onBackToShop={() => navigate('shop')}
                onOrderCompleted={handleOrderCompleted}
              />
            )}

            {view === 'confirmation' && latestOrder && (
              <OrderConfirmationPage
                order={latestOrder}
                onContinueShopping={() => navigate('shop')}
                onRetryCheckout={() => navigate('checkout')}
              />
            )}

            {view === 'track' && <TrackOrderPage />}

            {view === 'admin' && (
              <AdminPage categories={categories} onCatalogUpdated={fetchCatalog} />
            )}

            {(view === 'about' ||
              view === 'contact' ||
              view === 'shipping' ||
              view === 'returns' ||
              view === 'privacy' ||
              view === 'terms') && <SupportPages view={view} onNavigate={navigate} />}
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        open={cartDrawerOpen}
        cart={cart}
        products={products}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedCheckout={handleProceedCheckout}
      />

      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#1A2230] border border-[#D7FF3F]/50 shadow-xl flex items-center gap-2.5 text-sm font-medium text-[#F4F6F8]"
        >
          <Check className="w-4 h-4 text-[#D7FF3F]" aria-hidden="true" />
          <span>{toastText}</span>
          <button
            type="button"
            onClick={() => {
              setToastText('');
              setCartDrawerOpen(true);
            }}
            className="ml-2 text-xs font-semibold text-[#27E0D0] hover:underline"
          >
            View Cart
          </button>
        </div>
      )}
    </div>
  );
}
