import { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, Shield, Truck } from 'lucide-react';
import type { Category, Product } from '../types.ts';
import { formatPKR } from '../utils/format.ts';
import { ProductCard } from './ProductCard.tsx';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductDetailPageProps {
  product: Product;
  category?: Category;
  relatedProducts: Product[];
  categories: Category[];
  onBackToShop: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (productId: string, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  category,
  relatedProducts,
  categories,
  onBackToShop,
  onSelectProduct,
  onAddToCart,
}: ProductDetailPageProps) {
  const [galleryView, setGalleryView] = useState<'photo' | 'blueprint' | 'freight'>('photo');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock_quantity <= 0;
  const maxQty = Math.max(1, product.stock_quantity);
  const categoryMap = new Map(categories.map((c) => [c.category_id, c]));

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart(product.product_id, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm text-[#A5AFBD] hover:text-[#27E0D0] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Catalogue</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Sticky Multi-View Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#1A2230] border border-white/10">
            {galleryView === 'freight' ? (
              <div className="w-full h-full p-8 flex flex-col justify-between bg-[#151B26]">
                <div>
                  <p className="text-xs text-[#27E0D0] font-medium">
                    Shipping &amp; Freight Profile
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#F4F6F8]">
                    {product.freight_class === 'heavy'
                      ? 'Commercial Hydraulic Freight'
                      : 'Standard Pakistan Courier Parcel'}
                  </h3>
                  <p className="mt-2 text-sm text-[#A5AFBD] max-w-lg leading-relaxed">
                    {product.freight_class === 'heavy'
                      ? 'Dispatched on palletised heavy freight across Lahore, Karachi, Islamabad, and major regional hubs. Ground-floor offloading included; installation guidance provided.'
                      : 'Packaged in reinforced protective cartons for nationwide courier delivery via TCS / Leopards / Trax with doorstep tracking.'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10">
                  <div>
                    <div className="text-xs text-[#A5AFBD]">Dispatch Weight</div>
                    <div className="mt-1 text-lg font-semibold text-[#F4F6F8] font-mono-tabular">
                      {product.weight_kg} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#A5AFBD]">COD Eligible</div>
                    <div className="mt-1 text-lg font-semibold text-[#F4F6F8]">
                      {product.cod_eligible ? 'Yes' : 'Card Only'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#A5AFBD]">SKU Reference</div>
                    <div className="mt-1 text-sm font-semibold text-[#D7FF3F] font-mono-tabular">
                      {product.SKU}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <ProductVisual
                src={product.images[0]}
                alt={product.name}
                variant={product.visual_variant}
                mode={galleryView}
                className="w-full h-full"
              />
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setGalleryView('photo')}
              className={`p-3 rounded-xl text-left border transition-colors ${
                galleryView === 'photo'
                  ? 'bg-[#1A2230] border-[#D7FF3F] text-[#F4F6F8]'
                  : 'bg-[#151B26] border-white/8 text-[#A5AFBD] hover:text-[#F4F6F8]'
              }`}
            >
              <div className="text-xs font-semibold">Studio View</div>
              <div className="text-[11px] text-[#A5AFBD] mt-0.5">Equipment finish</div>
            </button>
            <button
              type="button"
              onClick={() => setGalleryView('blueprint')}
              className={`p-3 rounded-xl text-left border transition-colors ${
                galleryView === 'blueprint'
                  ? 'bg-[#1A2230] border-[#D7FF3F] text-[#F4F6F8]'
                  : 'bg-[#151B26] border-white/8 text-[#A5AFBD] hover:text-[#F4F6F8]'
              }`}
            >
              <div className="text-xs font-semibold">Technical Schematic</div>
              <div className="text-[11px] text-[#A5AFBD] mt-0.5">Frame geometry</div>
            </button>
            <button
              type="button"
              onClick={() => setGalleryView('freight')}
              className={`p-3 rounded-xl text-left border transition-colors ${
                galleryView === 'freight'
                  ? 'bg-[#1A2230] border-[#D7FF3F] text-[#F4F6F8]'
                  : 'bg-[#151B26] border-white/8 text-[#A5AFBD] hover:text-[#F4F6F8]'
              }`}
            >
              <div className="text-xs font-semibold">Freight &amp; Weight</div>
              <div className="text-[11px] text-[#A5AFBD] mt-0.5">
                {product.weight_kg} kg · {product.freight_class}
              </div>
            </button>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-[#1A2230] border border-white/8 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5AFBD]">
            <span>{category?.category_name || 'Equipment'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{product.SKU}</span>
            <span aria-hidden="true">·</span>
            <span className={outOfStock ? 'text-rose-400 font-medium' : 'text-[#27E0D0] font-medium'}>
              {outOfStock ? 'Out of Stock' : `${product.stock_quantity} units available`}
            </span>
          </div>

          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8]">
            {product.name}
          </h1>

          <div className="mt-4 text-2xl sm:text-3xl font-bold text-[#D7FF3F] font-mono-tabular">
            {formatPKR(product.price_pkr)}
          </div>

          <p className="mt-4 text-sm sm:text-base text-[#A5AFBD] leading-relaxed">
            {product.description}
          </p>

          {/* Quantity + Add to Cart */}
          <div className="mt-6 pt-6 border-t border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-[#F4F6F8]">Quantity</span>
              <div className="inline-flex items-center rounded-lg bg-[#10141C] border border-white/12">
                <button
                  type="button"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#F4F6F8] hover:text-[#D7FF3F] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold font-mono-tabular text-[#F4F6F8]">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= maxQty || outOfStock}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#F4F6F8] hover:text-[#D7FF3F] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className="w-full h-12 rounded-xl bg-[#D7FF3F] text-[#10141C] text-sm font-bold hover:bg-[#e5ff78] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Added to Cart</span>
                </>
              ) : outOfStock ? (
                <span>Currently Out of Stock</span>
              ) : (
                <span>
                  Add to Cart · {formatPKR(product.price_pkr * quantity)}
                </span>
              )}
            </button>
          </div>

          {/* Delivery & Warranty Highlights */}
          <div className="mt-6 pt-6 border-t border-white/10 space-y-3 text-xs text-[#A5AFBD]">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#27E0D0] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="text-[#F4F6F8] font-medium">
                  {product.freight_class === 'heavy'
                    ? 'Heavy Equipment Freight Required: '
                    : 'Standard Nationwide Courier: '}
                </span>
                {product.freight_class === 'heavy'
                  ? 'Delivered via dedicated freight carrier across Pakistan. Online card payment required for heavy machinery dispatch.'
                  : 'Eligible for Cash on Delivery and express courier across Pakistan.'}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-[#D7FF3F] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="text-[#F4F6F8] font-medium">Warranty: </span>
                {product.warranty}
              </div>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="mt-7 pt-6 border-t border-white/10">
            <h2 className="text-sm font-semibold text-[#F4F6F8] mb-3">
              Technical Specifications
            </h2>
            <dl className="divide-y divide-white/8 text-sm">
              {Object.entries(product.specifications).map(([key, val]) => (
                <div key={key} className="py-2.5 flex items-start justify-between gap-4">
                  <dt className="text-[#A5AFBD]">{key}</dt>
                  <dd className="text-[#F4F6F8] font-medium text-right">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 pt-12 border-t border-white/10">
          <h2 className="font-display text-2xl font-bold text-[#F4F6F8] mb-6">
            Related Equipment
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.product_id}
                product={rel}
                category={categoryMap.get(rel.category_id)}
                onSelectProduct={onSelectProduct}
                onAddToCart={(pid) => onAddToCart(pid, 1)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
