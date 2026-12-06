import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../types.ts';
import { ProductCard } from './ProductCard.tsx';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';
type PriceBand = 'all' | 'under-15k' | '15k-75k' | '75k-plus';

interface ShopPageProps {
  categories: Category[];
  products: Product[];
  initialSearch?: string;
  initialCategoryId?: string;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export function ShopPage({
  categories,
  products,
  initialSearch = '',
  initialCategoryId = 'all',
  onSelectProduct,
  onAddToCart,
}: ShopPageProps) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId);
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.category_id, c])),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category_id !== selectedCategory) return false;
      if (inStockOnly && p.stock_quantity <= 0) return false;
      if (priceBand === 'under-15k' && p.price_pkr >= 15000) return false;
      if (priceBand === '15k-75k' && (p.price_pkr < 15000 || p.price_pkr > 75000)) return false;
      if (priceBand === '75k-plus' && p.price_pkr <= 75000) return false;
      if (q) {
        const hay = `${p.name} ${p.SKU} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price_pkr - b.price_pkr);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price_pkr - a.price_pkr);
    else if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    return sorted;
  }, [products, search, selectedCategory, priceBand, inStockOnly, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const hasActiveFilters =
    search.trim() !== '' || selectedCategory !== 'all' || priceBand !== 'all' || inStockOnly;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8]">
            Gym Equipment Catalogue
          </h1>
          <p className="mt-1.5 text-sm text-[#A5AFBD]">
            Showing <span className="text-[#F4F6F8] font-medium tabular-nums">{filteredProducts.length}</span>{' '}
            of <span className="tabular-nums">{products.length}</span> active products · All prices in
            PKR
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#A5AFBD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU..."
              aria-label="Filter products by name or SKU"
              className="w-full sm:w-64 h-10 pl-10 pr-4 rounded-lg bg-[#1A2230] border border-white/12 text-sm text-[#F4F6F8] placeholder:text-[#A5AFBD] focus:outline-none focus:border-[#27E0D0]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-10 px-3.5 rounded-lg bg-[#1A2230] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category & Price Filters */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#D7FF3F] text-[#10141C] font-semibold'
                : 'bg-[#1A2230] text-[#A5AFBD] border border-white/8 hover:text-[#F4F6F8]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.category_id}
              type="button"
              onClick={() => setSelectedCategory(cat.category_id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.category_id
                  ? 'bg-[#D7FF3F] text-[#10141C] font-semibold'
                  : 'bg-[#1A2230] text-[#A5AFBD] border border-white/8 hover:text-[#F4F6F8]'
              }`}
            >
              {cat.category_name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#A5AFBD]">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Price:</span>
          </div>
          <select
            value={priceBand}
            onChange={(e) => setPriceBand(e.target.value as PriceBand)}
            aria-label="Filter by price range"
            className="h-9 px-3 rounded-lg bg-[#1A2230] border border-white/10 text-xs text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
          >
            <option value="all">All Prices</option>
            <option value="under-15k">Under PKR 15,000</option>
            <option value="15k-75k">PKR 15,000 – 75,000</option>
            <option value="75k-plus">Above PKR 75,000</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs text-[#A5AFBD] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 rounded accent-[#D7FF3F]"
            />
            <span>In Stock Only</span>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs text-[#27E0D0] hover:underline"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 p-12 rounded-xl bg-[#1A2230] border border-white/8 text-center">
          <h2 className="text-lg font-semibold text-[#F4F6F8]">No equipment matches those filters</h2>
          <p className="mt-2 text-sm text-[#A5AFBD]">
            Try clearing your search query or selecting a broader price range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#D7FF3F] text-[#10141C] text-sm font-semibold hover:bg-[#e5ff78] transition-colors"
          >
            Show All Equipment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              category={categoryMap.get(product.category_id)}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
