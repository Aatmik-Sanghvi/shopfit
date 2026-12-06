import { useCallback, useEffect, useState } from 'react';
import { fetchProducts } from '@/lib/products';
import type { Product } from '@/types';

export type CatalogState =
  | { status: 'loading' }
  | { status: 'ready'; products: Product[] }
  | { status: 'error' };

export function useProducts() {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });

  const load = useCallback(() => {
    setState({ status: 'loading' });
    fetchProducts()
      .then((products) => setState({ status: 'ready', products }))
      .catch(() => setState({ status: 'error' }));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { state, retry: load };
}
