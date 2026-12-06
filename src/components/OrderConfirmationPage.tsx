import { AlertTriangle, CheckCircle2, PackageCheck, XCircle } from 'lucide-react';
import type { Order } from '../types.ts';
import { formatPKR } from '../utils/format.ts';

interface OrderConfirmationPageProps {
  order: Order;
  onContinueShopping: () => void;
  onRetryCheckout: () => void;
}

export function OrderConfirmationPage({
  order,
  onContinueShopping,
  onRetryCheckout,
}: OrderConfirmationPageProps) {
  const paymentFailed =
    order.payment.payment_status === 'failed' || order.payment.payment_status === 'cancelled';

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="p-7 sm:p-10 rounded-2xl bg-[#1A2230] border border-white/10 space-y-6">
        <div className="flex items-start gap-4">
          {paymentFailed ? (
            <div className="p-3 rounded-xl bg-rose-500/15 text-rose-400 shrink-0">
              {order.payment.payment_status === 'cancelled' ? (
                <AlertTriangle className="w-7 h-7" aria-hidden="true" />
              ) : (
                <XCircle className="w-7 h-7" aria-hidden="true" />
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-[#D7FF3F]/15 text-[#D7FF3F] shrink-0">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>
          )}

          <div>
            <p className="text-xs font-mono-tabular text-[#27E0D0]">
              Order Reference: {order.order_reference}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8]">
              {paymentFailed
                ? order.payment.payment_status === 'cancelled'
                  ? 'Payment Cancelled — Order Not Paid'
                  : 'Payment Declined — Order Not Paid'
                : 'Order Confirmed'}
            </h1>
            <p className="mt-2 text-sm text-[#A5AFBD] leading-relaxed">
              {paymentFailed
                ? 'Your card payment was not completed. No stock has been deducted and your order has not been marked as paid. You can return to checkout and retry payment.'
                : order.payment_method === 'COD'
                  ? 'Thank you for ordering with NeonFit. Our dispatch team will confirm your parcel over phone before handover to the courier.'
                  : 'Thank you for your payment. Your equipment order is confirmed and queued for dispatch.'}
            </p>
          </div>
        </div>

        {/* Status Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-[#10141C] border border-white/8 text-xs">
          <div>
            <div className="text-[#A5AFBD]">Order Status</div>
            <div className="mt-1 font-semibold text-[#F4F6F8]">{order.order_status}</div>
          </div>
          <div>
            <div className="text-[#A5AFBD]">Payment Status</div>
            <div
              className={`mt-1 font-semibold capitalize ${
                order.payment.payment_status === 'paid'
                  ? 'text-[#D7FF3F]'
                  : paymentFailed
                    ? 'text-rose-400'
                    : 'text-[#27E0D0]'
              }`}
            >
              {order.payment.payment_status}
            </div>
          </div>
          <div>
            <div className="text-[#A5AFBD]">Method</div>
            <div className="mt-1 font-semibold text-[#F4F6F8]">
              {order.payment_method === 'CARD'
                ? `${order.payment.card_brand || 'Card'} ···· ${order.payment.card_last4 || ''}`
                : 'Cash on Delivery'}
            </div>
          </div>
          <div>
            <div className="text-[#A5AFBD]">Delivery Window</div>
            <div className="mt-1 font-semibold text-[#F4F6F8]">{order.delivery_estimate}</div>
          </div>
        </div>

        {/* Address Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div>
            <h2 className="text-xs font-semibold text-[#A5AFBD] uppercase tracking-wider mb-2">
              Customer &amp; Delivery Address
            </h2>
            <p className="text-sm font-semibold text-[#F4F6F8]">{order.customer.full_name}</p>
            <p className="text-sm text-[#A5AFBD] font-mono-tabular">{order.customer.mobile}</p>
            <p className="mt-2 text-sm text-[#A5AFBD] leading-relaxed">
              {order.address.street_address}, {order.address.area}
              <br />
              {order.address.city}, {order.address.province}
              {order.address.postal_code ? ` · ${order.address.postal_code}` : ''}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#A5AFBD] uppercase tracking-wider mb-2">
              Dispatch &amp; Payment Reference
            </h2>
            <p className="text-xs text-[#A5AFBD] leading-relaxed">{order.freight_note}</p>
            {order.payment.transaction_reference && (
              <p className="mt-2 text-xs font-mono-tabular text-[#27E0D0]">
                Gateway Ref: {order.payment.transaction_reference}
              </p>
            )}
          </div>
        </div>

        {/* Itemized Receipt */}
        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-semibold text-[#F4F6F8] mb-3">Purchased Equipment</h2>
          <ul className="divide-y divide-white/8 text-sm">
            {order.items.map((item) => (
              <li key={item.order_item_id} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[#F4F6F8] font-medium">{item.product_name}</span>
                  <span className="text-xs text-[#A5AFBD] ml-2 font-mono-tabular">
                    × {item.quantity}
                  </span>
                </div>
                <span className="font-mono-tabular text-[#F4F6F8]">
                  {formatPKR(item.line_total)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-white/10 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#A5AFBD]">
              <span>Subtotal</span>
              <span className="font-mono-tabular">{formatPKR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#A5AFBD]">
              <span>Delivery Fee</span>
              <span className="font-mono-tabular">
                {order.delivery_fee === 0 ? 'Free' : formatPKR(order.delivery_fee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 text-[#F4F6F8]">
              <span>Total Amount</span>
              <span className="font-mono-tabular text-[#D7FF3F]">{formatPKR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-3">
          {paymentFailed ? (
            <button
              type="button"
              onClick={onRetryCheckout}
              className="flex-1 h-11 rounded-xl bg-[#D7FF3F] text-[#10141C] text-sm font-bold hover:bg-[#e5ff78]"
            >
              Return to Checkout &amp; Retry Payment
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[#A5AFBD] flex-1">
              <PackageCheck className="w-4 h-4 text-[#27E0D0] shrink-0" aria-hidden="true" />
              <span>Save reference {order.order_reference} to check order updates anytime.</span>
            </div>
          )}
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-6 h-11 rounded-xl bg-[#10141C] border border-white/15 text-sm font-semibold text-[#F4F6F8] hover:border-[#27E0D0]"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </section>
  );
}
