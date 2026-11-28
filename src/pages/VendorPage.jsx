import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useVendor } from "../hooks/useVendor.js";
import { useCart } from "../hooks/useCart.js";
import MenuList from "../components/MenuList.jsx";

export function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);
  const { addToCart } = useCart();
  const [addedNotice, setAddedNotice] = useState("");

  if (loading) return <div className="status-msg">Loading menu...</div>;
  if (error) return <div className="status-msg error">{error}</div>;
  if (!vendor) {
    return (
      <p>
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    );
  }

  const items = menu.map((item) => ({
    ...item,
    vendorId: vendor.id,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }));

  const handleAdd = (item) => {
    addToCart(item);
    setAddedNotice(`Added ${item.name} to cart`);
    setTimeout(() => setAddedNotice(""), 2000);
  };

  return (
    <section>
      <p>
        <Link to="/">All vendors</Link>
      </p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>
      {addedNotice && <p className="status-msg">{addedNotice}</p>}
      <MenuList items={items} onAdd={handleAdd} />
    </section>
  );
}
