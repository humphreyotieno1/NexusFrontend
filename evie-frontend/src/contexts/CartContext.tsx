import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { CartItem, PaginatedResponse } from '../types';
import apiService from '../services/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  isLoading: boolean;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateCartItem: (itemId: number, quantity: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  moveToFavorites: (itemId: number) => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshCartSummary: () => Promise<void>;
  forceRefreshCart: () => Promise<void>;
  fetchCartPage: (page: number, pageSize?: number) => Promise<PaginatedResponse<CartItem>>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated, user } = useAuth();

  const cartCount = Array.isArray(cartItems) ? cartItems.reduce((total, item) => total + item.quantity, 0) : 0;
  const cartTotal = Array.isArray(cartItems) ? cartItems.reduce((total, item) => total + parseFloat(item.total_price), 0) : 0;

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }

    try {
      setIsLoading(true);
      console.log('Fetching cart...');
      console.log('User authenticated:', isAuthenticated);
      
      // Try both methods to see which one works
      let items;
      try {
        console.log('Trying getCart() method...');
        const response = await apiService.getCart();
        console.log('getCart() result:', response);
        items = response.results; // Extract items from paginated response
      } catch (error) {
        console.log('getCart() failed, trying getCartByUser()...');
        console.log('User ID:', user?.id);
        items = await apiService.getCartByUser(user?.id);
        console.log('getCartByUser() result:', items);
      }
      
      console.log('Cart items received:', items);
      // Ensure items is always an array
      const cartItemsArray = Array.isArray(items) ? items : [];
      console.log('Setting cart items:', cartItemsArray);
      setCartItems(cartItemsArray);
      console.log('Cart items state updated');
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      // Set empty array on error to prevent crashes
      setCartItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated, fetchCart]);

  const addToCart = async (productId: number, quantity: number = 1) => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to add items to cart');
    }

    try {
      console.log('Adding to cart:', { productId, quantity });
      const result = await apiService.addToCart(productId, quantity);
      console.log('Add to cart result:', result);
      // Add a small delay to ensure backend has processed the change
      await new Promise(resolve => setTimeout(resolve, 100));
      await fetchCart(); // Refresh cart after adding
      console.log('Cart refreshed after adding');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error;
    }
  };

  const updateCartItem = async (itemId: number, quantity: number) => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to update cart');
    }

    try {
      console.log('Updating cart item quantity:', { itemId, quantity });
      // Use the quick quantity endpoint for better performance
      await apiService.updateCartItemQuantity(itemId, quantity);
      console.log('Quantity updated successfully');
      // Add a small delay to ensure backend has processed the change
      await new Promise(resolve => setTimeout(resolve, 100));
      await fetchCart(); // Refresh cart after updating
      console.log('Cart refreshed after quantity update');
    } catch (error) {
      console.error('Failed to update cart item:', error);
      throw error;
    }
  };

  const removeFromCart = async (itemId: number) => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to remove from cart');
    }

    try {
      console.log('Removing cart item:', itemId);
      await apiService.removeCartItem(itemId);
      console.log('Item removed successfully');
      // Add a small delay to ensure backend has processed the change
      await new Promise(resolve => setTimeout(resolve, 100));
      await fetchCart(); // Refresh cart after removing
      console.log('Cart refreshed after removal');
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to clear cart');
    }

    try {
      await apiService.clearCart();
      setCartItems([]);
    } catch (error) {
      console.error('Failed to clear cart:', error);
      throw error;
    }
  };

  const moveToFavorites = async (itemId: number) => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to move to favorites');
    }

    try {
      await apiService.moveToFavorites(itemId);
      await fetchCart(); // Refresh cart after moving
    } catch (error) {
      console.error('Failed to move to favorites:', error);
      throw error;
    }
  };

  const refreshCart = async () => {
    await fetchCart();
  };

  const refreshCartSummary = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }

    try {
      const summary = await apiService.getCartSummary();
      // Update cart items with summary data if available
      if (summary && summary.items) {
        setCartItems(Array.isArray(summary.items) ? summary.items : []);
      }
    } catch (error) {
      console.error('Failed to fetch cart summary:', error);
      // Fallback to full cart fetch
      await fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  const forceRefreshCart = useCallback(async () => {
    console.log('Force refreshing cart...');
    await fetchCart();
  }, [fetchCart]);

  const fetchCartPage = useCallback(async (page: number, pageSize: number = 10): Promise<PaginatedResponse<CartItem>> => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to fetch cart');
    }

    try {
      console.log('Fetching cart page:', { page, pageSize });
      const response = await apiService.getCart(page, pageSize);
      console.log('Cart page response:', response);
      return response;
    } catch (error) {
      console.error('Failed to fetch cart page:', error);
      throw error;
    }
  }, [isAuthenticated]);

  const value: CartContextType = {
    cartItems: Array.isArray(cartItems) ? cartItems : [],
    cartCount,
    cartTotal,
    isLoading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    moveToFavorites,
    refreshCart,
    refreshCartSummary,
    forceRefreshCart,
    fetchCartPage,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
