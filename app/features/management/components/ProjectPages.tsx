import { Alert, Button, Card, Form, Input, List, Popconfirm, Space, Spin, Tag, Typography, notification } from "antd";
import { ArrowLeftOutlined, ArrowRightOutlined, ProjectOutlined } from "@ant-design/icons";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { ApiError } from "../../../models/error";
import { projectApi } from "../api/projectApi";
import { ProjectCreateDTO } from "../models/project";
import { useManagement, useProjects } from "./useProjects";

const { Title, Paragraph, Text } = Typography;

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><Title level={1}>{title}</Title><Paragraph>{description}</Paragraph></div>{action}</div>;
}

export function ProjectListPage() {
  const { projects, loading, error, reload } = useProjects();
  return (
    <div className="page-container">
      <PageTitle eyebrow="MANAGEMENT / PROJECTS" title="Projects" description="View and manage your construction projects." action={<Link className="primary-link" to="create">+ New project</Link>} />
      {error && <Alert type="error" showIcon message="Unable to load projects" description={error} action={<Button onClick={reload}>Retry</Button>} className="page-alert" />}
      <Card className="dashboard-card">
        <div className="section-heading"><div><Title level={4}>All projects</Title><Text type="secondary">{!error && !loading ? `${projects.length} projects` : "Project portfolio"}</Text></div></div>
        {!error && <List loading={loading} locale={{ emptyText: "No projects found." }} dataSource={projects} renderItem={(project) => (
          <List.Item key={project.id} className="project-list-item">
            <Link className="project-row" to={String(project.id)}>
              <span className="project-avatar"><ProjectOutlined /></span>
              <span className="project-copy"><strong>{project.name}</strong><small>{project.code || `Project #${project.id}`}</small></span>
              <Tag color="cyan">{String(project.status).replace(/_/g, " ")}</Tag><ArrowRightOutlined />
            </Link>
          </List.Item>
        )} />}
      </Card>
    </div>
  );
}

type ProjectFormValues = {
  name: string;
  description?: string;
  startDate: string;
  expectedEndDate: string;
};

export function ProjectCreatePage() {
  const { token, membership } = useManagement();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();

  const createProject = async (values: ProjectFormValues) => {
    const request: ProjectCreateDTO = {
      organizationId: membership.organizationId,
      name: values.name.trim(),
      description: values.description?.trim() ?? "",
      startDate: `${values.startDate}T00:00:00`,
      expectedEndDate: `${values.expectedEndDate}T00:00:00`,
    };
    setSaving(true);
    try {
      await projectApi.createProject(request, token);
      navigate("/management/projects");
    } catch (error) {
      console.error("Failed to create project", error);
      notificationApi.error({ message: "Failed to create project", description: error instanceof Error ? error.message : "Unable to create project." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      {contextHolder}
      <Link to="/management/projects" className="back-link"><ArrowLeftOutlined /> All projects</Link>
      <PageTitle eyebrow="MANAGEMENT / PROJECTS" title="Create project" description="Add the details for your new construction project." />
      <Card className="dashboard-card form-card">
        <Title level={4}>Project information</Title>
        <Paragraph type="secondary">Creating a project for {membership.organizationName}.</Paragraph>
        <Form<ProjectFormValues> layout="vertical" onFinish={createProject} requiredMark="optional">
          <Form.Item name="name" label="Project name" rules={[{ required: true, whitespace: true, message: "Enter a project name." }]}><Input placeholder="e.g. Riverside development" /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} placeholder="Briefly describe this project" /></Form.Item>
          <Form.Item name="startDate" label="Start date" rules={[{ required: true, message: "Choose a start date." }]}><Input type="date" /></Form.Item>
          <Form.Item name="expectedEndDate" label="Expected end date" dependencies={["startDate"]} rules={[{ required: true, message: "Choose an expected end date." }, ({ getFieldValue }) => ({ validator(_, value) { return !value || !getFieldValue("startDate") || value >= getFieldValue("startDate") ? Promise.resolve() : Promise.reject(new Error("End date must be on or after the start date.")); } })]}><Input type="date" /></Form.Item>
          <Button type="primary" htmlType="submit" loading={saving}>Create project</Button>
        </Form>
      </Card>
    </div>
  );
}

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const { projects, loading, error, reload } = useProjects();
  const { token } = useManagement();
  const [completing, setCompleting] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();
  const project = projects.find((item) => String(item.id) === projectId);

  const completeProject = async () => {
    if (!project || completing) return;
    setCompleting(true);
    try {
      await projectApi.completeProject(project.id, token);
      reload();
    } catch (err) {
      console.error("Failed to complete project", err);
      notificationApi.error({ message: "Failed to complete project", description: err instanceof ApiError && typeof err.details === "string" ? err.details : err instanceof Error ? err.message : "Unable to complete project." });
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="page-container">
      {contextHolder}
      <Link to="/management/projects" className="back-link"><ArrowLeftOutlined /> All projects</Link>
      {loading ? <Spin /> : error ? <Alert type="error" showIcon message="Unable to load project" description={error} action={<Button onClick={reload}>Retry</Button>} /> : !project ? <Alert type="warning" showIcon message="Project not found" /> : (
        <>
          <PageTitle eyebrow="MANAGEMENT / PROJECTS / DETAILS" title={project.name} description={project.description || "Construction project overview."} action={
            <Space wrap>
              {String(project.status) !== "COMPLETED" && <Popconfirm title="Complete this project?" description="The actual end date will be today in UTC." onConfirm={completeProject} okText="Complete">
                <Button loading={completing}>Complete project</Button>
              </Popconfirm>}
              <Link className="primary-link" to="sites">View sites <ArrowRightOutlined /></Link>
            </Space>
          } />
          <Card className="dashboard-card">
            <div className="section-heading"><div><Title level={4}>Project details</Title><Text type="secondary">Overview and key dates</Text></div><Tag color="cyan">{String(project.status).replace(/_/g, " ")}</Tag></div>
            <div className="detail-grid">
              <div><small>PROJECT CODE</small><strong>{project.code || "—"}</strong></div>
              <div><small>ORGANIZATION ID</small><strong>{project.organizationId}</strong></div>
              <div><small>START DATE</small><strong>{project.startDate ? String(project.startDate).slice(0, 10) : "—"}</strong></div>
              <div><small>EXPECTED END DATE</small><strong>{project.expectedEndDate ? String(project.expectedEndDate).slice(0, 10) : "—"}</strong></div>
              <div><small>ACTUAL END DATE</small><strong>{project.actualEndDate ? String(project.actualEndDate).slice(0, 10) : "—"}</strong></div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
