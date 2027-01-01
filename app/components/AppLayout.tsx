import { UserOutlined } from "@ant-design/icons";
import { Avatar, Dropdown } from "antd";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAccount } from "../store/account/AccountContext";

export default function AppLayout() {
  const { accountState, dispatchAccountState } = useAccount();
  const navigate = useNavigate();
  const account = accountState.accountDetails;
  const firstName = account?.userDetails?.firstName?.trim() ?? "";
  const lastName = account?.userDetails?.lastName?.trim() ?? "";
  const name = [firstName, lastName].filter(Boolean).join(" ") || account?.email || "User";
  const initials = [firstName, lastName].filter(Boolean).map((part) => part[0].toUpperCase()).join("") || name[0].toUpperCase();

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
        <Dropdown
          trigger={["click"]}
          menu={{
            items: account
              ? [
                { key: "name", label: name, disabled: true },
                { type: "divider" },
                { key: "logout", label: "Log out", onClick: () => {
                  navigate("/", { replace: true });
                  dispatchAccountState({ type: "LOGOUT" });
                } },
              ]
              : [{ key: "login", label: <Link to="/management">Sign in</Link> }],
          }}
        >
          <button type="button" className="account-menu-trigger" aria-label="Account menu">
            <Avatar className="account-avatar" icon={!account && <UserOutlined />}>
              {account ? initials : null}
            </Avatar>
          </button>
        </Dropdown>
      </header>
      <Outlet />
    </div>
  );
}
