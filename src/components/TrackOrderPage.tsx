import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import type { Order } from '../types.ts';
import { formatPKR } from '../utils/format.ts';

export function TrackOrderPage() {
  const [reference, setReference] = useState('NF-2026-1042');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reference.trim();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No order found with that reference.');
        return;
      }
      setOrder(data.order);
    } catch {
      setError('Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-[#F4F6F8]">Track Your Order</h1>
      <p className="mt-2 text-sm text-[#A5AFBD]">
        Enter your NeonFit order reference (for example, <span className="font-mono-tabular text-[#F4F6F8]">NF-2026-1042</span>) to check fulfilment and payment status.
      </p>

      <form onSubmit={handleLookup} className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#A5AFBD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="NF-2026-XXXX"
            aria-label="Order reference"
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#1A2230] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold hover:bg-[#e5ff78] transition-colors whitespace-nowrap shrink-0"
        >
          {loading ? 'Checking...' : 'Check Status'}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-sm text-rose-200">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 p-6 sm:p-8 rounded-2xl bg-[#1A2230] border border-white/10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="text-xs font-mono-tabular text-[#27E0D0]">
                {order.order_reference}
              </div>
              <h2 className="text-xl font-bold text-[#F4F6F8] mt-0.5">
                Status: {order.order_status}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#A5AFBD]">Total</div>
              <div className="text-lg font-bold font-mono-tabular text-[#D7FF3F]">
                {formatPKR(order.total)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-[#A5AFBD]">Destination</div>
              <div className="mt-1 text-[#F4F6F8]">
                {order.address.area}, {order.address.city}, {order.address.province}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A5AFBD]">Payment &amp; Window</div>
              <div className="mt-1 text-[#F4F6F8] capitalize">
                {order.payment_method} ({order.payment.payment_status}) · {order.delivery_estimate}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <h3 className="text-xs font-semibold text-[#A5AFBD] uppercase tracking-wider mb-2">
              Items
            </h3>
            <ul className="space-y-2 text-sm">
              {order.items.map((item) => (
                <li key={item.order_item_id} className="flex justify-between text-[#F4F6F8]">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span className="font-mono-tabular">{formatPKR(item.line_total)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
