import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Favorite } from '../types';
import apiService from '../services/api';
import { useAuth } from './AuthContext';

interface FavoritesContextType {
  favorites: Favorite[];
  favoriteIds: Set<number>;
  favoritesCount: number;
  isLoading: boolean;
  addToFavorites: (productId: number) => Promise<void>;
  removeFromFavorites: (productId: number) => Promise<void>;
  isFavorite: (productId: number) => boolean;
  refreshFavorites: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  // Create a set of favorite product IDs for quick lookup
  const favoriteIds = new Set(favorites.map(fav => fav.product.id));
  const favoritesCount = favorites.length;

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavorites([]);
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiService.getFavorites();
      setFavorites(response.results);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
      setFavorites([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchFavorites();
  }, [isAuthenticated, fetchFavorites]);

  const addToFavorites = async (productId: number) => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to add favorites');
    }

    try {
      await apiService.addToFavorites(productId);
      await fetchFavorites(); // Refresh favorites after adding
    } catch (error) {
      console.error('Failed to add to favorites:', error);
      throw error;
    }
  };

  const removeFromFavorites = async (productId: number) => {
    if (!isAuthenticated) {
      throw new Error('You must be logged in to remove favorites');
    }

    try {
      await apiService.removeFromFavorites(productId);
      await fetchFavorites(); // Refresh favorites after removing
    } catch (error) {
      console.error('Failed to remove from favorites:', error);
      throw error;
    }
  };

  const isFavorite = (productId: number): boolean => {
    return favoriteIds.has(productId);
  };

  const refreshFavorites = async () => {
    await fetchFavorites();
  };

  const value: FavoritesContextType = {
    favorites,
    favoriteIds,
    favoritesCount,
    isLoading,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    refreshFavorites,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};
