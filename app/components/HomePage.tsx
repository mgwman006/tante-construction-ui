import { ArrowRightOutlined, BuildOutlined, FileTextOutlined } from "@ant-design/icons";
import { Button, Card, Col, Row, Typography } from "antd";
import { useNavigate } from "react-router-dom";

const { Paragraph, Title } = Typography;

const options = [
  {
    title: "Management",
    description: "Oversee construction projects and track progress across your portfolio.",
    icon: <BuildOutlined />,
    path: "/management",
    color: "#0F766E",
    background: "#CCFBF1",
    action: "Go to management",
  },
  {
    title: "Site Reporting",
    description: "Open the onsite team workspace for site updates and daily reports.",
    icon: <FileTextOutlined />,
    path: "/site-reporting",
    color: "#2563EB",
    background: "#DBEAFE",
    action: "Go to site reporting",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", background: "#F8FAFC", padding: "64px 24px" }}>
        <main style={{ maxWidth: 1040, margin: "0 auto" }}>
          <div style={{ maxWidth: 680, marginBottom: 36 }}>
            <Title level={1} style={{ color: "#0F172A", fontSize: "clamp(34px, 5vw, 48px)" }}>
              Where would you like to go?
            </Title>
            <Paragraph style={{ color: "#64748B", fontSize: 16 }}>
              Choose the workspace that matches your role.
            </Paragraph>
          </div>

          <Row gutter={[20, 20]}>
            {options.map((option) => (
              <Col key={option.path} xs={24} md={12}>
                <Card
                  style={{
                    height: "100%",
                    borderRadius: 16,
                    borderColor: "#E2E8F0",
                    boxShadow: "0 12px 32px rgba(15, 23, 42, 0.06)",
                  }}
                  styles={{ body: { padding: 28 } }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      display: "grid",
                      placeItems: "center",
                      background: option.background,
                      color: option.color,
                      fontSize: 24,
                      marginBottom: 20,
                    }}
                  >
                    {option.icon}
                  </div>
                  <Title level={3} style={{ color: "#0F172A", marginBottom: 8 }}>
                    {option.title}
                  </Title>
                  <Paragraph style={{ minHeight: 48, color: "#64748B" }}>
                    {option.description}
                  </Paragraph>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ArrowRightOutlined />}
                    onClick={() => navigate(option.path)}
                    style={{ background: option.color, borderColor: option.color, fontWeight: 600 }}
                  >
                    {option.action}
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        </main>
    </div>
  );
}
