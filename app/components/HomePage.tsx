import { ArrowRightOutlined, BuildOutlined, FileTextOutlined } from "@ant-design/icons";
import { Button, Card, Col, Layout, Row, Typography } from "antd";
import { useNavigate } from "react-router-dom";

const { Header, Content } = Layout;
const { Paragraph, Title } = Typography;

const options = [
  {
    title: "Management",
    description: "Manage construction projects and choose an organization workspace.",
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
    <Layout style={{ minHeight: "100vh", background: "#F8FAFC" }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          background: "#0F172A",
          padding: "0 24px",
        }}
      >
        <Title level={4} style={{ color: "#fff", margin: 0 }}>
          <span style={{ color: "#14B8A6" }}>Tante</span> Construction
        </Title>
      </Header>

      <Content style={{ padding: "64px 24px" }}>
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
      </Content>
    </Layout>
  );
}
