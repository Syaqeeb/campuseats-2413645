import { useEffect, useState } from "react";
import { subscribeToMenu, subscribeToVendor } from "../services/vendors.js";

export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined);
  const [menu, setMenu] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    setVendor(undefined);
    setMenu([]);
    setError(null);

    const stopVendor = subscribeToVendor(
      vendorId,
      (data) => setVendor(data),
      (err) => setError(err.message),
    );
    const stopMenu = subscribeToMenu(
      vendorId,
      (data) => setMenu(data),
      (err) => setError(err.message),
    );

    return () => {
      stopVendor();
      stopMenu();
    };
  }, [vendorId]);

  return { vendor, menu, loading: vendor === undefined && !error, error };
}
