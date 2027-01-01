import { Alert, Button, Card, Col, Row, Skeleton, Tag, Typography } from "antd";
import { ArrowRightOutlined, AppstoreOutlined, CheckCircleOutlined, ClockCircleOutlined, ProjectOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useManagement, useProjects } from "./useProjects";

const { Title, Text, Paragraph } = Typography;

export default function ManagementHomePage() {
  const { projects, loading, error, reload } = useProjects();
  const { membership } = useManagement();
  const count = (status: string) => projects.filter((project) => String(project.status).toUpperCase() === status).length;
  const metrics = [
    { label: "Total projects", value: projects.length, icon: <AppstoreOutlined />, color: "teal" },
    { label: "In progress", value: count("IN_PROGRESS"), icon: <ProjectOutlined />, color: "blue" },
    { label: "In planning", value: count("PLANNING"), icon: <ClockCircleOutlined />, color: "amber" },
    { label: "Completed", value: count("COMPLETED"), icon: <CheckCircleOutlined />, color: "green" },
  ];

  return (
    <div className="page-container">
      <div className="page-heading">
        <div><div className="eyebrow">YOUR WORKSPACE / OVERVIEW</div><Title level={1}>Management dashboard</Title><Paragraph>Track projects for {membership.organizationName}.</Paragraph></div>
        <Link to="/management/projects/create" className="primary-link">+ New project</Link>
      </div>
      {error && <Alert type="error" showIcon message="Unable to load projects" description={error} action={<Button onClick={reload}>Retry</Button>} className="page-alert" />}
      <Row gutter={[16, 16]}>
        {metrics.map((metric) => (
          <Col key={metric.label} xs={24} sm={12} xl={6}>
            <Card className="metric-card">
              <div className={`metric-icon ${metric.color}`}>{metric.icon}</div>
              <Text className="metric-label">{metric.label}</Text>
              <div className="metric-value">{loading ? "—" : error ? "—" : metric.value}</div>
              <Text className="metric-caption">Projects</Text>
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={[20, 20]} className="dashboard-row">
        <Col xs={24} lg={16}>
          <Card className="dashboard-card">
            <div className="section-heading"><div><Title level={4}>Projects</Title><Text type="secondary">Your construction projects</Text></div><Link to="/management/projects">View all <ArrowRightOutlined /></Link></div>
            {loading ? <Skeleton active paragraph={{ rows: 3 }} /> : error ? <Text type="secondary">Projects could not be loaded.</Text> :
              projects.length === 0 ? <div className="empty-panel">No projects yet. Create your first project to get started.</div> :
                projects.slice(0, 5).map((project) => (
                  <Link className="project-row" to={`/management/projects/${project.id}`} key={project.id}>
                    <span className="project-avatar"><ProjectOutlined /></span>
                    <span className="project-copy"><strong>{project.name}</strong><small>{project.code || `Project #${project.id}`}</small></span>
                    <Tag color="cyan">{String(project.status).replace(/_/g, " ")}</Tag><ArrowRightOutlined />
                  </Link>
                ))}
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card className="dashboard-card">
            <div className="section-heading"><div><Title level={4}>Quick actions</Title><Text type="secondary">Get straight to work</Text></div></div>
            <Link className="quick-action" to="/management/projects/create"><span className="quick-icon">+</span><span><strong>Create a project</strong><small>Set up a new construction project</small></span><ArrowRightOutlined /></Link>
            <Link className="quick-action" to="/management/projects"><span className="quick-icon"><ProjectOutlined /></span><span><strong>Browse projects</strong><small>View projects and their sites</small></span><ArrowRightOutlined /></Link>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
