import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

function Header({ cartCount }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="header">
      <h1 className="logo">
        <Link to="/">CampusEats</Link>
      </h1>
      <nav className="nav">
        <NavLink to="/">Vendors</NavLink>
        {role === "vendor" && <NavLink to="/dashboard">Dashboard</NavLink>}
        {role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        {role === "student" && <NavLink to="/become-vendor">Sell food</NavLink>}
        <NavLink to="/orders">My Orders</NavLink>
        <NavLink to="/cart">
          Cart <span className="badge">{cartCount}</span>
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
          <Link to="/login">Log in</Link>
        )}
      </nav>
    </header>
  );
}

export default Header;
