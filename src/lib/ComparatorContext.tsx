'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { Product } from '@/types';

interface ComparatorContextType {
  compareList: Product[];
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isInCompare: (productId: string) => boolean;
}

const ComparatorContext = createContext<ComparatorContextType | undefined>(undefined);

export function ComparatorProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<Product[]>([]);

  const addToCompare = (product: Product) => {
    if (compareList.length >= 3) {
      alert('Vous pouvez comparer maximum 3 produits');
      return;
    }

    if (compareList.find((p) => p.id === product.id)) {
      alert('Ce produit est déjà dans la liste de comparaison');
      return;
    }

    setCompareList([...compareList, product]);
  };

  const removeFromCompare = (productId: string) => {
    setCompareList(compareList.filter((p) => p.id !== productId));
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  const isInCompare = (productId: string) => {
    return compareList.some((p) => p.id === productId);
  };

  return (
    <ComparatorContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </ComparatorContext.Provider>
  );
}

export function useComparator() {
  const context = useContext(ComparatorContext);
  if (context === undefined) {
    throw new Error('useComparator must be used within a ComparatorProvider');
  }
  return context;
}
