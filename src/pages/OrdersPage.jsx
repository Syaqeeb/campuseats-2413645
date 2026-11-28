import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { getUserOrders } from "../ordersService.js";

/**
 * Component: OrdersPage
 * Purpose: Fetches and displays the signed-in user's order history from Firestore,
 * listing order IDs, status, customer details, pickup times, and items.
 */
export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      if (!user) return;
      try {
        setLoading(true);
        setError("");
        const data = await getUserOrders(user.uid);
        if (!ignore) setOrders(data);
      } catch (err) {
        console.error("Failed to load orders:", err);
        if (!ignore) setError("Could not load your orders.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadOrders();
    return () => {
      ignore = true;
    };
  }, [user]);

  if (loading) return <div className="status-msg">Loading orders...</div>;
  if (error) return <div className="status-msg">{error}</div>;
  if (orders.length === 0)
    return <div className="status-msg">No orders placed yet.</div>;

  return (
    <div className="orders-page">
      <h2>My Orders</h2>

      {orders.map((order) => (
        <div key={order.id} className="order-card">
          <h3>Order #{order.id.slice(0, 6).toUpperCase()}</h3>
          <p>
            <strong>Status:</strong> {order.status || "Pending"}
          </p>
          <p>
            <strong>Customer:</strong> {order.name} ({order.mahallah})
          </p>
          <p>
            <strong>Pickup Time:</strong> {order.pickupTime}
          </p>
          <p>
            <strong>Total Paid:</strong> RM {Number(order.total).toFixed(2)}
          </p>

          <ul>
            {order.items?.map((item) => (
              <li key={item.id}>
                {item.name} x {item.qty || item.quantity || 1}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
