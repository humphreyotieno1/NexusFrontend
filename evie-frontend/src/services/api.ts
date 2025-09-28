import axios from 'axios';

import type { AxiosInstance, AxiosResponse } from 'axios';
import type {
  User,
  RegisterRequest,
  Register,
  LoginRequest,
  TokenObtainPair,
  Product,
  ProductList,
  ProductCreateRequest,
  ProductCreateUpdate,
  ProductFilters,
  Category,
  CategoryCreate,
  CategoryCreateRequest,
  CategoryFilters,
  CartItem,
  CartUpdateRequest,
  CartUpdate,
  Order,
  OrderCreateRequest,
  OrderCreate,
  OrderStatusUpdate,
  Review,
  ReviewCreateRequest,
  ReviewCreateUpdate,
  Favorite,
  FavoriteCreate,
  Payment,
  ChangePassword,
  ChangePasswordRequest,
  ResetPassword,
  ResetPasswordRequest,
  UserRequest,
  PaginatedResponse,
} from '../types';

class ApiService {
  private api: AxiosInstance;
  private baseURL = 'https://e-commerce-backend-nexus-api.onrender.com';

  constructor() {
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const response = await axios.post(`${this.baseURL}/api/token/refresh/`, {
                refresh: refreshToken,
              });
              
              const { access } = response.data;
              localStorage.setItem('access_token', access);
              
              originalRequest.headers.Authorization = `Bearer ${access}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            window.location.href = '/login';
          }
        }
        
        // Handle network errors
        if (!error.response) {
          console.error('Network error:', error.message);
          throw new Error('Network error. Please check your connection.');
        }
        
        // Handle timeout errors
        if (error.code === 'ECONNABORTED') {
          throw new Error('Request timeout. Please try again.');
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Authentication endpoints
  async register(data: RegisterRequest): Promise<Register> {
    const response: AxiosResponse<Register> = await this.api.post('/api/users/register/', data);
    return response.data;
  }

  async login(data: LoginRequest): Promise<TokenObtainPair> {
    const response: AxiosResponse<TokenObtainPair> = await this.api.post('/api/token/', data);
    return response.data;
  }

  async loginAlternative(data: LoginRequest): Promise<void> {
    await this.api.post('/api/users/login/', data);
  }

  async getCurrentUser(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/api/users/me/');
    return response.data;
  }

  async updateProfile(data: UserRequest): Promise<User> {
    const response: AxiosResponse<User> = await this.api.patch('/api/users/me/', data);
    return response.data;
  }

  async updateProfileFull(data: UserRequest): Promise<User> {
    const response: AxiosResponse<User> = await this.api.put('/api/users/me/', data);
    return response.data;
  }

  async changePassword(data: ChangePasswordRequest): Promise<ChangePassword> {
    const response: AxiosResponse<ChangePassword> = await this.api.put('/api/users/change-password/', data);
    return response.data;
  }

  async changePasswordPartial(data: ChangePasswordRequest): Promise<ChangePassword> {
    const response: AxiosResponse<ChangePassword> = await this.api.patch('/api/users/change-password/', data);
    return response.data;
  }

  async resetPassword(data: ResetPasswordRequest): Promise<ResetPassword> {
    const response: AxiosResponse<ResetPassword> = await this.api.post('/api/users/reset-password/', data);
    return response.data;
  }

  // Product endpoints
  async getProducts(filters?: ProductFilters): Promise<PaginatedResponse<ProductList>> {
    const response: AxiosResponse<PaginatedResponse<ProductList>> = await this.api.get('/api/products/', {
      params: filters,
    });
    return response.data;
  }

  async getProduct(id: number): Promise<Product> {
    const response: AxiosResponse<Product> = await this.api.get(`/api/products/${id}/`);
    return response.data;
  }

  async createProduct(data: ProductCreateRequest): Promise<ProductCreateUpdate> {
    const response: AxiosResponse<ProductCreateUpdate> = await this.api.post('/api/products/', data);
    return response.data;
  }

  async updateProduct(id: number, data: Partial<ProductCreateRequest>): Promise<ProductCreateUpdate> {
    const response: AxiosResponse<ProductCreateUpdate> = await this.api.patch(`/api/products/${id}/`, data);
    return response.data;
  }

  async updateProductFull(id: number, data: ProductCreateRequest): Promise<ProductCreateUpdate> {
    const response: AxiosResponse<ProductCreateUpdate> = await this.api.put(`/api/products/${id}/`, data);
    return response.data;
  }

  async deleteProduct(id: number): Promise<void> {
    await this.api.delete(`/api/products/${id}/`);
  }

  async getLowStockProducts(): Promise<PaginatedResponse<ProductList>> {
    const response: AxiosResponse<PaginatedResponse<ProductList>> = await this.api.get('/api/products/low-stock/');
    return response.data;
  }

  async getProductsByCategory(categoryId: number): Promise<any> {
    const response = await this.api.get(`/api/products/categories/${categoryId}/products/`);
    return response.data;
  }

  // Category endpoints
  async getCategories(filters?: CategoryFilters): Promise<PaginatedResponse<Category>> {
    const response: AxiosResponse<PaginatedResponse<Category>> = await this.api.get('/api/products/categories/', {
      params: filters,
    });
    return response.data;
  }

  async getCategory(id: number): Promise<Category> {
    const response: AxiosResponse<Category> = await this.api.get(`/api/products/categories/${id}/`);
    return response.data;
  }

  async createCategory(data: CategoryCreateRequest): Promise<CategoryCreate> {
    const response: AxiosResponse<CategoryCreate> = await this.api.post('/api/products/categories/', data);
    return response.data;
  }

  async updateCategory(id: number, data: CategoryCreateRequest): Promise<CategoryCreate> {
    const response: AxiosResponse<CategoryCreate> = await this.api.put(`/api/products/categories/${id}/`, data);
    return response.data;
  }

  async updateCategoryPartial(id: number, data: Partial<CategoryCreateRequest>): Promise<CategoryCreate> {
    const response: AxiosResponse<CategoryCreate> = await this.api.patch(`/api/products/categories/${id}/`, data);
    return response.data;
  }

  async deleteCategory(id: number): Promise<void> {
    await this.api.delete(`/api/products/categories/${id}/`);
  }

  // Cart endpoints
  async getCart(page?: number, pageSize?: number): Promise<PaginatedResponse<CartItem>> {
    try {
      const params = new URLSearchParams();
      if (page) params.append('page', page.toString());
      if (pageSize) params.append('page_size', pageSize.toString());
      
      const url = `/api/cart/${params.toString() ? `?${params.toString()}` : ''}`;
      console.log('Making GET request to:', url);
      const response: AxiosResponse<any> = await this.api.get(url);
      console.log('getCart full response:', response);
      console.log('getCart response.data:', response.data);
      
      // Handle paginated response
      if (response.data && typeof response.data === 'object') {
        // Check if it's a paginated response
        if (response.data.results && Array.isArray(response.data.results)) {
          return {
            results: response.data.results,
            count: response.data.count || response.data.results.length,
            next: response.data.next,
            previous: response.data.previous,
            page: page || 1,
            page_size: pageSize || response.data.results.length
          };
        }
        
        // Check if it's a direct array (non-paginated)
        if (Array.isArray(response.data)) {
          return {
            results: response.data,
            count: response.data.length,
            next: null,
            previous: null,
            page: 1,
            page_size: response.data.length
          };
        }
        
        // Check other possible formats
        if (response.data.items && Array.isArray(response.data.items)) {
          return {
            results: response.data.items,
            count: response.data.count || response.data.items.length,
            next: response.data.next,
            previous: response.data.previous,
            page: page || 1,
            page_size: pageSize || response.data.items.length
          };
        }
        
        if (response.data.cart && Array.isArray(response.data.cart)) {
          return {
            results: response.data.cart,
            count: response.data.count || response.data.cart.length,
            next: response.data.next,
            previous: response.data.previous,
            page: page || 1,
            page_size: pageSize || response.data.cart.length
          };
        }
      }
      
      console.log('No valid cart data found, returning empty paginated response');
      return {
        results: [],
        count: 0,
        next: null,
        previous: null,
        page: 1,
        page_size: pageSize || 10
      };
      
    } catch (error: any) {
      console.error('Error in getCart:', error);
      console.error('Error response:', error.response);
      throw error;
    }
  }

  async getCartByUser(userId?: number): Promise<CartItem[]> {
    try {
      const url = userId ? `/api/cart/?user_id=${userId}` : '/api/cart/';
      console.log('Making GET request to:', url);
      const response: AxiosResponse<any> = await this.api.get(url);
      console.log('getCartByUser full response:', response);
      console.log('getCartByUser response.data:', response.data);
      
      // Handle different possible response formats
      if (!response.data) {
        console.log('No response data, returning empty array');
        return [];
      }
      
      // Check if response.data is an array
      if (Array.isArray(response.data)) {
        console.log('Response data is array, returning as is');
        return response.data;
      }
      
      // Check if response.data has a results property (paginated response)
      if (response.data.results && Array.isArray(response.data.results)) {
        console.log('Response data has results array, returning results');
        return response.data.results;
      }
      
      // Check if response.data has an items property
      if (response.data.items && Array.isArray(response.data.items)) {
        console.log('Response data has items array, returning items');
        return response.data.items;
      }
      
      // Check if response.data has a cart property
      if (response.data.cart && Array.isArray(response.data.cart)) {
        console.log('Response data has cart array, returning cart');
        return response.data.cart;
      }
      
      console.log('Unexpected response format, returning empty array');
      console.log('Response data type:', typeof response.data);
      console.log('Response data keys:', Object.keys(response.data || {}));
      return [];
      
    } catch (error: any) {
      console.error('Error in getCartByUser:', error);
      console.error('Error response:', error.response);
      throw error;
    }
  }

  // Test method to debug cart API
  async testCartAPI(): Promise<any> {
    try {
      console.log('=== Testing Cart API ===');
      
      // Test 1: Basic cart fetch
      console.log('Test 1: Basic cart fetch');
      const response1 = await this.api.get('/api/cart/');
      console.log('Response 1:', response1);
      
      // Test 2: Cart with user parameter
      console.log('Test 2: Cart with user parameter');
      const response2 = await this.api.get('/api/cart/?user_id=1');
      console.log('Response 2:', response2);
      
      // Test 3: Cart summary
      console.log('Test 3: Cart summary');
      const response3 = await this.api.get('/api/cart/summary/');
      console.log('Response 3:', response3);
      
      return {
        basic: response1,
        withUser: response2,
        summary: response3
      };
    } catch (error) {
      console.error('Cart API test failed:', error);
      throw error;
    }
  }

  async addToCart(productId: number, quantity: number = 1): Promise<CartItem> {
    const response: AxiosResponse<CartItem> = await this.api.post('/api/cart/', {
      product_id: productId,
      quantity,
    });
    console.log('addToCart response:', response.data);
    // Handle case where backend returns empty response
    if (!response.data || response.data === null) {
      // Return a mock CartItem to indicate success
      return {
        id: Date.now(), // Temporary ID
        product: { id: productId } as any, // Minimal product info
        quantity,
        total_price: '0',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }
    return response.data;
  }

  async getCartSummary(): Promise<any> {
    const response = await this.api.get('/api/cart/summary/');
    return response.data;
  }

  async getCartItem(itemId: number): Promise<CartItem> {
    const response: AxiosResponse<CartItem> = await this.api.get(`/api/cart/items/${itemId}/`);
    return response.data;
  }

  async updateCartItem(itemId: number, data: CartUpdateRequest): Promise<CartUpdate> {
    const response: AxiosResponse<CartUpdate> = await this.api.patch(`/api/cart/items/${itemId}/`, data);
    return response.data;
  }

  async updateCartItemFull(itemId: number, data: CartUpdateRequest): Promise<CartUpdate> {
    const response: AxiosResponse<CartUpdate> = await this.api.put(`/api/cart/items/${itemId}/`, data);
    return response.data;
  }

  async updateCartItemQuantity(itemId: number, quantity: number): Promise<void> {
    const response = await this.api.post(`/api/cart/items/${itemId}/quantity/`, { quantity });
    console.log('updateCartItemQuantity response:', response.data);
    // This endpoint returns no response body (200 with empty body)
    // Just return void to indicate success
  }

  async removeCartItem(itemId: number): Promise<void> {
    await this.api.delete(`/api/cart/items/${itemId}/`);
  }

  async clearCart(): Promise<void> {
    await this.api.delete('/api/cart/clear/');
  }

  async moveToFavorites(itemId: number): Promise<void> {
    await this.api.post(`/api/cart/items/${itemId}/move-to-favorites/`);
  }

  // Order endpoints
  async getOrders(): Promise<PaginatedResponse<Order>> {
    const response: AxiosResponse<PaginatedResponse<Order>> = await this.api.get('/api/orders/');
    return response.data;
  }

  async getOrder(id: number): Promise<Order> {
    const response: AxiosResponse<Order> = await this.api.get(`/api/orders/${id}/`);
    return response.data;
  }

  async createOrder(data: OrderCreateRequest): Promise<OrderCreate> {
    const response: AxiosResponse<OrderCreate> = await this.api.post('/api/orders/checkout/', data);
    return response.data;
  }

  async updateOrderStatus(id: number, data: OrderStatusUpdate): Promise<OrderStatusUpdate> {
    const response: AxiosResponse<OrderStatusUpdate> = await this.api.patch(`/api/orders/${id}/status/`, data);
    return response.data;
  }

  // Review endpoints
  async getProductReviews(productId: number): Promise<PaginatedResponse<Review>> {
    const response: AxiosResponse<PaginatedResponse<Review>> = await this.api.get(`/api/reviews/${productId}/reviews/`);
    return response.data;
  }

  async createReview(productId: number, data: ReviewCreateRequest): Promise<ReviewCreateUpdate> {
    const response: AxiosResponse<ReviewCreateUpdate> = await this.api.post(`/api/reviews/${productId}/reviews/`, data);
    return response.data;
  }

  async getReview(reviewId: number): Promise<ReviewCreateUpdate> {
    const response: AxiosResponse<ReviewCreateUpdate> = await this.api.get(`/api/reviews/${reviewId}/`);
    return response.data;
  }

  async updateReview(reviewId: number, data: ReviewCreateRequest): Promise<ReviewCreateUpdate> {
    const response: AxiosResponse<ReviewCreateUpdate> = await this.api.patch(`/api/reviews/${reviewId}/`, data);
    return response.data;
  }

  async updateReviewFull(reviewId: number, data: ReviewCreateRequest): Promise<ReviewCreateUpdate> {
    const response: AxiosResponse<ReviewCreateUpdate> = await this.api.put(`/api/reviews/${reviewId}/`, data);
    return response.data;
  }

  async deleteReview(reviewId: number): Promise<void> {
    await this.api.delete(`/api/reviews/${reviewId}/`);
  }

  // Favorite endpoints
  async getFavorites(): Promise<PaginatedResponse<Favorite>> {
    const response: AxiosResponse<PaginatedResponse<Favorite>> = await this.api.get('/api/favorites/');
    return response.data;
  }

  async addToFavorites(productId: number): Promise<FavoriteCreate> {
    const response: AxiosResponse<FavoriteCreate> = await this.api.post('/api/favorites/add/', {
      product_id: productId,
    });
    return response.data;
  }

  async removeFromFavorites(productId: number): Promise<void> {
    await this.api.delete(`/api/favorites/${productId}/`);
  }

  // Payment endpoints
  async initiatePayment(orderId: number, method: 'stripe' | 'paypal' | 'mpesa'): Promise<Payment> {
    const response: AxiosResponse<Payment> = await this.api.post('/api/payments/initiate/', {
      order_id: orderId,
      method,
    });
    return response.data;
  }

  async verifyPayment(transactionId: string): Promise<Payment> {
    const response: AxiosResponse<Payment> = await this.api.post('/api/payments/verify/', {
      transaction_id: transactionId,
    });
    return response.data;
  }

  async getPaymentHistory(): Promise<PaginatedResponse<Payment>> {
    const response: AxiosResponse<PaginatedResponse<Payment>> = await this.api.get('/api/payments/history/');
    return response.data;
  }

  // Admin endpoints
  async getAdminDashboard(): Promise<any> {
    const response = await this.api.get('/api/users/admin/dashboard/');
    return response.data;
  }

  async getAdminUsers(): Promise<PaginatedResponse<User>> {
    const response: AxiosResponse<PaginatedResponse<User>> = await this.api.get('/api/users/admin/users/');
    return response.data;
  }

  async getAdminOrders(): Promise<PaginatedResponse<Order>> {
    const response: AxiosResponse<PaginatedResponse<Order>> = await this.api.get('/api/users/admin/orders/');
    return response.data;
  }

  async getAdminLowStockProducts(): Promise<PaginatedResponse<ProductList>> {
    const response: AxiosResponse<PaginatedResponse<ProductList>> = await this.api.get('/api/users/admin/products/low-stock/');
    return response.data;
  }
}

const apiService = new ApiService();

// Expose test method globally for debugging
if (typeof window !== 'undefined') {
  (window as any).testCartAPI = () => apiService.testCartAPI();
  (window as any).apiService = apiService;
}

export default apiService;
