import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, CreditCard, Truck } from 'lucide-react';
import type {
  CartItem,
  Order,
  PakistanProvince,
  PaymentMethod,
  Product,
  ShippingQuote,
} from '../types.ts';
import { CITIES_BY_PROVINCE, PROVINCES, formatPKR } from '../utils/format.ts';
import { HostedGatewayModal } from './HostedGatewayModal.tsx';

interface CheckoutPageProps {
  cart: CartItem[];
  products: Product[];
  initialProvince: PakistanProvince;
  initialCity: string;
  onBackToShop: () => void;
  onOrderCompleted: (order: Order, clearCart: boolean) => void;
}

export function CheckoutPage({
  cart,
  products,
  initialProvince,
  initialCity,
  onBackToShop,
  onOrderCompleted,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState<PakistanProvince>(initialProvince);
  const [city, setCity] = useState(initialCity || CITIES_BY_PROVINCE[initialProvince][0]);
  const [customCity, setCustomCity] = useState('');
  const [area, setArea] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');

  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [gatewaySession, setGatewaySession] = useState<{
    sessionId: string;
    orderReference: string;
    amountPkr: number;
  } | null>(null);

  const productMap = new Map(products.map((p) => [p.product_id, p]));
  const detailedItems = cart
    .map((item) => ({ item, product: productMap.get(item.product_id) }))
    .filter((x): x is { item: CartItem; product: Product } => Boolean(x.product));

  const effectiveCity = city === '__OTHER__' ? customCity.trim() : city;
  const subtotal = detailedItems.reduce(
    (sum, { item, product }) => sum + product.price_pkr * item.quantity,
    0
  );

  // Fetch live shipping serviceability and charges whenever province, city, or cart changes
  useEffect(() => {
    if (detailedItems.length === 0 || !effectiveCity) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setQuoteLoading(true);
    fetch('/api/shipping/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        province,
        city: effectiveCity,
        items: detailedItems.map((d) => ({
          product_id: d.product.product_id,
          quantity: d.item.quantity,
        })),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.quote) {
          const q = data.quote as ShippingQuote;
          setQuote(q);
          if (!q.cod_available) {
            setPaymentMethod('CARD');
          }
        }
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
  }, [province, effectiveCity, cart]);

  if (detailedItems.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#F4F6F8]">
          Your checkout cart is empty
        </h1>
        <p className="mt-2 text-sm text-[#A5AFBD]">
          Add equipment to your cart before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 px-6 py-3 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold"
        >
          Browse Equipment
        </button>
      </section>
    );
  }

  const totalAmount = subtotal + (quote?.serviceable ? quote.delivery_fee : 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (quote && !quote.serviceable) {
      setError(quote.serviceability_reason || 'Delivery location is not serviceable.');
      return;
    }

    const payload = {
      full_name: fullName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      province,
      city: effectiveCity,
      area: area.trim(),
      street_address: streetAddress.trim(),
      postal_code: postalCode.trim(),
      delivery_notes: deliveryNotes.trim(),
      items: detailedItems.map((d) => ({
        product_id: d.product.product_id,
        quantity: d.item.quantity,
      })),
    };

    setSubmitting(true);
    try {
      if (paymentMethod === 'COD') {
        const res = await fetch('/api/orders/cod', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Could not place COD order.');
          return;
        }
        onOrderCompleted(data.order, true);
      } else {
        const res = await fetch('/api/checkout/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Could not initiate secure payment session.');
          return;
        }
        setGatewaySession({
          sessionId: data.session_id,
          orderReference: data.order_reference,
          amountPkr: data.amount_pkr,
        });
      }
    } catch {
      setError('Network error while submitting order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGatewayComplete = async (result: {
    outcome: 'paid' | 'failed' | 'cancelled';
    cardBrand?: string;
    cardLast4?: string;
  }) => {
    if (!gatewaySession) return;
    try {
      const res = await fetch('/api/payments/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: gatewaySession.sessionId,
          outcome: result.outcome,
          card_brand: result.cardBrand,
          card_last4: result.cardLast4,
        }),
      });
      const data = await res.json();
      setGatewaySession(null);

      if (data?.order) {
        onOrderCompleted(data.order, result.outcome === 'paid');
      } else {
        setError(data?.error || 'Payment could not be verified.');
      }
    } catch {
      setGatewaySession(null);
      setError('Could not reach payment verification endpoint.');
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm text-[#A5AFBD] hover:text-[#27E0D0] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Store</span>
      </button>

      <h1 className="font-display text-3xl font-bold text-[#F4F6F8] mb-8">
        Checkout &amp; Pakistan Delivery
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Form sections */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/35 text-sm text-rose-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Customer Contact */}
          <div className="p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-4">
            <h2 className="text-base font-semibold text-[#F4F6F8]">1. Customer Contact</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs text-[#A5AFBD] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Usman Farooq"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
              <div>
                <label htmlFor="chk-mobile" className="block text-xs text-[#A5AFBD] mb-1.5">
                  Pakistan Mobile Number *
                </label>
                <input
                  id="chk-mobile"
                  required
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="chk-email" className="block text-xs text-[#A5AFBD] mb-1.5">
                Email Address (for digital receipt)
              </label>
              <input
                id="chk-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usman@example.pk"
                className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
            </div>
          </div>

          {/* Pakistan Address */}
          <div className="p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-4">
            <h2 className="text-base font-semibold text-[#F4F6F8]">
              2. Pakistan Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-province" className="block text-xs text-[#A5AFBD] mb-1.5">
                  Province / Territory *
                </label>
                <select
                  id="chk-province"
                  value={province}
                  onChange={(e) => {
                    const nextProv = e.target.value as PakistanProvince;
                    setProvince(nextProv);
                    setCity(CITIES_BY_PROVINCE[nextProv][0]);
                  }}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-xs text-[#A5AFBD] mb-1.5">
                  City *
                </label>
                <select
                  id="chk-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                >
                  {CITIES_BY_PROVINCE[province].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="__OTHER__">Other City / Tehsil</option>
                </select>
              </div>
            </div>

            {city === '__OTHER__' && (
              <div>
                <label htmlFor="chk-custom-city" className="block text-xs text-[#A5AFBD] mb-1.5">
                  Specify City / Town *
                </label>
                <input
                  id="chk-custom-city"
                  required
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Enter city name"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-area" className="block text-xs text-[#A5AFBD] mb-1.5">
                  Area / Sector / Town *
                </label>
                <input
                  id="chk-area"
                  required
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Gulberg III / DHA Phase 6 / F-10"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
              <div>
                <label htmlFor="chk-postal" className="block text-xs text-[#A5AFBD] mb-1.5">
                  Postal Code (Optional)
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="54000"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-street" className="block text-xs text-[#A5AFBD] mb-1.5">
                Complete Street Address *
              </label>
              <input
                id="chk-street"
                required
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="House / Plot number, Street, Landmark"
                className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs text-[#A5AFBD] mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                id="chk-notes"
                type="text"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Gate access, lift availability, preferred call window"
                className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
            </div>

            {/* Serviceability Status Panel */}
            {quote && (
              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed ${
                  quote.serviceable
                    ? 'bg-[#10141C] border-[#27E0D0]/30 text-[#A5AFBD]'
                    : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-[#F4F6F8]">
                  <span className="inline-flex items-center gap-1.5">
                    {quote.serviceable ? (
                      <CheckCircle2 className="w-4 h-4 text-[#27E0D0]" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400" aria-hidden="true" />
                    )}
                    <span>{quote.zone_label}</span>
                  </span>
                  <span className="font-mono-tabular text-[#D7FF3F]">
                    {quote.serviceable ? quote.estimated_window : 'Unserviceable'}
                  </span>
                </div>
                <p className="mt-2">
                  {quote.serviceable ? quote.freight_note : quote.serviceability_reason}
                </p>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-4">
            <h2 className="text-base font-semibold text-[#F4F6F8]">3. Payment Method</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                disabled={quote ? !quote.cod_available : false}
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border text-left transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                  paymentMethod === 'COD'
                    ? 'bg-[#10141C] border-[#D7FF3F]'
                    : 'bg-[#10141C]/60 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#F4F6F8]">Cash on Delivery</span>
                  <Truck className="w-4 h-4 text-[#D7FF3F]" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs text-[#A5AFBD]">
                  Pay in PKR cash upon courier parcel handover.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'CARD'
                    ? 'bg-[#10141C] border-[#D7FF3F]'
                    : 'bg-[#10141C]/60 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#F4F6F8]">Online Card Payment</span>
                  <CreditCard className="w-4 h-4 text-[#27E0D0]" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs text-[#A5AFBD]">
                  Visa / Mastercard via tokenised SafePay Hosted Checkout.
                </p>
              </button>
            </div>

            {quote && !quote.cod_available && quote.cod_restriction_reason && (
              <p className="text-xs text-[#A5AFBD]">{quote.cod_restriction_reason}</p>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-5">
          <h2 className="text-base font-semibold text-[#F4F6F8]">Order Summary</h2>

          <ul className="divide-y divide-white/8">
            {detailedItems.map(({ item, product }) => (
              <li key={product.product_id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <div className="text-[#F4F6F8] font-medium truncate">{product.name}</div>
                  <div className="text-xs text-[#A5AFBD] font-mono-tabular">
                    Qty {item.quantity} × {formatPKR(product.price_pkr)}
                  </div>
                </div>
                <div className="font-mono-tabular text-[#F4F6F8] shrink-0">
                  {formatPKR(product.price_pkr * item.quantity)}
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-white/10 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#A5AFBD]">
              <span>Subtotal</span>
              <span className="font-mono-tabular text-[#F4F6F8]">{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#A5AFBD]">
              <span>
                Delivery Charge ({quote ? `${quote.total_weight_kg} kg` : 'calculating'})
              </span>
              <span className="font-mono-tabular text-[#F4F6F8]">
                {quoteLoading
                  ? 'Calculating...'
                  : !quote
                    ? '—'
                    : !quote.serviceable
                      ? 'Unserviceable'
                      : quote.delivery_fee === 0
                        ? 'Free'
                        : formatPKR(quote.delivery_fee)}
              </span>
            </div>
            <div className="pt-3 border-t border-white/10 flex justify-between text-base font-bold">
              <span className="text-[#F4F6F8]">Total Payable</span>
              <span className="font-mono-tabular text-[#D7FF3F]">{formatPKR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || quoteLoading || (quote !== null && !quote.serviceable)}
            className="w-full h-12 rounded-xl bg-[#D7FF3F] text-[#10141C] text-sm font-bold hover:bg-[#e5ff78] transition-colors disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
          >
            {submitting
              ? 'Preparing Order...'
              : paymentMethod === 'CARD'
                ? `Continue to Card Gateway · ${formatPKR(totalAmount)}`
                : `Place COD Order · ${formatPKR(totalAmount)}`}
          </button>
        </aside>
      </form>

      {gatewaySession && (
        <HostedGatewayModal
          open={true}
          sessionId={gatewaySession.sessionId}
          orderReference={gatewaySession.orderReference}
          amountPkr={gatewaySession.amountPkr}
          onComplete={handleGatewayComplete}
        />
      )}
    </section>
  );
}
