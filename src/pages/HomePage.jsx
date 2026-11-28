import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useVendors } from "../hooks/useVendors.js";

function getRemainingParts(endsAtValue) {
  const endDate = endsAtValue?.toDate
    ? endsAtValue.toDate()
    : endsAtValue
      ? new Date(endsAtValue)
      : null;

  if (!endDate || Number.isNaN(endDate.getTime())) {
    return null;
  }

  const totalSec = Math.max(
    0,
    Math.floor((endDate.getTime() - Date.now()) / 1000),
  );
  return {
    hours: Math.floor(totalSec / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

export function HomePage() {
  const { vendors, loading, error } = useVendors();

  const pingganPanas = vendors.find((v) => v.id === "2413645-pinggan-panas");
  const specialTitle = pingganPanas?.specialTitle || "Nasi Lemak Ayam";
  const specialEndsAt = pingganPanas?.specialEndsAt;

  const [timeLeft, setTimeLeft] = useState({
    hours: 4,
    minutes: 15,
    seconds: 30,
  });

  useEffect(() => {
    function tick() {
      const fromDb = getRemainingParts(specialEndsAt);
      if (fromDb) {
        setTimeLeft(fromDb);
        return;
      }

      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0)
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0)
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [specialEndsAt]);

  if (loading) return <div className="status-msg">Loading vendors...</div>;
  if (error) return <div className="status-msg error">{error}</div>;

  return (
    <div className="home-page">
      <div className="daily-special-banner">
        <div>
          <h3>🔥 Today&apos;s Special: {specialTitle}</h3>
          <p>Get 10% off at Pinggan Panas before time runs out!</p>
          <Link to="/vendor/2413645-pinggan-panas" className="special-btn">
            Order Now
          </Link>
        </div>
        <div className="countdown">
          <span>Offer Ends In:</span>
          <strong>
            {String(timeLeft.hours).padStart(2, "0")}:
            {String(timeLeft.minutes).padStart(2, "0")}:
            {String(timeLeft.seconds).padStart(2, "0")}
          </strong>
        </div>
      </div>

      <h2>Campus Vendors</h2>

      <div className="vendor-grid">
        {vendors.map((vendor) => (
          <div key={vendor.id} className="vendor-card">
            <h3>{vendor.name}</h3>
            <p>📍 {vendor.location}</p>
            <p>🕒 {vendor.openHours}</p>

            <span className={`badge ${vendor.isOpen ? "open" : "closed"}`}>
              {vendor.isOpen ? "OPEN" : "CLOSED"}
            </span>
            <br />

            <Link to={`/vendor/${vendor.id}`} className="view-menu-btn">
              View Menu
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
