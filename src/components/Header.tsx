import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

export type AppView =
  | 'home'
  | 'shop'
  | 'product'
  | 'checkout'
  | 'confirmation'
  | 'track'
  | 'admin'
  | 'about'
  | 'contact'
  | 'shipping'
  | 'returns'
  | 'privacy'
  | 'terms';

interface HeaderProps {
  currentView: AppView;
  cartCount: number;
  onNavigate: (view: AppView) => void;
  onOpenCart: () => void;
}

export function Header({ currentView, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  const [promoVisible, setPromoVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; view: AppView }[] = [
    { label: 'Home', view: 'home' },
    { label: 'Shop', view: 'shop' },
    { label: 'Delivery', view: 'shipping' },
    { label: 'Track Order', view: 'track' },
    { label: 'Admin', view: 'admin' },
  ];

  const handleNav = (view: AppView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <div className="sticky top-0 z-40">
      {promoVisible && (
        <div className="bg-[#151B26] border-b border-white/8 text-xs text-[#A5AFBD] h-9 px-4 flex items-center justify-center relative">
          <p className="truncate max-w-[calc(100%-3rem)] text-center">
            Free standard courier delivery over{' '}
            <span className="text-[#D7FF3F] font-medium tabular-nums">PKR 50,000</span> in Lahore,
            Karachi &amp; Islamabad
          </p>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Dismiss shipping announcement"
            className="absolute right-3 p-1.5 text-[#A5AFBD] hover:text-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0] rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#10141C]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl font-bold tracking-tight text-[#F4F6F8] hover:text-[#D7FF3F] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0] rounded px-1"
          >
            NEONFIT
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active =
                currentView === item.view ||
                (item.view === 'shop' && currentView === 'product');
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0] rounded-t ${
                    active
                      ? 'text-[#D7FF3F] border-[#D7FF3F]'
                      : 'text-[#A5AFBD] border-transparent hover:text-[#F4F6F8] hover:border-white/25'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Cart) + Mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold hover:bg-[#e3ff70] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="font-mono-tabular text-xs font-bold">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2.5 rounded-lg text-[#F4F6F8] bg-[#1A2230] border border-white/10 hover:border-[#27E0D0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-white/10 bg-[#1A2230] px-4 py-3 flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = currentView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#10141C] text-[#D7FF3F]'
                      : 'text-[#F4F6F8] hover:bg-[#10141C]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>
    </div>
  );
}
