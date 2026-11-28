import React from "react";

export function OrderStatus({ status }) {
  const normalized = status || "Received";

  return (
    <span className={`order-status order-status--${normalized.toLowerCase()}`}>
      {normalized}
    </span>
  );
}
