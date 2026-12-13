export interface Product {
  id: string;
  title: string;
  description: string;
  price: number; // in cents, never floats for money
  category: string;
  image: string;
  rating: number;
  stock: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  pushToken?: string;
}

export type OrderStatus = 'placed' | 'shipped' | 'out_for_delivery' | 'delivered';

export interface OrderLine {
  productId: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  lines: OrderLine[];
  total: number;
  status: OrderStatus;
  address: string;
  paymentRef: string;
  createdAt: string;
}

/** Everything the routes need from persistence. Two implementations: memory and MongoDB. */
export interface Store {
  createUser(data: Omit<User, 'id'>): Promise<User>;
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: string): Promise<User | null>;
  setPushToken(userId: string, token: string): Promise<void>;
  getCart(userId: string): Promise<CartItem[]>;
  setCart(userId: string, items: CartItem[]): Promise<void>;
  getWishlist(userId: string): Promise<string[]>;
  setWishlist(userId: string, productIds: string[]): Promise<void>;
  createOrder(data: Omit<Order, 'id' | 'createdAt'>): Promise<Order>;
  listOrders(userId: string): Promise<Order[]>;
  getOrder(userId: string, orderId: string): Promise<Order | null>;
  setOrderStatus(orderId: string, status: OrderStatus): Promise<Order | null>;
}
