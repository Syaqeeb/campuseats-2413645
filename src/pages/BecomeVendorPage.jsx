import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useSubscription } from "../hooks/useSubscription.js";
import { applyAsVendor, subscribeToMyVendor } from "../services/vendors.js";

export function BecomeVendorPage() {
  const { user } = useAuth();
  const { data: myVendor, loading } = useSubscription(
    subscribeToMyVendor,
    [user?.uid],
    null,
  );
  const [values, setValues] = useState({
    name: "",
    location: "",
    openHours: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="status-msg">Loading...</div>;

  if (myVendor) {
    return myVendor.approved ? (
      <p>
        Approved. Go to your <Link to="/dashboard">dashboard</Link>.
      </p>
    ) : (
      <p className="muted">Your application is waiting for an admin.</p>
    );
  }

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (Object.values(values).some((v) => v.trim() === "")) {
      return setError("Fill in all three fields.");
    }

    try {
      setSubmitting(true);
      setError("");
      await applyAsVendor(user, values);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Open a shop on CampusEats</h2>
      <label htmlFor="name">Shop name</label>
      <input
        id="name"
        name="name"
        value={values.name}
        onChange={handleChange}
      />

      <label htmlFor="location">Location</label>
      <input
        id="location"
        name="location"
        value={values.location}
        onChange={handleChange}
      />

      <label htmlFor="openHours">Opening hours</label>
      <input
        id="openHours"
        name="openHours"
        value={values.openHours}
        onChange={handleChange}
      />

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Submitting..." : "Apply"}
      </button>
    </form>
  );
}

export default BecomeVendorPage;
