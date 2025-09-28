import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Heart, 
  ArrowLeft,
  Package,
  CreditCard,
  Truck,
  RefreshCw,
  ChevronRight
} from 'lucide-react';
import type { CartItem } from '../types';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import ImageWithFallback from '../components/ImageWithFallback';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    cartCount, 
    cartTotal, 
    isLoading, 
    updateCartItem, 
    removeFromCart, 
    clearCart, 
    moveToFavorites,
    forceRefreshCart,
    fetchCartPage 
  } = useCart();
  
  const [isUpdating, setIsUpdating] = useState<number | null>(null);
  const [isRemoving, setIsRemoving] = useState<number | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [isMovingToFavorites, setIsMovingToFavorites] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5); // Items per page
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [paginatedCartItems, setPaginatedCartItems] = useState<CartItem[]>([]);
  const [isLoadingPage, setIsLoadingPage] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Fetch paginated cart items
  const fetchPaginatedCart = async (page: number) => {
    try {
      setIsLoadingPage(true);
      setError(null);
      const response = await fetchCartPage(page, pageSize);
      setPaginatedCartItems(response.results);
      setTotalPages(Math.ceil(response.count / pageSize));
      setTotalItems(response.count);
      setCurrentPage(page);
    } catch (error: any) {
      console.error('Failed to fetch cart page:', error);
      setError('Failed to load cart items');
    } finally {
      setIsLoadingPage(false);
    }
  };

  // Load cart page on mount and when page changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchPaginatedCart(currentPage);
    }
  }, [isAuthenticated, currentPage]);

  const handleQuantityChange = async (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    try {
      setIsUpdating(itemId);
      setError(null);
      await updateCartItem(itemId, newQuantity);
      setSuccess('Cart updated successfully');
      setTimeout(() => setSuccess(null), 3000);
      // Refresh current page
      await fetchPaginatedCart(currentPage);
    } catch (error: any) {
      console.error('Failed to update cart item:', error);
      setError(error.response?.data?.detail || 'Failed to update cart item');
    } finally {
      setIsUpdating(null);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!window.confirm('Are you sure you want to remove this item from your cart?')) {
      return;
    }

    try {
      setIsRemoving(itemId);
      setError(null);
      await removeFromCart(itemId);
      setSuccess('Item removed from cart');
      setTimeout(() => setSuccess(null), 3000);
      // Refresh current page
      await fetchPaginatedCart(currentPage);
    } catch (error: any) {
      console.error('Failed to remove cart item:', error);
      setError(error.response?.data?.detail || 'Failed to remove cart item');
    } finally {
      setIsRemoving(null);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your entire cart?')) {
      return;
    }

    try {
      setIsClearing(true);
      setError(null);
      await clearCart();
      setSuccess('Cart cleared successfully');
      setTimeout(() => setSuccess(null), 3000);
      // Reset pagination and refresh
      setCurrentPage(1);
      await fetchPaginatedCart(1);
    } catch (error: any) {
      console.error('Failed to clear cart:', error);
      setError(error.response?.data?.detail || 'Failed to clear cart');
    } finally {
      setIsClearing(false);
    }
  };

  const handleMoveToFavorites = async (itemId: number) => {
    try {
      setIsMovingToFavorites(itemId);
      setError(null);
      await moveToFavorites(itemId);
      setSuccess('Item moved to favorites');
      setTimeout(() => setSuccess(null), 3000);
      // Refresh current page
      await fetchPaginatedCart(currentPage);
    } catch (error: any) {
      console.error('Failed to move to favorites:', error);
      setError(error.response?.data?.detail || 'Failed to move to favorites');
    } finally {
      setIsMovingToFavorites(null);
    }
  };

  const handleCheckout = () => {
    if (totalItems === 0) {
      setError('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isLoading && paginatedCartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
              <p className="text-gray-600 mt-2">
                {totalItems > 0 ? `${totalItems} item(s) in your cart` : 'Your cart is empty'}
              </p>
              {totalItems > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  Showing {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, totalItems)} of {totalItems} items
                </p>
              )}
            </div>
          </div>
          
          {totalItems > 0 && (
            <div className="flex items-center space-x-3">
              <button
                onClick={forceRefreshCart}
                disabled={isLoading}
                className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors disabled:opacity-50"
                title="Refresh cart"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleClearCart}
                disabled={isClearing}
                className="flex items-center space-x-2 text-red-600 hover:text-red-700 transition-colors disabled:opacity-50"
              >
                {isClearing ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                <span>Clear Cart</span>
              </button>
            </div>
          )}
        </div>

        {/* Messages */}
        {error && (
          <ErrorMessage message={error} onClose={() => setError(null)} className="mb-6" />
        )}
        {success && (
          <SuccessMessage message={success} onClose={() => setSuccess(null)} className="mb-6" />
        )}

        {totalItems === 0 ? (
          /* Empty Cart */
          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added any items to your cart yet.
            </p>
            <Link
              to="/products"
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center space-x-2"
            >
              <Package className="h-5 w-5" />
              <span>Start Shopping</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {paginatedCartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center space-x-4">
                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      <ImageWithFallback
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg"
                        fallbackText="No Image"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product.id}`}
                        className="text-lg font-medium text-gray-900 hover:text-primary-600 transition-colors"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-gray-600 mt-1">{item.product.category_name}</p>
                      <p className="text-sm text-gray-500">SKU: {item.product.sku}</p>
                      <p className="text-lg font-semibold text-primary-600 mt-2">
                        Ksh {parseFloat(item.product.price).toFixed(2)}
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={isUpdating === item.id || item.quantity <= 1}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      
                      <div className="flex items-center justify-center min-w-[60px]">
                        {isUpdating === item.id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <span className="text-lg font-medium">{item.quantity}</span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={isUpdating === item.id}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900">
                        Ksh {parseFloat(item.total_price).toFixed(2)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col space-y-2">
                      <button
                        onClick={() => handleMoveToFavorites(item.id)}
                        disabled={isMovingToFavorites === item.id}
                        className="flex items-center space-x-1 text-red-600 hover:text-red-700 transition-colors disabled:opacity-50"
                        title="Move to favorites"
                      >
                        {isMovingToFavorites === item.id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <Heart className="h-4 w-4" />
                        )}
                        <span className="text-sm">Save</span>
                      </button>
                      
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={isRemoving === item.id}
                        className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="Remove from cart"
                      >
                        {isRemoving === item.id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span className="text-sm">Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-4 mt-8">
                  <button
                    onClick={() => fetchPaginatedCart(currentPage - 1)}
                    disabled={currentPage === 1 || isLoadingPage}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>
                  
                  <div className="flex items-center space-x-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => fetchPaginatedCart(page)}
                        disabled={isLoadingPage}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          page === currentPage
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => fetchPaginatedCart(currentPage + 1)}
                    disabled={currentPage === totalPages || isLoadingPage}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal ({cartCount} items)</span>
                    <span className="font-medium">Ksh {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total</span>
                      <span className="text-lg font-semibold text-primary-600">Ksh {cartTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <CreditCard className="h-5 w-5" />
                  <span>Proceed to Checkout</span>
                </button>

                <div className="mt-4 text-center">
                  <Link
                    to="/products"
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>

                {/* Shipping Info */}
                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2 text-green-800">
                    <Truck className="h-5 w-5" />
                    <span className="text-sm font-medium">Free shipping on orders over Ksh 5,000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;