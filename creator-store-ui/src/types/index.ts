export interface AuthResponse {
  token?: string;
  tokenType?: string;
  username?: string;
  email?: string;
  message?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stockQuantity: number;
}

export interface OrderItem {
  id?: number;
  quantity: number;
  priceAtPurchase: number;
  createdAt?: string;
  product: Product;
}

export interface Order {
  id: number;
  customerName: string;
  customerEmail: string;
  status: string;
  totalPrice: number;
  orderItems: OrderItem[];
  createdAt: string;
}

// Payload format to submit an order
export interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  status?: string;
  orderItems: {
    product: {
      id: number;
    };
    quantity: number;
  }[];
}
