import { Alert, Spin } from "antd";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useSearchParams } from "react-router-dom";
import { AccountState } from "../../../models/user";
import { useAccount } from "../../../store/account/AccountContext";
import { ManagementTokenContext } from "./useProjects";

const authUrl = import.meta.env.VITE_AUTH_URL?.trim();

function isTokenExpired(token?: string): boolean {
  if (!token) return true;
  try {
    const part = token.split(".")[1];
    if (!part) return true;
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload?.exp !== "number" || Date.now() >= payload.exp * 1000;
  } catch (error) {
    console.error("Failed to decode JWT", error);
    return true;
  }
}

export default function ManagementLayout() {
  const [searchParams] = useSearchParams();
  const accountStateString = searchParams.get("state");
  const { accountState, dispatchAccountState } = useAccount();
  const [token, setToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const redirectToAuth = () => {
      if (!authUrl) {
        console.error("VITE_AUTH_URL is not configured.");
        setAuthError("Sign-in is unavailable: VITE_AUTH_URL is not configured.");
        return;
      }
      const authRedirect = new URL(authUrl);
      authRedirect.searchParams.set("outGoingUrl", `${window.location.origin}/management`);
      authRedirect.searchParams.set("phoneNumber", "");
      window.location.assign(authRedirect.toString());
    };

    if (!accountStateString) {
      if (accountState.accountDetails && !isTokenExpired(accountState.accountDetails.token)) {
        setToken(accountState.accountDetails.token);
      } else {
        redirectToAuth();
      }
      return;
    }

    try {
      const receivedAccountState = JSON.parse(accountStateString) as AccountState;
      const accountDetails = receivedAccountState.accountDetails;
      if (!accountDetails) {
        console.error("Account state payload is missing accountDetails");
        setAuthError("The sign-in response did not include account details.");
        return;
      }
      if (isTokenExpired(accountDetails.token)) {
        dispatchAccountState({ type: "LOGOUT" });
        redirectToAuth();
        return;
      }
      if (!accountState.accountDetails || accountState.accountDetails.token !== accountDetails.token) {
        dispatchAccountState({ type: "FETCH_SUCCESS", payload: accountDetails });
      }
      setToken(accountDetails.token);
    } catch (error) {
      console.error("Failed to parse account state from URL", error);
      setAuthError("The sign-in response could not be read.");
    }
  }, [accountState.accountDetails, accountStateString, dispatchAccountState]);

  return (
    <div className="management-shell">
      <aside className="management-sidebar">
        <div className="sidebar-label">WORKSPACE</div>
        <NavLink end to="/management">Overview</NavLink>
        <NavLink to="/management/projects">Projects</NavLink>
        <div className="sidebar-note">CONSTRUCTION MANAGEMENT<br /><span>Keep your projects moving.</span></div>
      </aside>
      <main className="management-content">
        {authError ? <Alert type="error" showIcon message="Sign-in failed" description={authError} /> :
          token ? <ManagementTokenContext.Provider value={token}><Outlet /></ManagementTokenContext.Provider> : <div className="loading-view"><Spin /> Signing in...</div>}
      </main>
    </div>
  );
}
