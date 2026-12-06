import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import CartDrawer from '@/components/CartDrawer';
import Header from '@/components/Header';
import HomeView from '@/components/HomeView';
import ProductDetailModal from '@/components/ProductDetailModal';
import ShopView from '@/components/ShopView';
import TryOnModal from '@/components/TryOnModal';
import { useCart } from '@/hooks/useCart';
import { useProducts } from '@/hooks/useProducts';
import type { Product, View } from '@/types';

interface TryOnSession {
  title: string;
  items: Product[];
}

export default function App() {
  const [view, setView] = useState<View>('home');
  const [shopQuery, setShopQuery] = useState('');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [tryOn, setTryOn] = useState<TryOnSession | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const { state, retry } = useProducts();
  const cart = useCart();

  const navigate = (next: View, query = '') => {
    setView(next);
    setShopQuery(query);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <Header view={view} cartCount={cart.count} onNavigate={(next) => navigate(next)} onOpenCart={() => setCartOpen(true)} />

      <main className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        {state.status === 'loading' && (
          <div className="flex items-center justify-center gap-3 py-32 text-sm text-stone-600">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
            Loading the edit...
          </div>
        )}

        {state.status === 'error' && (
          <div className="flex flex-col items-center py-32 text-center">
            <p className="text-2xl text-stone-900">We could not load the catalog right now.</p>
            <p className="mt-2 text-sm text-stone-600">Check your connection and try again.</p>
            <button type="button" onClick={retry} className="btn-primary mt-6">
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {state.status === 'ready' && (
          <div key={`${view}-${shopQuery}`}>
            {view === 'home' && (
              <HomeView
                products={state.products}
                onOpenProduct={setDetailProduct}
                onSearch={(query) => navigate('shop', query)}
                onBrowseShop={() => navigate('shop')}
              />
            )}
            {view === 'shop' && (
              <ShopView products={state.products} initialQuery={shopQuery} onOpenProduct={setDetailProduct} />
            )}
          </div>
        )}
      </main>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lines={cart.lines}
        subtotalCents={cart.subtotalCents}
        onQuantityChange={cart.setQuantity}
        onOrderPlaced={cart.clear}
      />

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToBag={(product) => {
          cart.add([product]);
          setDetailProduct(null);
          setCartOpen(true);
        }}
        onTryOn={(product) => {
          setDetailProduct(null);
          setTryOn({ title: product.name, items: [product] });
        }}
      />

      {tryOn && <TryOnModal title={tryOn.title} items={tryOn.items} onClose={() => setTryOn(null)} />}
    </div>
  );
}
