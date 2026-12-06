import { useCallback, useMemo, useState } from 'react';
import type { Product } from '@/types';

export interface CartLine {
  product: Product;
  quantity: number;
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  const add = useCallback((products: Product[]) => {
    setLines((previous) => {
      const next = [...previous];
      for (const product of products) {
        const index = next.findIndex((line) => line.product.id === product.id);
        if (index >= 0) {
          next[index] = { ...next[index], quantity: next[index].quantity + 1 };
        } else {
          next.push({ product, quantity: 1 });
        }
      }
      return next;
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((previous) =>
      quantity <= 0
        ? previous.filter((line) => line.product.id !== productId)
        : previous.map((line) => (line.product.id === productId ? { ...line, quantity } : line)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  return useMemo(() => {
    const count = lines.reduce((total, line) => total + line.quantity, 0);
    const subtotalCents = lines.reduce((total, line) => total + line.quantity * line.product.priceCents, 0);
    return { lines, count, subtotalCents, add, setQuantity, clear };
  }, [lines, add, setQuantity, clear]);
}
