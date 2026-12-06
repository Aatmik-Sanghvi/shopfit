import { CATEGORY_LABEL, formatPrice } from '@/lib/catalog';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(product)}
      className="group flex flex-col rounded-2xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest-100"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-stone-200">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-stone-700">
          {CATEGORY_LABEL[product.category]}
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium text-stone-900">{product.name}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-stone-300"
              style={{ backgroundColor: product.colorHex }}
            />
            {product.colorName}
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-stone-900">{formatPrice(product.priceCents)}</span>
      </div>
    </button>
  );
}
