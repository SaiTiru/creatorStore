import React, { useEffect, useState } from 'react';
import type { Order } from '../types';
import { fetchOrders } from '../services/api';

export const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders()
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading orders...</p>;

  return (
    <div>
      <h2>Order History</h2>
      {orders.length === 0 ? (
        <p>No orders recorded yet.</p>
      ) : (
        <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Total</th>
              <th>Items</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const total = Number(o.totalPrice ?? 0);

              return (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.customerName} ({o.customerEmail})</td>
                  <td>{o.status}</td>
                  <td>${total.toFixed(2)}</td>
                  <td>
                    {o.orderItems?.map((item) => (
                      <div key={item.id ?? `${o.id}-${item.product?.id ?? 'unknown'}-${item.quantity}`}>
                        {item.product?.name || 'Product'} (x{item.quantity})
                      </div>
                    ))}
                  </td>
                  <td>{o.createdAt ? new Date(o.createdAt).toLocaleString() : 'N/A'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};