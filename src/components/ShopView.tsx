import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { CATEGORY_LABEL, CATEGORY_ORDER } from '@/lib/catalog';
import { searchProductsWithAi, type AiSearchResult } from '@/lib/search/ai';
import type { Category, Product } from '@/types';

interface ShopViewProps {
  products: Product[];
  initialQuery: string;
  onOpenProduct: (product: Product) => void;
}

type CategoryFilter = Category | 'all';
type SortOrder = 'featured' | 'price-asc' | 'price-desc';

const SORT_LABEL: Record<SortOrder, string> = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

const SEARCH_EXAMPLES = ['A beach wedding in July, under $600', 'Rainy office week, polished', 'Cold morning hike'];

export default function ShopView({ products, initialQuery, onOpenProduct }: ShopViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<SortOrder>('featured');
  const [search, setSearch] = useState<AiSearchResult>(() => ({ products, matched: [], usedAi: false }));
  const [searchingAi, setSearchingAi] = useState(false);

  const searching = submitted.trim() !== '';

  useEffect(() => {
    const trimmed = submitted.trim();
    if (!trimmed) {
      setSearch({ products, matched: [], usedAi: false });
      setSearchingAi(false);
      return;
    }

    let cancelled = false;
    setSearchingAi(true);
    searchProductsWithAi(trimmed, products).then((result) => {
      if (cancelled) return;
      setSearch(result);
      setSearchingAi(false);
    });

    return () => {
      cancelled = true;
    };
  }, [submitted, products]);

  const visible = useMemo(() => {
    const filtered = category === 'all' ? search.products : search.products.filter((product) => product.category === category);
    if (sort === 'featured') return filtered;
    const direction = sort === 'price-asc' ? 1 : -1;
    return [...filtered].sort((a, b) => (a.priceCents - b.priceCents) * direction);
  }, [search, category, sort]);

  const availableCategories = CATEGORY_ORDER.filter((cat) => products.some((product) => product.category === cat));

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(query.trim());
  };

  const clearSearch = () => {
    setQuery('');
    setSubmitted('');
  };

  return (
    <div className="animate-slide-up py-10 md:py-14">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-forest-700">The edit</p>
        <h1 className="mt-2 text-4xl text-stone-900 md:text-5xl">Shop everything</h1>
        <p className="mt-3 max-w-xl text-stone-600">
          Describe the occasion, weather, vibe or budget in your own words and we will line up the pieces that fit.
        </p>
      </div>

      <form onSubmit={handleSearch} role="search" className="mt-8">
        <label htmlFor="shop-search" className="sr-only">
          Search the shop
        </label>
        <div className="flex items-center gap-2 rounded-full border border-stone-300 bg-white p-2 pl-5 shadow-sm transition duration-200 focus-within:border-forest-600 focus-within:ring-4 focus-within:ring-forest-100">
          <Search className="h-5 w-5 shrink-0 text-stone-400" />
          <input
            id="shop-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Try "${SEARCH_EXAMPLES[0]}"`}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-500 transition duration-200 hover:bg-stone-100 hover:text-stone-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button type="submit" disabled={!query.trim() || searchingAi} className="btn-primary shrink-0">
            {searchingAi ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching
              </span>
            ) : (
              'Search'
            )}
          </button>
        </div>
      </form>

      {searching && (
        <p className="mt-4 text-sm text-stone-600" aria-live="polite">
          {searchingAi ? (
            'Searching the catalog with AI…'
          ) : (
            <>
              {search.products.length > 0 && search.matched.length > 0 && (
                <>
                  Looking for <span className="font-medium text-stone-900">{search.matched.join(', ')}</span>.{' '}
                </>
              )}
              {search.products.length} {search.products.length === 1 ? 'piece' : 'pieces'} found.
            </>
          )}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Filter by category">
          {(['all', ...availableCategories] as CategoryFilter[]).map((option) => {
            const active = category === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(option)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition duration-200 ${
                  active
                    ? 'bg-forest-800 text-white shadow-sm'
                    : 'border border-stone-300 bg-white text-stone-700 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {option === 'all' ? 'All' : CATEGORY_LABEL[option]}
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-3 self-end text-sm text-stone-600 md:self-auto">
          <span className="whitespace-nowrap">Sort by</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOrder)}
            className="field !w-auto !py-2.5 !pr-9"
          >
            {(Object.keys(SORT_LABEL) as SortOrder[]).map((option) => (
              <option key={option} value={option}>
                {SORT_LABEL[option]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-stone-500">
            {searching ? 'Nothing matches that yet. Try a shorter description or a different budget.' : 'Nothing in this category yet.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
          ))}
        </div>
      )}
    </div>
  );
}
