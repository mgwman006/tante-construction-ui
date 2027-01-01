
import {
  Button,
  Card,
  Col,
  Row,
  Timeline,
  Typography,
  Badge,
  Tag,
  notification,
  Modal,
  Form,
  Input,
  Select,
} from "antd";
import {
  ArrowRightOutlined,
  HomeOutlined,
  DollarOutlined,
  TeamOutlined,
  BarChartOutlined,
  PlayCircleOutlined,
  CheckCircleFilled,
  ThunderboltFilled,
  SafetyCertificateFilled,
  MobileFilled,
  RightCircleFilled,
} from "@ant-design/icons";
import { useSearchParams, useNavigate } from "react-router-dom";
import { AccountState, MembershipDetailsDTO } from "../models/user";
import { useAccount } from "../store/account/AccountContext";
import { useEffect, useState } from "react";
import { handleApiError } from "../utilities/error-handler";

const { Title, Paragraph, Text } = Typography;

// ─── Brand tokens ───────────────────────────────────────────
const NAVY = "#0F172A";
const TEAL = "#0F766E";
const TEAL_L = "#14B8A6";
const AMBER = "#D4A017";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const OFF = "#F8FAFC";

const authUrl = import.meta.env.VITE_AUTH_URL?.trim();
const projectManagerUrl = import.meta.env.VITE_PROJECT_MANAGER_UI_URL?.trim();

function isTokenExpired(token?: string): boolean {
  if (!token) {
    return true;
  }

  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return true;
    }

    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    const exp = payload?.exp;

    if (typeof exp !== "number") {
      return true;
    }

    return Date.now() >= exp * 1000;
  } catch (error) {
    console.error("Failed to decode JWT", error);
    return true;
  }
}

export default function HomePage() 
{
  const [searchParams] = useSearchParams();
  const accountStateString = searchParams.get("state");
  const [notificationApi, contextHolder] = notification.useNotification();
  const { accountState, dispatchAccountState } = useAccount();
  const [memberships, setMemberships] = useState<MembershipDetailsDTO[]>([]);
  const [form] = Form.useForm();
  const navigate = useNavigate();


  const navigateToAuth = (nextApp: string = "project-manager", phone?: string) => {
    if (!authUrl) {
      console.error("VITE_AUTH_URL is not configured.");
      return;
    }

    const outGoingUrlValue = nextApp === "project-manager" ? projectManagerUrl : null;
    if (!outGoingUrlValue) {
      console.error("Unable to resolve outgoing URL for auth redirect.");
      return;
    }

    const url = `${authUrl}?outGoingUrl=${encodeURIComponent(outGoingUrlValue)}&phoneNumber=${encodeURIComponent("")}`;
    window.location.href = url;
  };

  useEffect(() => {
    if (!accountStateString) {
      navigateToAuth();
      return;
    }

    try {
      const receivedAccountState: AccountState = JSON.parse(accountStateString);
      const accountDetails = receivedAccountState.accountDetails;
      if (!accountDetails) {
        console.error("Account state payload is missing accountDetails");
        return;
      }

      if (isTokenExpired(accountDetails.token)) {
        notificationApi.error({
          message: "Session expired",
          description: "Your sign-in session has expired. Please sign in again.",
        });
        dispatchAccountState({ type: "LOGOUT" });
        navigateToAuth();
        return;
      }

      setMemberships(accountDetails.userDetails.memberships);

      if (!accountState.accountDetails || accountState.accountDetails.token !== accountDetails.token) {
        dispatchAccountState({ type: "FETCH_SUCCESS", payload: accountDetails });
      }

    } catch (error) {
      console.error("Failed to parse account state from URL", error);
    }
  }, []);

 

  

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {contextHolder}

      {
        memberships.length > 0 ? (
          <Card style={{ margin: "20px" }}>
            <Title level={4}>Select Rental Profile</Title>
            {memberships.map((membership) => (
              <Card
                key={membership.id}
                style={{ marginBottom: "10px", cursor: "pointer" }}
                hoverable
                onClick={() => {
                  navigate(`/rental-profile/${membership.organizationId}`);
                }}
              >
                <Row gutter={16}>
                  <Col span={12}>
                    {membership.organizationName} <ArrowRightOutlined style={{ color: TEAL_L, marginLeft: 8 }} />
                  </Col>
                </Row>
              </Card>
            ))}
          </Card>
        )   
       : (
        <p>You need to be part of an organization to manage projects.</p>
      )
     }
    </div>

  );
}
