import { Link, NavLink, Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="brand" to="/" aria-label="Tante Construction home">
          <span>tante <span className="brand-subtitle">CONSTRUCTION</span></span>
        </Link>
        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/management">Management</NavLink>
          <NavLink to="/site-reporting">Site reporting</NavLink>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
