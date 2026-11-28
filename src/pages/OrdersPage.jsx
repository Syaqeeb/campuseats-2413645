import React, { useState } from "react";
import { useMyOrders } from "../hooks/useMyOrders.js";
import { OrderStatus } from "../components/OrderStatus.jsx";
import { changePickupTime, cancelOrder } from "../services/orders.js";

export function OrdersPage() {
  const { orders, loading, error } = useMyOrders();
  const [pickupDrafts, setPickupDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  const handlePickupChange = async (orderId, currentPickupTime) => {
    const nextTime = pickupDrafts[orderId] ?? currentPickupTime;
    if (!nextTime || nextTime === currentPickupTime) return;

    try {
      setBusyId(orderId);
      await changePickupTime(orderId, nextTime);
    } catch (err) {
      console.error("Failed to update pickup time:", err);
      alert("Could not update pickup time. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      setBusyId(orderId);
      await cancelOrder(orderId);
    } catch (err) {
      console.error("Failed to cancel order:", err);
      alert("Could not cancel order. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="status-msg">Loading orders...</div>;
  if (error) return <div className="status-msg">{error}</div>;
  if (orders.length === 0)
    return <div className="status-msg">No orders placed yet.</div>;

  return (
    <div className="orders-page">
      <h2>My Orders</h2>

      {orders.map((order) => {
        const draftTime = pickupDrafts[order.id] ?? order.pickupTime ?? "";
        const isBusy = busyId === order.id;
        const shortId = String(order.id || "")
          .slice(0, 6)
          .toUpperCase();
        const safeTotal = Number(order.total ?? 0).toFixed(2);

        return (
          <div key={order.id} className="order-card">
            <h3>Order #{shortId}</h3>
            {order.vendorName && (
              <p>
                <strong>Vendor:</strong> {order.vendorName}
              </p>
            )}
            <p>
              <strong>Status:</strong> <OrderStatus status={order.status} />
            </p>
            <p>
              <strong>Customer:</strong> {order.studentName || order.name} (
              {order.mahallah})
            </p>
            <p>
              <strong>Pickup Time:</strong> {order.pickupTime}
            </p>
            <p>
              <strong>Total Paid:</strong> RM {safeTotal}
            </p>

            <ul>
              {order.items?.map((item, idx) => (
                <li key={item.itemId || item.id || `${order.id}-${idx}`}>
                  {item.name} x {item.qty || item.quantity || 1}
                </li>
              ))}
            </ul>

            <div className="order-actions">
              <input
                type="time"
                value={draftTime}
                disabled={isBusy}
                onChange={(e) =>
                  setPickupDrafts((prev) => ({
                    ...prev,
                    [order.id]: e.target.value,
                  }))
                }
              />
              <button
                type="button"
                disabled={
                  isBusy || !draftTime || draftTime === order.pickupTime
                }
                onClick={() => handlePickupChange(order.id, order.pickupTime)}
              >
                Update Pickup Time
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleCancelOrder(order.id)}
              >
                Cancel Order
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
