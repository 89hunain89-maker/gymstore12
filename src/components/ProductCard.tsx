import { Plus } from 'lucide-react';
import type { Category, Product } from '../types.ts';
import { formatPKR } from '../utils/format.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductCardProps {
  product: Product;
  category?: Category;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export function ProductCard({
  product,
  category,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
  const outOfStock = product.stock_quantity <= 0;
  const stockLabel = outOfStock
    ? 'Out of Stock'
    : product.stock_quantity <= 4
      ? `Low Stock (${product.stock_quantity})`
      : 'In Stock';

  return (
    <article className="group bg-[#1A2230] border border-white/8 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#27E0D0]/40">
      <button
        type="button"
        onClick={() => onSelectProduct(product.product_id)}
        className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0]"
      >
        <div className="aspect-[4/3] w-full bg-[#151B26] overflow-hidden relative">
          <ProductVisual
            src={product.images[0]}
            alt={product.name}
            variant={product.visual_variant}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10141C]/70 via-transparent to-transparent pointer-events-none" />
        </div>
      </button>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs text-[#A5AFBD] truncate">
          <span className="truncate">{category?.category_name || 'Equipment'}</span>
          <span aria-hidden="true">·</span>
          <span className={outOfStock ? 'text-rose-400' : 'text-[#27E0D0]'}>{stockLabel}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product.product_id)}
          className="mt-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0] rounded"
        >
          <h3 className="text-base font-semibold text-[#F4F6F8] group-hover:text-[#D7FF3F] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-[#A5AFBD] line-clamp-2 leading-relaxed flex-1">
          {product.description}
        </p>

        <div className="mt-5 pt-4 border-t border-white/8 flex items-center justify-between gap-3">
          <div>
            <div className="text-[15px] font-semibold text-[#D7FF3F] font-mono-tabular">
              {formatPKR(product.price_pkr)}
            </div>
            <div className="text-[11px] text-[#A5AFBD] mt-0.5">
              {product.freight_class === 'heavy' ? 'Heavy Freight' : 'Standard Courier'}
            </div>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product.product_id)}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27E0D0] disabled:opacity-40 disabled:cursor-not-allowed bg-[#D7FF3F] text-[#10141C] hover:bg-[#e5ff78]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
