import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Grid, List, Search } from 'lucide-react';
import type { ProductList, Category, ProductFilters } from '../types';
import apiService from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Pagination from '../components/Pagination';
import FilterSidebar from '../components/FilterSidebar';
import { useFavorites } from '../contexts/FavoritesContext';
import { useAuth } from '../contexts/AuthContext';

const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductList[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const { isAuthenticated } = useAuth();
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // Filters state
  const [filters, setFilters] = useState<ProductFilters>({
    page: 1,
    page_size: 12,
  });

  // Initialize filters from URL params
  useEffect(() => {
    const urlFilters: ProductFilters = {
      page: 1,
      page_size: 12,
    };

    // Parse URL parameters
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const minPrice = searchParams.get('min_price');
    const maxPrice = searchParams.get('max_price');
    const minRating = searchParams.get('min_rating');
    const inStock = searchParams.get('in_stock');
    const featured = searchParams.get('featured');
    const ordering = searchParams.get('ordering');
    const page = searchParams.get('page');

    if (search) urlFilters.search = search;
    if (category) urlFilters.category = parseInt(category);
    if (minPrice) urlFilters.price__gte = parseFloat(minPrice);
    if (maxPrice) urlFilters.price__lte = parseFloat(maxPrice);
    if (minRating) urlFilters.min_rating = parseFloat(minRating);
    if (inStock === 'true') urlFilters.in_stock = true;
    if (featured === 'true') urlFilters.featured = true;
    if (ordering) urlFilters.ordering = ordering;
    if (page) {
      const pageNum = parseInt(page);
      urlFilters.page = pageNum;
      setCurrentPage(pageNum);
    }

    setFilters(urlFilters);
  }, [searchParams]);

  // Fetch products and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const [productsResponse, categoriesResponse] = await Promise.all([
          apiService.getProducts(filters),
          apiService.getCategories({ page_size: 100 })
        ]);
        
        setProducts(productsResponse.results);
        setCategories(categoriesResponse.results);
        
        // Calculate pagination
        const totalPages = Math.ceil(productsResponse.count / (filters.page_size || 12));
        setTotalPages(totalPages);
        setTotalCount(productsResponse.count);
        
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setError('Failed to load products. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [filters]);

  const handleFiltersChange = (newFilters: ProductFilters) => {
    const updatedFilters = { ...newFilters, page: 1 };
    setFilters(updatedFilters);
    setCurrentPage(1);
    updateURL(updatedFilters);
  };

  const handlePageChange = (page: number) => {
    const updatedFilters = { ...filters, page };
    setFilters(updatedFilters);
    setCurrentPage(page);
    updateURL(updatedFilters);
  };

  const updateURL = (newFilters: ProductFilters) => {
    const params = new URLSearchParams();
    
    if (newFilters.search) params.set('search', newFilters.search);
    if (newFilters.category) params.set('category', newFilters.category.toString());
    if (newFilters.price__gte) params.set('min_price', newFilters.price__gte.toString());
    if (newFilters.price__lte) params.set('max_price', newFilters.price__lte.toString());
    if (newFilters.min_rating) params.set('min_rating', newFilters.min_rating.toString());
    if (newFilters.in_stock) params.set('in_stock', 'true');
    if (newFilters.featured) params.set('featured', 'true');
    if (newFilters.ordering) params.set('ordering', newFilters.ordering);
    if (newFilters.page && newFilters.page > 1) params.set('page', newFilters.page.toString());
    
    setSearchParams(params);
  };

  const handleApplyFilters = () => {
    // Filters are already applied in handleFiltersChange
  };

  const handleClearFilters = () => {
    const clearedFilters: ProductFilters = { page: 1, page_size: 12 };
    setFilters(clearedFilters);
    setCurrentPage(1);
    setSearchParams({});
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.category) count++;
    if (filters.price__gte || filters.price__lte) count++;
    if (filters.min_rating) count++;
    if (filters.in_stock) count++;
    if (filters.featured) count++;
    if (filters.ordering) count++;
    return count;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Products</h1>
          <p className="text-gray-600">
            {totalCount > 0 ? `${totalCount} products found` : 'No products found'}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          {/* Filter Button */}
          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center space-x-2 btn-outline"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
            {getActiveFiltersCount() > 0 && (
              <span className="bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {getActiveFiltersCount()}
              </span>
            )}
          </button>

          {/* View Mode and Sort */}
          <div className="flex items-center space-x-4">
            {/* View Mode Toggle */}
            <div className="flex border border-gray-300 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            {/* Sort Dropdown */}
            <select
              value={filters.ordering || ''}
              onChange={(e) => handleFiltersChange({ ...filters, ordering: e.target.value || undefined })}
              className="input-field w-auto"
            >
              <option value="">Sort by</option>
              <option value="name">Name A-Z</option>
              <option value="-name">Name Z-A</option>
              <option value="price">Price Low to High</option>
              <option value="-price">Price High to Low</option>
              <option value="-created_at">Newest First</option>
              <option value="created_at">Oldest First</option>
              <option value="-rating">Highest Rated</option>
              <option value="rating">Lowest Rated</option>
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <ErrorMessage message={error} className="mb-6" />
        )}

        {/* Products Grid/List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : products.length > 0 ? (
          <>
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                : 'grid-cols-1'
            }`}>
              {products.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  isFavorite={isFavorite(product.id)}
                  onAddToFavorites={async (productId) => {
                    if (!isAuthenticated) {
                      alert('Please login to add favorites');
                      return;
                    }
                    try {
                      if (isFavorite(productId)) {
                        await removeFromFavorites(productId);
                      } else {
                        await addToFavorites(productId);
                      }
                    } catch (error) {
                      console.error('Failed to toggle favorite:', error);
                      alert('Failed to update favorites');
                    }
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters or search terms.
            </p>
            <button
              onClick={handleClearFilters}
              className="btn-primary"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Filter Sidebar */}
        <FilterSidebar
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          categories={categories}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
        />
      </div>
    </div>
  );
};

export default Products;
