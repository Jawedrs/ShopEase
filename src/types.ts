// Shapes returned by the ShopEase API (see server/src/types.ts).
export interface Product {
  id: string;
  title: string;
  description: string;
  price: number; // cents / paise
  category: string;
  image: string;
  rating: number;
  stock: number;
}

export interface ProductPage {
  items: Product[];
  page: number;
  total: number;
  hasMore: boolean;
}

export type SortOption = '' | 'price_asc' | 'price_desc' | 'rating';

export interface ProductFilters {
  q: string;
  category: string;
  sort: SortOption;
}

export interface CartLine {
  productId: string;
  quantity: number;
  product: Product;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export type OrderStatus = 'placed' | 'shipped' | 'out_for_delivery' | 'delivered';

export interface Order {
  id: string;
  lines: { productId: string; title: string; image: string; price: number; quantity: number }[];
  total: number;
  status: OrderStatus;
  address: string;
  createdAt: string;
}
