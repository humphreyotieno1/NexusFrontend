import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Eye } from 'lucide-react';
import type { ProductList } from '../types';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import ImageWithFallback from './ImageWithFallback';

interface ProductCardProps {
  product: ProductList;
  onAddToFavorites?: (productId: number) => void;
  isFavorite?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  onAddToFavorites, 
  isFavorite = false 
}) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [isAddingToCart, setIsAddingToCart] = React.useState(false);
  const [showSuccess, setShowSuccess] = React.useState(false);

  // Helper function to check if product is in stock
  const isInStock = () => {
    return product.is_in_stock === 'true' || product.is_in_stock === true;
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      return;
    }

    try {
      setIsAddingToCart(true);
      await addToCart(product.id);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add item to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleAddToFavorites = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToFavorites) {
      onAddToFavorites(product.id);
    }
  };

  const renderStars = (rating: string) => {
    const numRating = parseFloat(rating);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= numRating ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="group relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg hover:scale-105 transition-all duration-300 animate-fade-in-up">
      <Link to={`/products/${product.id}`} className="block">
        {/* Product Image */}
        <div className="aspect-w-1 aspect-h-1 bg-gray-100 overflow-hidden">
          <ImageWithFallback
            src={product.image_url}
            alt={product.image_alt || product.name}
            className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
            fallbackText="No Image"
          />
        </div>

        {/* Product Info */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
              {product.name}
            </h3>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {product.category_name}
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-1 mb-2">
            <div className="flex items-center">
              {renderStars(product.rating)}
            </div>
            <span className="text-xs text-gray-500">({product.rating})</span>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold text-gray-900">
              Ksh {parseFloat(product.price).toFixed(2)}
            </span>
            <span className={`text-xs px-2 py-1 rounded ${
              isInStock() 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {isInStock() ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          {/* Stock Info */}
          {product.stock <= 10 && isInStock() && (
            <p className="text-xs text-orange-600 mb-2">
              Only {product.stock} left in stock!
            </p>
          )}
        </div>
      </Link>

      {/* Action Buttons */}
      <div className="absolute top-2 right-2 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
        <button
          onClick={handleAddToFavorites}
          className={`p-2 rounded-full shadow-sm transition-all duration-300 hover:scale-110 ${
            isFavorite 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : 'bg-white text-gray-600 hover:text-red-500 hover:bg-red-50'
          }`}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
        
        <Link
          to={`/products/${product.id}`}
          className="p-2 bg-white text-gray-600 hover:text-primary-600 rounded-full shadow-sm transition-all duration-300 hover:scale-110 hover:bg-primary-50"
          title="View details"
        >
          <Eye className="h-4 w-4" />
        </Link>
      </div>

      {/* Add to Cart Button */}
      <div className="p-4 pt-0">
        <button
          onClick={handleAddToCart}
          disabled={isAddingToCart || !isInStock()}
          className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-105 ${
            isInStock() && !isAddingToCart
              ? 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>
            {isAddingToCart ? 'Adding...' : 'Add to Cart'}
          </span>
        </button>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium animate-fade-in">
          Added to cart!
        </div>
      )}
    </div>
  );
};

export default ProductCard;
