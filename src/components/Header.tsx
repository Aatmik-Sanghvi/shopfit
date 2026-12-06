import { Home, Shirt, ShoppingBag, Store, type LucideIcon } from 'lucide-react';
import type { View } from '@/types';

interface HeaderProps {
  view: View;
  cartCount: number;
  onNavigate: (view: View) => void;
  onOpenCart: () => void;
}

const NAV: { view: View; label: string; icon: LucideIcon }[] = [
  { view: 'home', label: 'Home', icon: Home },
  { view: 'shop', label: 'Shop', icon: Store },
];

function navClass(active: boolean): string {
  return `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition duration-200 ${
    active ? 'bg-forest-800 text-white' : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
  }`;
}

export default function Header({ view, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 rounded-lg text-forest-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest-100"
        >
          <Shirt className="h-6 w-6" />
          <span className="font-display text-xl font-semibold tracking-tight text-stone-900">Shopit</span>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map(({ view: target, label, icon: Icon }) => (
            <button key={target} type="button" onClick={() => onNavigate(target)} className={navClass(view === target)}>
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Open bag, ${cartCount} items`}
          className="btn-secondary relative !px-4"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Bag</span>
          {cartCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-xs font-semibold text-stone-900 animate-scale-in">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      <nav className="flex border-t border-stone-200/80 md:hidden" aria-label="Mobile">
        {NAV.map(({ view: target, label, icon: Icon }) => (
          <button
            key={target}
            type="button"
            onClick={() => onNavigate(target)}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
              view === target ? 'text-forest-800' : 'text-stone-500'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
