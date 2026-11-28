import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase.js";
import { useAuth } from "../hooks/useAuth.js";
import { useSubscription } from "../hooks/useSubscription.js";
import { subscribeToMyVendor, setVendorOpen } from "../services/vendors.js";
import VendorOrders from "../components/VendorOrders.jsx";
import MenuManager from "../components/MenuManager.jsx";

function toDatetimeLocal(ts) {
  const date = ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DashboardPage() {
  const { user } = useAuth();
  const { data: vendor, loading } = useSubscription(
    subscribeToMyVendor,
    [user?.uid],
    null,
  );

  const [specialTitle, setSpecialTitle] = useState("");
  const [specialEndsAt, setSpecialEndsAt] = useState("");
  const [specialStatus, setSpecialStatus] = useState("");

  useEffect(() => {
    if (!vendor) return;
    setSpecialTitle(vendor.specialTitle ?? "");
    setSpecialEndsAt(toDatetimeLocal(vendor.specialEndsAt));
  }, [vendor]);

  if (loading) return <div className="status-msg">Loading...</div>;
  if (!vendor) {
    return (
      <p className="muted">
        You do not own a shop yet. <Link to="/become-vendor">Apply</Link>.
      </p>
    );
  }

  async function handleSaveSpecial(e) {
    e.preventDefault();
    setSpecialStatus("");
    try {
      await updateDoc(doc(db, "vendors", vendor.id), {
        specialTitle: specialTitle.trim(),
        specialEndsAt: specialEndsAt
          ? Timestamp.fromDate(new Date(specialEndsAt))
          : null,
      });
      setSpecialStatus("Daily special saved.");
    } catch (err) {
      setSpecialStatus(`Error: ${err.message}`);
    }
  }

  return (
    <section>
      <h2 className="section-title">{vendor.name} dashboard</h2>
      <label>
        <input
          type="checkbox"
          checked={Boolean(vendor.isOpen)}
          onChange={(e) => setVendorOpen(vendor.id, e.target.checked)}
        />{" "}
        Open now
      </label>

      <form className="card form" onSubmit={handleSaveSpecial}>
        <h3>Daily special &amp; countdown</h3>
        <label htmlFor="specialTitle">Today&apos;s special</label>
        <input
          id="specialTitle"
          value={specialTitle}
          onChange={(e) => setSpecialTitle(e.target.value)}
          placeholder="Nasi Lemak Ayam"
        />
        <label htmlFor="specialEndsAt">Offer ends at</label>
        <input
          id="specialEndsAt"
          type="datetime-local"
          value={specialEndsAt}
          onChange={(e) => setSpecialEndsAt(e.target.value)}
        />
        <button type="submit" className="btn">
          Save special
        </button>
        {specialStatus && <p role="status">{specialStatus}</p>}
      </form>

      <VendorOrders ownerUid={user.uid} />
      <MenuManager vendorId={vendor.id} />
    </section>
  );
}

export default DashboardPage;
