// User types
export interface User {
  id: number;
  email: string;
  role: 'customer' | 'admin';
  phone_number?: string;
  address?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  password_confirm: string;
  role?: 'customer' | 'admin';
}

export interface Register {
  email: string;
  role?: 'customer' | 'admin';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access: string;
  refresh: string;
}

export interface TokenObtainPair {
  access: string;
  refresh: string;
}

export interface TokenRefresh {
  access: string;
  refresh: string;
}

export interface TokenRefreshRequest {
  refresh: string;
}

// Product types
export interface Category {
  id: number;
  name: string;
  description?: string;
  product_count: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  image_url?: string;
  image_alt?: string;
  rating: string;
  stock: number;
  sku: string;
  category: Category;
  review_count: string;
  is_in_stock: string | boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductList {
  id: number;
  name: string;
  price: string;
  image_url?: string;
  image_alt?: string;
  rating: string;
  stock: number;
  sku: string;
  category_name: string;
  is_in_stock: string | boolean;
}

export interface ProductCreateRequest {
  name: string;
  description: string;
  price: string;
  image_url?: string;
  image_alt?: string;
  stock: number;
  sku: string;
  category: number;
  is_active?: boolean;
}

export interface ProductCreateUpdate {
  name: string;
  description: string;
  price: string;
  image_url?: string;
  image_alt?: string;
  stock: number;
  sku: string;
  category: number;
  is_active?: boolean;
}

// Cart types
export interface CartItem {
  id: number;
  product: ProductList;
  quantity: number;
  total_price: string;
  created_at: string;
  updated_at: string;
}

export interface CartUpdateRequest {
  quantity: number;
}

export interface CartUpdate {
  quantity: number;
}

// Order types
export interface OrderItem {
  id: number;
  product: ProductList;
  quantity: number;
  price: string;
  total_price: string;
}

export interface Order {
  id: number;
  order_number: string;
  total_amount: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shipping_address: string;
  phone_number: string;
  phone?: string;
  billing_address?: string;
  notes?: string;
  payment_method?: string;
  payment_status?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface OrderCreateRequest {
  shipping_address: string;
  phone_number: string;
}

export interface OrderCreate {
  id: number;
  shipping_address: string;
  phone_number: string;
  phone?: string;
  billing_address?: string;
  notes?: string;
  payment_method?: string;
}

export interface OrderStatusUpdate {
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}

// Review types
export interface Review {
  id: number;
  user_email: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewCreateRequest {
  rating: number;
  comment: string;
}

export interface ReviewCreateUpdate {
  rating: number;
  comment: string;
}

// Favorite types
export interface Favorite {
  id: number;
  product: ProductList;
  created_at: string;
}

export interface FavoriteCreateRequest {
  product_id: number;
}

export interface FavoriteCreate {
  product_id: number;
}

// Payment types
export interface Payment {
  id: number;
  order_number: string;
  amount: string;
  method: 'stripe' | 'paypal' | 'mpesa';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transaction_id: string;
  created_at: string;
  updated_at: string;
}

// API Response types
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
  page?: number;
  page_size?: number;
}

// Filter and search types
export interface ProductFilters {
  category?: number;
  category_name?: string;
  featured?: boolean;
  in_stock?: boolean;
  is_active?: boolean;
  low_stock?: boolean;
  min_rating?: number;
  min_stock?: number;
  price?: number;
  price__gte?: number;
  price__lte?: number;
  rating?: number;
  rating__gte?: number;
  rating__lte?: number;
  stock?: number;
  stock__gte?: number;
  stock__lte?: number;
  sku?: string;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface CategoryFilters {
  has_products?: boolean;
  min_products?: number;
  name?: string;
  name__icontains?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface CategoryCreate {
  name: string;
  description?: string;
}

export interface CategoryCreateRequest {
  name: string;
  description?: string;
}

export interface ChangePassword {
  old_password: string;
  new_password: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface ResetPassword {
  email: string;
  new_password: string;
}

export interface ResetPasswordRequest {
  email: string;
  new_password: string;
}

export interface UserRequest {
  email: string;
  role?: 'customer' | 'admin';
}