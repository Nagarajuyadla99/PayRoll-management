import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/Navbar/Navbar.css";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const isLoggedIn = !!localStorage.getItem("token");
  const isHome = location.pathname === "/dashboard";

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/search?q=${search}`);
    setSearch("");
  };

  return (
    <nav className="navbar">
      {/* LEFT */}
      <div className="navbar-left">
        <div className="brand">
          <h2 className="logo">Vidyayug</h2>
          <span className="subtitle">Workforce Management</span>
        </div>
      </div>

      {/* CENTER */}
      {isLoggedIn && (
  <form className="navbar-search" onSubmit={handleSearch}>
    <span className="search-icon">🔍</span>
    <input
      type="text"
      placeholder="Search..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </form>
)}

      {/* RIGHT */}
      <div className="navbar-right">
        {!isHome && isLoggedIn && (
          <Link to="/dashboard" className="nav-link">
            Dashboard
          </Link>
        )}

        <Link to="/about" className="nav-link">
          About
        </Link>

        {isLoggedIn && (
          <>
            {/* Notifications */}
            <div className="notification">
              🔔
              <span className="badge">3</span>
            </div>

            {/* User Menu */}
            <div className="user-menu">
              <div
                className="user-icon"
                onClick={() => setOpen((prev) => !prev)}
              >
                👤
              </div>

              {open && (
                <div className="dropdown">
                  <p className="dropdown-title">Account</p>

                  <button onClick={() => navigate("/profile")}>
                    My Profile
                  </button>

                  <button onClick={() => navigate("/settings")}>
                    Settings
                  </button>

                  <button onClick={() => navigate("/notifications")}>
                    Notifications
                  </button>

                  <hr />

                  <p className="dropdown-title">Support</p>
                  <button>Help Center</button>
                  <button>Contact Admin</button>

                  <hr />

                  <button onClick={logout} className="logout-btn">
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
