'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { CartItem, Product } from '@/types';
import { notifications } from '@mantine/notifications';
import { calculateDiscountedPrice } from '@/lib/services/quantity-discounts.service';

export interface CartItemDiscount {
  productId: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  savings: number;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  subtotal: number; // Prix sans remises quantité
  totalSavings: number; // Économies totales grâce aux remises quantité
  itemCount: number;
  discounts: CartItemDiscount[]; // Détails des remises appliquées
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'marcheducbd_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [discounts, setDiscounts] = useState<CartItemDiscount[]>([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
    }
    setIsHydrated(true);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }
    }
  }, [items, isHydrated]);

  // Calculer les remises quantité pour tous les articles
  useEffect(() => {
    const calculateDiscounts = async () => {
      const newDiscounts: CartItemDiscount[] = [];

      for (const item of items) {
        try {
          const discountResult = await calculateDiscountedPrice(
            item.product.id || '',
            item.product.category,
            item.product.price,
            item.quantity
          );

          if (discountResult) {
            newDiscounts.push({
              productId: item.product.id || '',
              originalPrice: item.product.price,
              discountedPrice: discountResult.discountedPrice,
              discountPercentage: discountResult.applicableTier?.discountPercentage || 0,
              savings: discountResult.savings,
              quantity: item.quantity,
            });
          }
        } catch (error) {
          console.error('Error calculating discount for product:', item.product.id, error);
        }
      }

      setDiscounts(newDiscounts);
    };

    if (items.length > 0) {
      calculateDiscounts();
    } else {
      setDiscounts([]);
    }
  }, [items]);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    setItems((prev) => {
      const existingItem = prev.find((item) => item.product.id === product.id);

      if (existingItem) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prev, { product, quantity }];
    });

    // Notification après la mise à jour de l'état
    notifications.show({
      id: `cart-${product.id}-${Date.now()}`, // ID unique pour éviter les doublons
      title: 'Produit ajouté',
      message: `${product.name} (x${quantity})`,
      color: 'green',
      autoClose: 2000,
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));

    notifications.show({
      id: `remove-${productId}-${Date.now()}`,
      title: 'Produit retiré',
      message: 'Le produit a été retiré du panier',
      color: 'orange',
      autoClose: 2000,
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setItems([]);

    notifications.show({
      id: `clear-${Date.now()}`,
      title: 'Panier vidé',
      message: 'Tous les produits ont été retirés du panier',
      color: 'blue',
      autoClose: 2000,
    });
  }, []);

  // Calculer le sous-total (prix sans remises quantité)
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Calculer le total avec remises quantité appliquées
  const total = items.reduce((sum, item) => {
    const discount = discounts.find((d) => d.productId === item.product.id);
    const pricePerUnit = discount ? discount.discountedPrice : item.product.price;
    return sum + pricePerUnit * item.quantity;
  }, 0);

  // Calculer les économies totales
  const totalSavings = discounts.reduce((sum, discount) => sum + discount.savings, 0);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        total,
        subtotal,
        totalSavings,
        itemCount,
        discounts,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
