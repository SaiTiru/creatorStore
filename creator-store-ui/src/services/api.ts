import type { Order, Product, CreateOrderPayload } from '../types';
import { getAuthToken } from './auth';

const API_BASE_URL = 'http://localhost:8080';

const apiFetch = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const token = getAuthToken();
  const headers = new Headers(options.headers ?? {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'string' ? payload : payload?.message || `Request failed: ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
};

export const fetchProducts = async (): Promise<Product[]> => {
  return apiFetch<Product[]>('/api/products');
};

export const fetchOrders = async (): Promise<Order[]> => {
  return apiFetch<Order[]>('/api/orders');
};

export const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
  return apiFetch<Order>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};
