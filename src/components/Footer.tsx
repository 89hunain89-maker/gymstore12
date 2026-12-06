import type { AppView } from './Header.tsx';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0C0F16] border-t border-white/10 text-[#A5AFBD] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <span className="font-display text-xl font-bold text-[#F4F6F8] tracking-tight">
              NEONFIT
            </span>
            <p className="mt-3 text-sm leading-relaxed text-[#A5AFBD]">
              Commercial strength machines, Olympic barbells, benches, and cardio hardware
              delivered nationwide across Pakistan with transparent PKR pricing.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F4F6F8] mb-4">Equipment</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Full Catalogue
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('track')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Track an Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F4F6F8] mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  About NeonFit
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Contact &amp; Support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shipping')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Shipping &amp; Delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('returns')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Returns &amp; Refunds
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F4F6F8] mb-4">Policies &amp; Payments</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#27E0D0] transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#A5AFBD] leading-relaxed">
              Cash on Delivery (standard parcels) · PCI DSS Hosted Card Checkout · All prices in PKR.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A5AFBD]">
          <p>© 2026 NeonFit Gym Store Pakistan. All rights reserved.</p>
          <p>Lahore Dispatch Hub · Karachi Coastal Depot · Islamabad Fulfillment</p>
        </div>
      </div>
    </footer>
  );
}
