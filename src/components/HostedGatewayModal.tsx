import { useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { formatPKR } from '../utils/format.ts';

interface HostedGatewayModalProps {
  open: boolean;
  sessionId: string;
  orderReference: string;
  amountPkr: number;
  onComplete: (result: {
    outcome: 'paid' | 'failed' | 'cancelled';
    cardBrand?: string;
    cardLast4?: string;
  }) => Promise<void>;
}

export function HostedGatewayModal({
  open,
  sessionId,
  orderReference,
  amountPkr,
  onComplete,
}: HostedGatewayModalProps) {
  // Card inputs live strictly in this hosted gateway frame and are NEVER transmitted to NeonFit servers
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('08/28');
  const [cvv, setCvv] = useState('424');
  const [cardholder, setCardholder] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const digitsOnly = cardNumber.replace(/\D/g, '');
  const detectedBrand = digitsOnly.startsWith('5') ? 'Mastercard' : 'Visa';
  const last4 = digitsOnly.slice(-4).padStart(4, '4');

  const handleAuthorize = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (digitsOnly.length < 13 || digitsOnly.length > 19) {
      setError('Enter a valid card number inside the hosted gateway.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry.trim())) {
      setError('Enter expiry as MM/YY.');
      return;
    }
    if (!/^\d{3,4}$/.test(cvv.trim())) {
      setError('Enter a valid 3 or 4 digit security code.');
      return;
    }
    if (cardholder.trim().length < 2) {
      setError('Enter cardholder name.');
      return;
    }

    setSubmitting(true);
    try {
      await onComplete({
        outcome: 'paid',
        cardBrand: detectedBrand,
        cardLast4: last4,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOutcome = async (outcome: 'failed' | 'cancelled') => {
    setSubmitting(true);
    try {
      await onComplete({ outcome });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="SafePay Hosted Card Checkout"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#1A2230] border border-[#27E0D0]/30 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#10141C] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#27E0D0]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#F4F6F8]">
              SafePay Hosted Checkout
            </span>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleOutcome('cancelled')}
            aria-label="Cancel card payment"
            className="p-1.5 rounded text-[#A5AFBD] hover:text-[#F4F6F8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-[#10141C] border border-white/8 flex items-center justify-between">
            <div>
              <div className="text-xs text-[#A5AFBD]">Order {orderReference}</div>
              <div className="text-xs text-[#A5AFBD] font-mono-tabular mt-0.5">
                Session {sessionId}
              </div>
            </div>
            <div className="text-lg font-bold text-[#D7FF3F] font-mono-tabular">
              {formatPKR(amountPkr)}
            </div>
          </div>

          <p className="text-xs text-[#A5AFBD] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#27E0D0] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              PCI DSS tokenised gateway. NeonFit receives only your payment status and
              transaction reference—card numbers and CVV are never sent to or stored in NeonFit
              databases.
            </span>
          </p>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleAuthorize} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#A5AFBD] mb-1.5">
                Cardholder Name
              </label>
              <input
                type="text"
                value={cardholder}
                onChange={(e) => setCardholder(e.target.value)}
                placeholder="e.g. Hamza Ahmed"
                className="w-full h-10 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A5AFBD] mb-1.5">
                Card Number ({detectedBrand})
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                className="w-full h-10 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#A5AFBD] mb-1.5">
                  Expiry (MM/YY)
                </label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="08/28"
                  className="w-full h-10 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A5AFBD] mb-1.5">
                  CVV / CVC
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  placeholder="123"
                  className="w-full h-10 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-[#D7FF3F] text-[#10141C] text-sm font-bold hover:bg-[#e5ff78] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Processing Payment...' : `Pay ${formatPKR(amountPkr)}`}
            </button>
          </form>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleOutcome('failed')}
              className="text-rose-300 hover:text-rose-200 underline"
            >
              Simulate Failed Payment
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleOutcome('cancelled')}
              className="text-[#A5AFBD] hover:text-[#F4F6F8] underline"
            >
              Cancel &amp; Return
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
