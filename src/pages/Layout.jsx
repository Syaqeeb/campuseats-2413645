import { Outlet, NavLink, Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { useAuth } from "../hooks/useAuth.js";

export function Layout() {
  // Read cart from global Cart Context and calculate total item count
  const { cart } = useCart();
  const count = cart.reduce(
    (total, item) => total + (item.qty || item.quantity || 1),
    0,
  );

  // Read auth state, role, and logout helper from Auth Context
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="app-container">
      {/* Persistent Global Header & Navigation */}
      <header className="header">
        <Link to="/" className="brand">
          CampusEats
        </Link>
        <nav className="nav-links">
          {/* NavLink automatically applies active styling classes; 'end' prevents wildcard matching */}
          <NavLink to="/" end>
            Vendors
          </NavLink>
          {role === "vendor" && <NavLink to="/dashboard">Dashboard</NavLink>}
          {role === "admin" && <NavLink to="/admin">Admin</NavLink>}
          {role === "student" && (
            <NavLink to="/become-vendor">Sell food</NavLink>
          )}
          <NavLink to="/orders">My Orders</NavLink>
          <NavLink to="/cart" className="cart-link">
            Cart {count > 0 && <span className="cart-badge">{count}</span>}
          </NavLink>
          {user ? (
            <>
              <span className="user-name">
                Hi, {user.displayName || user.email}
                {role ? ` (${role})` : ""}
              </span>
              <button type="button" className="link" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <NavLink to="/login">Log in</NavLink>
          )}
        </nav>
      </header>

      {/* Main Content Area: React Router renders the active child route component here */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Persistent Footer */}
      <footer className="footer">
        <p>© 2026 CampusEats - BICS 3301, IIUM</p>
      </footer>
    </div>
  );
}
