import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, PakistanProvince, Product, ShippingQuote } from '../types.ts';
import { CITIES_BY_PROVINCE, PROVINCES, formatPKR } from '../utils/format.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedCheckout: (province: PakistanProvince, city: string) => void;
}

export function CartDrawer({
  open,
  cart,
  products,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
}: CartDrawerProps) {
  const [estimateProvince, setEstimateProvince] = useState<PakistanProvince>('Punjab');
  const [estimateCity, setEstimateCity] = useState<string>('Lahore');
  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const productMap = new Map(products.map((p) => [p.product_id, p]));
  const detailedItems = cart
    .map((item) => ({ item, product: productMap.get(item.product_id) }))
    .filter((x): x is { item: CartItem; product: Product } => Boolean(x.product));

  const subtotal = detailedItems.reduce(
    (sum, { item, product }) => sum + product.price_pkr * item.quantity,
    0
  );

  useEffect(() => {
    if (!open || detailedItems.length === 0) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setQuoteLoading(true);
    fetch('/api/shipping/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        province: estimateProvince,
        city: estimateCity,
        items: detailedItems.map((d) => ({
          product_id: d.product.product_id,
          quantity: d.item.quantity,
        })),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.quote) setQuote(data.quote);
      })
      .catch(() => {
        if (!cancelled) setQuote(null);
      })
      .finally(() => {
        if (!cancelled) setQuoteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, estimateProvince, estimateCity, cart]);

  if (!open) return null;

  const estimatedTotal = subtotal + (quote?.serviceable ? quote.delivery_fee : 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-[#10141C] border-l border-white/10 h-full flex flex-col shadow-2xl">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D7FF3F]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#F4F6F8]">
              Your Cart ({detailedItems.reduce((s, d) => s + d.item.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-[#A5AFBD] hover:text-[#F4F6F8] hover:bg-[#1A2230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {detailedItems.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-[#F4F6F8]">Your cart is empty</p>
              <p className="mt-1.5 text-sm text-[#A5AFBD]">
                Browse barbells, machines, benches, and cardio gear to build your setup.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold hover:bg-[#e5ff78]"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            detailedItems.map(({ item, product }) => (
              <div
                key={product.product_id}
                className="p-4 rounded-xl bg-[#1A2230] border border-white/8 flex gap-4"
              >
                <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-[#151B26]">
                  <ProductVisual
                    src={product.images[0]}
                    alt={product.name}
                    variant={product.visual_variant}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#F4F6F8] truncate">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.product_id)}
                      aria-label={`Remove ${product.name} from cart`}
                      className="p-1 text-[#A5AFBD] hover:text-rose-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-1 text-xs text-[#D7FF3F] font-mono-tabular">
                    {formatPKR(product.price_pkr)}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg bg-[#10141C] border border-white/10">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity <= 1
                            ? onRemoveItem(product.product_id)
                            : onUpdateQty(product.product_id, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="p-1.5 text-[#F4F6F8] hover:text-[#D7FF3F]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold font-mono-tabular text-[#F4F6F8]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= product.stock_quantity}
                        onClick={() => onUpdateQty(product.product_id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="p-1.5 text-[#F4F6F8] hover:text-[#D7FF3F] disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-xs font-semibold text-[#F4F6F8] font-mono-tabular">
                      {formatPKR(product.price_pkr * item.quantity)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {detailedItems.length > 0 && (
          <div className="p-6 bg-[#151B26] border-t border-white/10 space-y-4">
            {/* Delivery Estimator */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#A5AFBD]">
                Quick Pakistan Delivery Estimate
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={estimateProvince}
                  onChange={(e) => {
                    const prov = e.target.value as PakistanProvince;
                    setEstimateProvince(prov);
                    setEstimateCity(CITIES_BY_PROVINCE[prov][0]);
                  }}
                  aria-label="Estimate province"
                  className="h-9 px-2.5 rounded-lg bg-[#10141C] border border-white/12 text-xs text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={estimateCity}
                  onChange={(e) => setEstimateCity(e.target.value)}
                  aria-label="Estimate city"
                  className="h-9 px-2.5 rounded-lg bg-[#10141C] border border-white/12 text-xs text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                >
                  {CITIES_BY_PROVINCE[estimateProvince].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#A5AFBD]">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-[#F4F6F8]">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#A5AFBD]">
                <span>
                  Delivery ({estimateCity})
                  {quote?.estimated_window ? ` · ${quote.estimated_window}` : ''}
                </span>
                <span className="font-mono-tabular text-[#F4F6F8]">
                  {quoteLoading
                    ? 'Calculating...'
                    : !quote
                      ? 'Calculated at checkout'
                      : !quote.serviceable
                        ? 'Custom quote'
                        : quote.delivery_fee === 0
                          ? 'Free'
                          : formatPKR(quote.delivery_fee)}
                </span>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between font-semibold text-base">
                <span className="text-[#F4F6F8]">Estimated Total</span>
                <span className="font-mono-tabular text-[#D7FF3F]">
                  {formatPKR(estimatedTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onProceedCheckout(estimateProvince, estimateCity)}
              className="w-full h-12 rounded-xl bg-[#D7FF3F] text-[#10141C] text-sm font-bold hover:bg-[#e5ff78] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
