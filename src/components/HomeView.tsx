import { useState, type FormEvent } from 'react';
import { ArrowRight, Camera, MessageSquare, Search, Sparkles, Wand2 } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

interface HomeViewProps {
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onSearch: (query: string) => void;
  onBrowseShop: () => void;
}

const SEARCH_IDEAS = [
  'A beach wedding in July, under $600',
  'Rainy office week, polished but practical',
  'Weekend hike with a cold morning',
  'Date night, minimal and under $500',
];

const STEPS = [
  {
    icon: MessageSquare,
    title: 'Describe the plan',
    body: 'Say where you are going, the weather, your style or your budget, in your own words.',
  },
  {
    icon: Wand2,
    title: 'See the right pieces',
    body: 'Shopit ranks the shop around your plan, so the results suit the occasion and your budget.',
  },
  {
    icon: Camera,
    title: 'Try it on your photo',
    body: 'Upload a picture of yourself to preview colours and placement before you buy.',
  },
];

export default function HomeView({ products, onOpenProduct, onSearch, onBrowseShop }: HomeViewProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onSearch(trimmed);
  };

  return (
    <div className="animate-slide-up">
      <section className="grid items-center gap-12 pb-16 pt-10 md:grid-cols-2 md:gap-16 md:pb-24 md:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-medium text-forest-800">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Search by plan, not by product name
          </span>
          <h1 className="mt-6 text-5xl leading-[1.05] text-stone-900 md:text-6xl">
            Tell us the plan.
            <span className="block text-forest-700">We will find the pieces.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-stone-600 md:text-lg">
            Describe an occasion in plain language. Shopit lines up pieces for the weather, your vibe and your budget,
            ready to wear together.
          </p>

          <form onSubmit={handleSubmit} role="search" className="mt-8">
            <label htmlFor="home-search" className="sr-only">
              Describe your plans
            </label>
            <div className="flex items-center gap-2 rounded-full border border-stone-300 bg-white p-2 pl-5 shadow-sm transition duration-200 focus-within:border-forest-600 focus-within:ring-4 focus-within:ring-forest-100">
              <Search className="h-5 w-5 shrink-0 text-stone-400" />
              <input
                id="home-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="A weekend in Lisbon, warm days, under $800"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              <button type="submit" disabled={!query.trim()} className="btn-primary shrink-0">
                Search the edit
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap gap-2">
            {SEARCH_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => onSearch(idea)}
                className="rounded-full border border-stone-200 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-stone-700 transition duration-200 hover:-translate-y-0.5 hover:border-forest-300 hover:text-forest-800"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-stone-200 shadow-xl">
            <img
              src="https://images.pexels.com/photos/7324664/pexels-photo-7324664.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="A woman in a crisp white shirt, blue skirt, sun hat and sunglasses standing on a city street"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-lg md:-left-8 md:right-auto md:w-72">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-800">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-stone-900">Summer city weekend</p>
              <p className="text-xs text-stone-500">Warm weather, under $500</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-3 md:gap-12">
          {STEPS.map(({ icon: Icon, title, body }, index) => (
            <div key={title} className="flex gap-4 md:flex-col md:gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-800 text-white">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Step {index + 1}</p>
                <h3 className="mt-1 text-xl text-stone-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl text-stone-900 md:text-4xl">Featured pieces</h2>
            <p className="mt-2 text-stone-600">A few favourites from the current edit.</p>
          </div>
          <button type="button" onClick={onBrowseShop} className="btn-secondary self-start sm:self-auto">
            View the full edit
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-6">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
          ))}
        </div>
      </section>
    </div>
  );
}
