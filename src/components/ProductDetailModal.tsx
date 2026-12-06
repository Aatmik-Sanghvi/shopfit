import { Camera, ShoppingBag } from 'lucide-react';
import Modal from '@/components/Modal';
import { CATEGORY_LABEL, formatPrice } from '@/lib/catalog';
import type { Product } from '@/types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product) => void;
  onTryOn: (product: Product) => void;
}

export default function ProductDetailModal({ product, onClose, onAddToBag, onTryOn }: ProductDetailModalProps) {
  return (
    <Modal open={product !== null} onClose={onClose} title={product?.name ?? 'Product'}>
      {product && (
        <div className="grid gap-8 p-6 md:grid-cols-2 md:p-8">
          <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-stone-200">
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-medium uppercase tracking-wider text-forest-700">
              {CATEGORY_LABEL[product.category]}
            </p>
            <h3 className="mt-2 text-3xl leading-tight text-stone-900">{product.name}</h3>
            <p className="mt-3 text-xl font-semibold text-stone-900">{formatPrice(product.priceCents)}</p>

            <p className="mt-4 flex items-center gap-2 text-sm text-stone-600">
              <span
                className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-stone-300"
                style={{ backgroundColor: product.colorHex }}
              />
              {product.colorName}
            </p>

            <p className="mt-5 leading-relaxed text-stone-600">{product.description}</p>

            <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
              <button type="button" onClick={() => onAddToBag(product)} className="btn-primary flex-1">
                <ShoppingBag className="h-4 w-4" />
                Add to bag
              </button>
              <button type="button" onClick={() => onTryOn(product)} className="btn-secondary flex-1 bg-white text-stone-900">
                <Camera className="h-4 w-4" />
                Try it on
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
