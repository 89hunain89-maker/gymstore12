import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { AppView } from './Header.tsx';

interface SupportPagesProps {
  view: Extract<AppView, 'about' | 'contact' | 'shipping' | 'returns' | 'privacy' | 'terms'>;
  onNavigate: (view: AppView) => void;
}

export function SupportPages({ view, onNavigate }: SupportPagesProps) {
  const [contactSent, setContactSent] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMessage.trim()) return;
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  if (view === 'about') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8]">
          About NeonFit Gym Store
        </h1>
        <p className="text-base text-[#A5AFBD] leading-relaxed">
          NeonFit supplies strength-training, conditioning, and commercial gym equipment across
          Pakistan. Whether you are equipping a single-car garage rack setup in Islamabad or
          outfitting a multi-station training club in Karachi or Lahore, we provide clear PKR
          pricing, verified hardware specifications, and dependable nationwide delivery.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
          <div className="p-5 rounded-xl bg-[#1A2230] border border-white/8">
            <div className="text-2xl font-bold font-mono-tabular text-[#D7FF3F]">18+</div>
            <div className="mt-1 text-sm font-semibold text-[#F4F6F8]">Core Hardware SKUs</div>
            <p className="mt-1 text-xs text-[#A5AFBD]">
              From 1.8k PKR speed ropes to 245k PKR cable crossover rigs.
            </p>
          </div>
          <div className="p-5 rounded-xl bg-[#1A2230] border border-white/8">
            <div className="text-2xl font-bold font-mono-tabular text-[#27E0D0]">7</div>
            <div className="mt-1 text-sm font-semibold text-[#F4F6F8]">Provinces &amp; Territories</div>
            <p className="mt-1 text-xs text-[#A5AFBD]">
              Nationwide courier and scheduled hydraulic freight delivery.
            </p>
          </div>
          <div className="p-5 rounded-xl bg-[#1A2230] border border-white/8">
            <div className="text-2xl font-bold font-mono-tabular text-[#D7FF3F]">PKR</div>
            <div className="mt-1 text-sm font-semibold text-[#F4F6F8]">Transparent Pricing</div>
            <p className="mt-1 text-xs text-[#A5AFBD]">
              No hidden surcharges; delivery fees shown before order placement.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (view === 'contact') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8]">
          Contact &amp; Customer Support
        </h1>
        <p className="mt-2 text-sm text-[#A5AFBD]">
          Questions about gym floor planning, bulk commercial quotations, or order delivery? Reach
          our support desk directly.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <div className="p-5 rounded-xl bg-[#1A2230] border border-white/8 text-sm space-y-2">
              <div className="font-semibold text-[#F4F6F8]">Lahore Dispatch &amp; Showroom</div>
              <p className="text-[#A5AFBD]">Plot 24, Gulberg III Industrial Zone, Lahore</p>
              <p className="font-mono-tabular text-[#27E0D0]">+92 42 3578 9012</p>
              <p className="text-xs text-[#A5AFBD]">Mon–Sat · 9:00 AM to 7:00 PM PKT</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1A2230] border border-white/8 text-sm space-y-2">
              <div className="font-semibold text-[#F4F6F8]">Email Support</div>
              <p className="text-[#A5AFBD]">support@neonfit.pk</p>
              <p className="text-xs text-[#A5AFBD]">
                Include your NF-2026 order reference for faster dispatch updates.
              </p>
            </div>
          </div>

          <div className="md:col-span-7 p-6 rounded-2xl bg-[#1A2230] border border-white/8">
            {contactSent ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#D7FF3F] mx-auto" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-[#F4F6F8]">Inquiry Received</h2>
                <p className="text-sm text-[#A5AFBD]">
                  Our Pakistan support team will respond within 1 business day.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="mt-2 text-xs text-[#27E0D0] underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1.5">Your Name *</label>
                  <input
                    required
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1.5">Email or Mobile</label>
                  <input
                    type="text"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1.5">Message *</label>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full p-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 h-10 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold hover:bg-[#e5ff78]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (view === 'shipping') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8]">
          Shipping &amp; Delivery Across Pakistan
        </h1>
        <p className="text-sm text-[#A5AFBD] leading-relaxed">
          Delivery charges and transit estimates are calculated transparently in checkout before
          payment based on your city zone, total parcel weight, and equipment freight class.
        </p>

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#1A2230]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#151B26] text-xs text-[#A5AFBD]">
              <tr>
                <th className="px-5 py-3.5">Delivery Zone</th>
                <th className="px-5 py-3.5">Standard Parcel</th>
                <th className="px-5 py-3.5">Heavy Equipment Freight</th>
                <th className="px-5 py-3.5">Estimated Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-[#F4F6F8]">
              <tr>
                <td className="px-5 py-4 font-medium">
                  Zone 1: Lahore, Karachi, Islamabad, Rawalpindi
                </td>
                <td className="px-5 py-4 font-mono-tabular">
                  PKR 450+ (Free over PKR 50,000)
                </td>
                <td className="px-5 py-4 font-mono-tabular">PKR 4,500+</td>
                <td className="px-5 py-4">2–6 business days</td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium">
                  Zone 2: Faisalabad, Multan, Peshawar, Quetta, Hyderabad &amp; Punjab/Sindh
                </td>
                <td className="px-5 py-4 font-mono-tabular">PKR 650+</td>
                <td className="px-5 py-4 font-mono-tabular">PKR 7,500+</td>
                <td className="px-5 py-4">3–8 business days</td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium">
                  Zone 3: Gilgit-Baltistan, Azad Kashmir &amp; Extended Areas
                </td>
                <td className="px-5 py-4 font-mono-tabular">PKR 950+</td>
                <td className="px-5 py-4 font-mono-tabular">PKR 13,500+</td>
                <td className="px-5 py-4">5–12 business days</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-6 rounded-xl bg-[#1A2230] border border-white/8 space-y-2 text-sm text-[#A5AFBD]">
          <h2 className="font-semibold text-[#F4F6F8]">Heavy Machine Freight &amp; COD Rules</h2>
          <p>
            Selectorised cable stations, leg presses, power racks, and motorised treadmills ship via
            palletised freight. Cash on Delivery is available on standard parcels up to zone limits;
            heavy freight machinery requires secure online card payment before truck dispatch.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="px-6 h-11 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold"
        >
          Browse Equipment Catalogue
        </button>
      </section>
    );
  }

  if (view === 'returns') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#F4F6F8]">Returns &amp; Refunds</h1>
        <div className="p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-4 text-sm text-[#A5AFBD] leading-relaxed">
          <p>
            <strong className="text-[#F4F6F8]">7-Day Inspection Window:</strong> Unused standard
            accessories, bars, and dumbbells in original packaging may be returned within 7 days of
            delivery.
          </p>
          <p>
            <strong className="text-[#F4F6F8]">Damaged or Incorrect Items:</strong> Report any
            transit damage or missing hardware within 48 hours of receipt with photos to
            support@neonfit.pk. NeonFit covers return freight and replacement parts at zero cost.
          </p>
          <p>
            <strong className="text-[#F4F6F8]">Refund Processing:</strong> Card payments are
            refunded directly back to the originating card via the payment gateway within 5–7
            business days. Eligible COD refunds are issued via IBFT bank transfer.
          </p>
        </div>
      </section>
    );
  }

  if (view === 'privacy') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#F4F6F8]">Privacy Policy</h1>
        <div className="p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-4 text-sm text-[#A5AFBD] leading-relaxed">
          <p>
            NeonFit collects only the customer contact and Pakistan delivery address fields
            required to calculate courier freight, process orders, and deliver warranty support.
          </p>
          <p>
            <strong className="text-[#F4F6F8]">Zero Raw Card Storage:</strong> Online card payments
            are processed strictly through a PCI DSS-compliant hosted gateway. NeonFit never stores,
            logs, or accesses raw card numbers, CVV/CVC security codes, or PINs.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-5">
      <h1 className="font-display text-3xl font-bold text-[#F4F6F8]">Terms &amp; Conditions</h1>
      <div className="p-6 rounded-2xl bg-[#1A2230] border border-white/8 space-y-4 text-sm text-[#A5AFBD] leading-relaxed">
        <p>
          All product prices on NeonFit Gym Store are listed in Pakistani Rupees (PKR) and exclude
          calculated delivery charges until the delivery city is selected at checkout.
        </p>
        <p>
          Commercial equipment dimensions and floor load capacity should be verified by the customer
          prior to heavy freight dispatch. Orders cancelled prior to courier handover are eligible
          for full refund.
        </p>
      </div>
    </section>
  );
}
