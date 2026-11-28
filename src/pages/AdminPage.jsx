import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToPendingVendors,
  approveVendor,
} from "../services/vendors.js";

export function AdminPage() {
  const { data: pending, loading } = useSubscription(
    subscribeToPendingVendors,
    [],
    [],
  );
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function handleApprove(vendor) {
    try {
      setBusyId(vendor.id);
      await approveVendor(vendor);
      setMessage(`${vendor.name} approved.`);
    } catch (err) {
      setMessage(`Could not approve: ${err.message}`);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <div className="status-msg">Loading...</div>;

  return (
    <section>
      <h2 className="section-title">Shop applications</h2>
      {message && <p role="status">{message}</p>}
      {pending.length === 0 && (
        <p className="muted">No applications waiting.</p>
      )}
      <ul className="order-list">
        {pending.map((v) => (
          <li key={v.id} className="card row">
            <p className="cart-name">
              {v.name} — {v.location}
            </p>
            <button
              type="button"
              className="btn btn-small"
              disabled={busyId === v.id}
              onClick={() => handleApprove(v)}
            >
              {busyId === v.id ? "Approving..." : "Approve"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default AdminPage;
