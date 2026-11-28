import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

function Header({ cartCount }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="header">
      <h1 className="logo">CampusEats</h1>
      <nav className="nav">
        <a href="#">Vendors</a>
        <a href="#">My Orders</a>
        <a href="#">
          Cart <span className="badge">{cartCount}</span>
        </a>
        {user ? (
          <>
            <span className="user-name">
              Hi, {user.displayName || user.email}
            </span>
            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <a href="/login">Log in</a>
        )}
      </nav>
    </header>
  );
}

export default Header;
