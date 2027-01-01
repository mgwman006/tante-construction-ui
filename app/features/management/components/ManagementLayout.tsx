import { Alert, Button, Card, List, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { AccountDetailsDto, AccountState, MembershipDetailsDTO } from "../../../models/user";
import { useAccount } from "../../../store/account/AccountContext";
import { ManagementTokenContext } from "./useProjects";

const authUrl = import.meta.env.VITE_AUTH_URL?.trim();
const userManagerUrl = import.meta.env.VITE_USER_MANAGER_APP_URL?.trim().replace(/\/+$/, "");
const selectionKey = "managementOrganization";
type Selection = { accountId: number; organizationId: number };

function readSelection(): Selection | null {
  try {
    const stored = sessionStorage.getItem(selectionKey);
    if (!stored) return null;
    const selection = JSON.parse(stored);
    if (typeof selection.accountId !== "number" || typeof selection.organizationId !== "number") return null;
    return selection;
  } catch (error) {
    console.error("Failed to read selected organization", error);
    return null;
  }
}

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
  const [account, setAccount] = useState<AccountDetailsDto | null>(null);
  const [selection, setSelection] = useState<Selection | null>(readSelection);
  const [authError, setAuthError] = useState<string | null>(null);
  const navigate = useNavigate();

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
        setAccount(accountState.accountDetails);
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
      setAccount(accountDetails);
    } catch (error) {
      console.error("Failed to parse account state from URL", error);
      setAuthError("The sign-in response could not be read.");
    }
  }, [accountState.accountDetails, accountStateString, dispatchAccountState]);

  const memberships = account?.userDetails?.memberships;
  const validMemberships = Array.isArray(memberships)
    ? memberships.filter((membership) =>
        membership != null && Number.isSafeInteger(membership.organizationId) && membership.organizationId > 0 &&
        typeof membership.organizationName === "string" && membership.organizationName.trim().length > 0)
    : [];
  const membership = account && selection?.accountId === account.id
    ? validMemberships.find((item) => item.organizationId === selection.organizationId)
    : undefined;

  const selectOrganization = (item: MembershipDetailsDTO) => {
    if (!account) return;
    const next = { accountId: account.id, organizationId: item.organizationId };
    try {
      sessionStorage.setItem(selectionKey, JSON.stringify(next));
    } catch (error) {
      console.error("Failed to save selected organization", error);
    }
    setSelection(next);
    navigate("/management", { replace: true });
  };

  const switchOrganization = () => {
    try {
      sessionStorage.removeItem(selectionKey);
    } catch (error) {
      console.error("Failed to clear selected organization", error);
    }
    setSelection(null);
    navigate("/management", { replace: true });
  };

  return (
    <div className="management-shell">
      {membership && <aside className="management-sidebar">
        <div className="sidebar-label">WORKSPACE</div>
        <div className="sidebar-organization">{membership.organizationName}</div>
        <Button type="link" onClick={switchOrganization}>Switch organization</Button>
        <NavLink end to="/management">Overview</NavLink>
        <NavLink to="/management/projects">Projects</NavLink>
        <div className="sidebar-note">CONSTRUCTION MANAGEMENT<br /><span>Keep your projects moving.</span></div>
      </aside>}
      <main className="management-content">
        {authError ? <Alert type="error" showIcon message="Sign-in failed" description={authError} /> :
          !account ? <div className="loading-view"><Spin /> Signing in...</div> :
          !Array.isArray(memberships) ? <div className="page-container"><Alert type="error" showIcon message="Memberships unavailable" description="The sign-in response did not include memberships. Please sign in again." /></div> :
          !membership ? <div className="page-container">
            <div className="page-heading"><div><div className="eyebrow">MANAGEMENT / WORKSPACE</div><Typography.Title level={1}>Choose an organization</Typography.Title><Typography.Paragraph>Select an organization to open its management dashboard.</Typography.Paragraph></div></div>
            <Card className="dashboard-card">
              {memberships.length > validMemberships.length && <Alert type="warning" showIcon message="Some memberships could not be displayed" description="Their organization details are incomplete." className="page-alert" />}
              {validMemberships.length === 0
                ? <Alert type="info" showIcon message="No organizations available" description={
                    <div>
                      <p>{memberships.length === 0
                        ? "Ask your administrator to add you to an organization, or create one."
                        : "Your membership details are incomplete. Please contact your administrator."}</p>
                      {userManagerUrl
                        ? <Button type="primary" href={`${userManagerUrl}/organisations/create`}>Create organization</Button>
                        : <Alert type="error" showIcon message="Organization creation is unavailable: VITE_USER_MANAGER_APP_URL is not configured." />}
                    </div>
                  } />
                : <List dataSource={validMemberships} renderItem={(item) => (
                    <List.Item key={item.id} actions={[<Button key="select" type="primary" onClick={() => selectOrganization(item)}>Open dashboard</Button>]}>
                      <List.Item.Meta title={item.organizationName} description={item.membershipRole} />
                    </List.Item>
                  )} />}
            </Card>
          </div> :
          <ManagementTokenContext.Provider key={`${account.id}-${membership.organizationId}`} value={{ token: account.token, membership }}><Outlet /></ManagementTokenContext.Provider>}
      </main>
    </div>
  );
}
