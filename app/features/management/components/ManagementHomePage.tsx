import { ArrowRightOutlined } from "@ant-design/icons";
import { Button, Card, List, notification, Typography } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MembershipDetailsDTO, AccountState } from "../../../models/user";
import { useAccount } from "../../../store/account/AccountContext";

const { Paragraph, Title } = Typography;
const authUrl = import.meta.env.VITE_AUTH_URL?.trim();

function isTokenExpired(token?: string): boolean {
  if (!token) {
    return true;
  }

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) {
      return true;
    }

    const payload = JSON.parse(atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload?.exp !== "number" || Date.now() >= payload.exp * 1000;
  } catch (error) {
    console.error("Failed to decode JWT", error);
    return true;
  }
}

export default function ManagementHomePage() {
  const [searchParams] = useSearchParams();
  const accountStateString = searchParams.get("state");
  const [notificationApi, contextHolder] = notification.useNotification();
  const { accountState, dispatchAccountState } = useAccount();
  const [memberships, setMemberships] = useState<MembershipDetailsDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const redirectToAuth = () => {
      if (!authUrl) {
        console.error("VITE_AUTH_URL is not configured.");
        notificationApi.error({
          message: "Sign-in unavailable",
          description: "VITE_AUTH_URL is not configured.",
        });
        setLoading(false);
        return;
      }

      const authRedirect = new URL(authUrl);
      authRedirect.searchParams.set("outGoingUrl", `${window.location.origin}/management`);
      authRedirect.searchParams.set("phoneNumber", "");
      window.location.assign(authRedirect.toString());
    };

    if (!accountStateString) {
      redirectToAuth();
      return;
    }

    try {
      const receivedAccountState = JSON.parse(accountStateString) as AccountState;
      const accountDetails = receivedAccountState.accountDetails;
      if (!accountDetails) {
        console.error("Account state payload is missing accountDetails");
        notificationApi.error({
          message: "Sign-in failed",
          description: "The sign-in response did not include account details.",
        });
        setLoading(false);
        return;
      }

      if (isTokenExpired(accountDetails.token)) {
        notificationApi.error({
          message: "Session expired",
          description: "Your sign-in session has expired. Please sign in again.",
        });
        dispatchAccountState({ type: "LOGOUT" });
        redirectToAuth();
        return;
      }

      setMemberships(accountDetails.userDetails.memberships ?? []);
      if (!accountState.accountDetails || accountState.accountDetails.token !== accountDetails.token) {
        dispatchAccountState({ type: "FETCH_SUCCESS", payload: accountDetails });
      }
      setLoading(false);
    } catch (error) {
      console.error("Failed to parse account state from URL", error);
      notificationApi.error({
        message: "Sign-in failed",
        description: "The sign-in response could not be read.",
      });
      setLoading(false);
    }
  }, [accountState.accountDetails, accountStateString, dispatchAccountState, notificationApi]);

  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "48px 24px" }}>
      {contextHolder}
      <Card style={{ borderRadius: 16 }}>
        <Title level={2}>Management</Title>
        <Paragraph type="secondary">Choose an organization to manage its construction projects.</Paragraph>

        {loading ? (
          <Paragraph>Loading your management workspaces...</Paragraph>
        ) : memberships.length > 0 ? (
          <List
            dataSource={memberships}
            renderItem={(membership) => (
              <List.Item
                actions={[
                  <Button
                    key={membership.id}
                    type="link"
                    icon={<ArrowRightOutlined />}
                    onClick={() => navigate(`/management/projects/${membership.organizationId}`)}
                  >
                    Open workspace
                  </Button>,
                ]}
              >
                <List.Item.Meta title={membership.organizationName} />
              </List.Item>
            )}
          />
        ) : (
          <Paragraph>You need to be part of an organization to manage projects.</Paragraph>
        )}
      </Card>
    </main>
  );
}
