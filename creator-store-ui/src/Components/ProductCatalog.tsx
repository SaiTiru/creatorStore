import React, { useEffect, useState } from 'react';
import type { Product } from '../types';
import { fetchProducts, createOrder } from '../services/api';

interface CartItem {
  product: Product;
  quantity: number;
}

export const ProductCatalog: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((err) => setMessage(err.message));
  }, []);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    const orderItems = cart
      .filter((item) => item && item.product && item.quantity > 0)
      .map((item) => ({
        product: { id: item.product.id },
        quantity: item.quantity,
      }));

    if (orderItems.length === 0) {
      setMessage('Your cart is empty. Add at least one product before checkout.');
      return;
    }

    try {
      await createOrder({
        customerName,
        customerEmail,
        status: 'PENDING',
        orderItems,
      });

      setMessage('Order placed successfully!');
      setCart([]);
      setCustomerName('');
      setCustomerEmail('');
    } catch (err: any) {
      setMessage(`Error placing order: ${err.message}`);
    }
  };

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
      <div>
        <h2>Available Products</h2>
        {message && <p style={{ color: 'blue' }}>{message}</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
          {products.map((p) => (
            <div key={p.id} style={{ border: '1px solid #ccc', padding: '12px', width: '220px', borderRadius: '6px' }}>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <p><strong>Category:</strong> {p.category}</p>
              <p><strong>Price:</strong> ${p.price.toFixed(2)}</p>
              <p><strong>In Stock:</strong> {p.stockQuantity}</p>
              <button
                disabled={p.stockQuantity <= 0}
                onClick={() => addToCart(p)}
              >
                {p.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ border: '1px solid #ddd', padding: '16px', borderRadius: '6px', height: 'fit-content' }}>
        <h2>Cart & Checkout</h2>
        {cart.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <div>
            <ul>
              {cart.map((item) => (
                <li key={item.product.id}>
                  {item.product.name} x {item.quantity} — ${(item.product.price * item.quantity).toFixed(2)}
                </li>
              ))}
            </ul>
            <h4>Total: ${total.toFixed(2)}</h4>

            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                placeholder="Full Name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <input
                type="email"
                placeholder="Email Address"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
              <button type="submit">Place Order</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

