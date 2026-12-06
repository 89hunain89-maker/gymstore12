import { useState, type FormEvent } from 'react';
import { ArrowRight, Search, ShieldCheck, Truck, Headphones } from 'lucide-react';
import type { Category, Product } from '../types.ts';
import { ProductCard } from './ProductCard.tsx';
import type { AppView } from './Header.tsx';

interface HomePageProps {
  categories: Category[];
  products: Product[];
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onNavigate: (view: AppView) => void;
}

export function HomePage({
  categories,
  products,
  onSearchSubmit,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onNavigate,
}: HomePageProps) {
  const [heroSearch, setHeroSearch] = useState('');

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const categoryMap = new Map(categories.map((c) => [c.category_id, c]));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(heroSearch.trim());
  };

  return (
    <div>
      {/* Section 1: Hero Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14">
        <div className="bg-[#1A2230] border border-white/8 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#27E0D0]">
              Pakistan Nationwide Strength &amp; Cardio Hardware
            </p>
            <h1
              className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F6F8] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Commercial-grade gym equipment built for serious training.
            </h1>
            <p className="mt-4 text-base text-[#A5AFBD] leading-relaxed max-w-xl">
              Equip your home gym or commercial studio with Olympic barbells, selectorised strength
              machines, power racks, and cardio rigs. Transparent PKR pricing with doorstep courier
              and heavy freight delivery across Pakistan.
            </p>

            {/* Hero Search Bar */}
            <form onSubmit={handleSubmit} className="mt-7 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#A5AFBD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search barbells, power racks, treadmills..."
                  aria-label="Search gym equipment"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] placeholder:text-[#A5AFBD] focus:outline-none focus:border-[#27E0D0]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold hover:bg-[#e5ff78] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
              >
                <span>Shop Equipment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A5AFBD]">
              <span>18 Equipment Models In Catalogue</span>
              <span aria-hidden="true">·</span>
              <span>PKR Transparent Pricing</span>
              <span aria-hidden="true">·</span>
              <span>COD &amp; Hosted Card Checkout</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[460px] bg-[#10141C]">
            <img
              src="/src/assets/images/hero_gym_showroom_1796562541212.jpg"
              alt="NeonFit dark modern strength training gym with power rack and Olympic barbell"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A2230]/50 via-transparent to-transparent pointer-events-none hidden lg:block" />
          </div>
        </div>
      </section>

      {/* Section 2: Featured Categories + Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8]">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-[#A5AFBD]">
              Jump directly into strength stations, free weights, racks, or cardio gear.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="text-sm font-medium text-[#27E0D0] hover:text-[#D7FF3F] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>View Full Catalogue ({products.length})</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-14">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category_id === cat.category_id).length;
            return (
              <button
                key={cat.category_id}
                type="button"
                onClick={() => onSelectCategory(cat.category_id)}
                className="text-left p-5 rounded-xl bg-[#1A2230] border border-white/8 hover:border-[#27E0D0]/50 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
              >
                <div className="text-xs text-[#27E0D0] font-mono-tabular">{count} items</div>
                <div className="mt-1.5 text-base font-semibold text-[#F4F6F8]">
                  {cat.category_name}
                </div>
                <p className="mt-1.5 text-xs text-[#A5AFBD] line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8]">
              Best Sellers
            </h2>
            <p className="mt-1 text-sm text-[#A5AFBD]">
              Most-ordered equipment for home gyms and commercial fitness clubs across Pakistan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              category={categoryMap.get(product.category_id)}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Nationwide Trust & Delivery Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#1A2230] border border-white/8">
            <Truck className="w-5 h-5 text-[#D7FF3F]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-[#F4F6F8]">
              Nationwide Pakistan Delivery
            </h3>
            <p className="mt-2 text-sm text-[#A5AFBD] leading-relaxed">
              Courier delivery in 2–5 business days across Punjab, Sindh, ICT, and KP, plus
              dedicated hydraulic freight for racks and selectorised machines.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#1A2230] border border-white/8">
            <ShieldCheck className="w-5 h-5 text-[#27E0D0]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-[#F4F6F8]">
              Secure Checkout &amp; COD
            </h3>
            <p className="mt-2 text-sm text-[#A5AFBD] leading-relaxed">
              Pay via Cash on Delivery on eligible parcels or complete online card payments through
              our tokenised PCI DSS hosted checkout without storing card credentials.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#1A2230] border border-white/8">
            <Headphones className="w-5 h-5 text-[#D7FF3F]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-[#F4F6F8]">
              Equipment Support &amp; Warranty
            </h3>
            <p className="mt-2 text-sm text-[#A5AFBD] leading-relaxed">
              Every machine and barbell includes explicit warranty coverage, verified technical
              specifications, and responsive post-order support from Lahore &amp; Karachi hubs.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
