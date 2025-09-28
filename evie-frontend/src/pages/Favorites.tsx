import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import type { Favorite } from '../types';
import apiService from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import Pagination from '../components/Pagination';
import ImageWithFallback from '../components/ImageWithFallback';

const Favorites: React.FC = () => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isRemoving, setIsRemoving] = useState<number | null>(null);
  const [isAddingToCart, setIsAddingToCart] = useState<number | null>(null);
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [showError, setShowError] = useState<string | null>(null);

  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiService.getFavorites();
        setFavorites(response.results);
        setTotalPages(Math.ceil(response.count / 12));
        setTotalCount(response.count);
      } catch (error) {
        console.error('Failed to fetch favorites:', error);
        setError('Failed to load favorites. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchFavorites();
    }
  }, [currentPage, isAuthenticated]);

  const handleRemoveFromFavorites = async (productId: number) => {
    try {
      setIsRemoving(productId);
      await apiService.removeFromFavorites(productId);
      setFavorites(prev => prev.filter(fav => fav.product.id !== productId));
      setShowSuccess('Item removed from favorites!');
      setTimeout(() => setShowSuccess(null), 3000);
    } catch (error) {
      console.error('Failed to remove from favorites:', error);
      setShowError('Failed to remove from favorites. Please try again.');
      setTimeout(() => setShowError(null), 3000);
    } finally {
      setIsRemoving(null);
    }
  };

  const handleAddToCart = async (productId: number) => {
    if (!isAuthenticated) {
      setShowError('Please login to add items to cart');
      setTimeout(() => setShowError(null), 3000);
      return;
    }

    try {
      setIsAddingToCart(productId);
      await addToCart(productId);
      setShowSuccess('Item added to cart successfully!');
      setTimeout(() => setShowSuccess(null), 3000);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      setShowError('Failed to add item to cart. Please try again.');
      setTimeout(() => setShowError(null), 3000);
    } finally {
      setIsAddingToCart(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to view your favorites</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to access your favorite products.</p>
          <Link to="/login" className="btn-primary">
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ErrorMessage message={error} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Favorites</h1>
          <p className="text-gray-600 mt-2">
            {totalCount > 0 ? `${totalCount} favorite items` : 'No favorite items'}
          </p>
        </div>

        {/* Success/Error Messages */}
        {showSuccess && (
          <SuccessMessage
            message={showSuccess}
            onClose={() => setShowSuccess(null)}
            className="mb-6"
          />
        )}
        
        {showError && (
          <ErrorMessage
            message={showError}
            onClose={() => setShowError(null)}
            className="mb-6"
          />
        )}

        {favorites.length === 0 ? (
          /* Empty State */
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No favorites yet</h2>
            <p className="text-gray-600 mb-8">
              You haven't added any products to your favorites yet. Start exploring to find products you love!
            </p>
            <Link to="/products" className="btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          /* Favorites Grid */
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((favorite) => (
                <div key={favorite.id} className="group relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
                  <Link to={`/products/${favorite.product.id}`} className="block">
                    {/* Product Image */}
                    <div className="aspect-w-1 aspect-h-1 bg-gray-100 overflow-hidden">
                      <ImageWithFallback
                        src={favorite.product.image_url}
                        alt={favorite.product.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                        fallbackText="No Image"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors mb-2">
                        {favorite.product.name}
                      </h3>
                      
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg font-bold text-primary-600">
                          Ksh {parseFloat(favorite.product.price).toFixed(2)}
                        </span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {favorite.product.category_name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className={`text-xs px-2 py-1 rounded ${
                          (favorite.product.is_in_stock === 'true' || favorite.product.is_in_stock === true)
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {(favorite.product.is_in_stock === 'true' || favorite.product.is_in_stock === true) ? 'In Stock' : 'Out of Stock'}
                        </span>
                        <span className="text-xs text-gray-500">
                          Added {new Date(favorite.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </Link>

                  {/* Action Buttons */}
                  <div className="absolute top-2 right-2 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemoveFromFavorites(favorite.product.id);
                      }}
                      disabled={isRemoving === favorite.product.id}
                      className="p-2 bg-white text-red-500 hover:bg-red-50 rounded-full shadow-sm transition-colors disabled:opacity-50"
                      title="Remove from favorites"
                    >
                      {isRemoving === favorite.product.id ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Add to Cart Button */}
                  <div className="p-4 pt-0">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddToCart(favorite.product.id);
                      }}
                      disabled={isAddingToCart === favorite.product.id || !(favorite.product.is_in_stock === 'true' || favorite.product.is_in_stock === true)}
                      className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        (favorite.product.is_in_stock === 'true' || favorite.product.is_in_stock === true) && isAddingToCart !== favorite.product.id
                          ? 'bg-primary-600 hover:bg-primary-700 text-white'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {isAddingToCart === favorite.product.id ? 'Adding...' : 'Add to Cart'}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
