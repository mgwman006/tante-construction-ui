import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { Link, useParams } from "react-router-dom";

const { Title, Paragraph } = Typography;

export function SiteListPage() {
  const { projectId } = useParams();
  return (
    <div className="page-container">
      <Link to={`/management/projects/${projectId}`} className="back-link"><ArrowLeftOutlined /> Project details</Link>
      <div className="page-heading"><div><div className="eyebrow">PROJECT / SITES</div><Title level={1}>Project sites</Title><Paragraph>Sites for project #{projectId}.</Paragraph></div><Link className="primary-link" to="create">+ New site</Link></div>
      <Card className="dashboard-card"><Title level={4}>All sites</Title><Alert type="info" showIcon message="Sites are not available yet" description="Site listing will be available when the site API is ready." /></Card>
    </div>
  );
}

export function SiteCreatePage() {
  const { projectId } = useParams();
  return (
    <div className="page-container">
      <Link to={`/management/projects/${projectId}/sites`} className="back-link"><ArrowLeftOutlined /> All sites</Link>
      <div className="page-heading"><div><div className="eyebrow">PROJECT / SITES</div><Title level={1}>Create site</Title><Paragraph>Add a site to project #{projectId}.</Paragraph></div></div>
      <Card className="dashboard-card form-card">
        <Alert type="info" showIcon message="Site creation is not available yet" description="The site API is not connected." className="page-alert" />
        <Form layout="vertical" disabled><Form.Item label="Site name"><Input placeholder="Enter a site name" /></Form.Item><Form.Item label="Description"><Input.TextArea rows={3} placeholder="Describe this site" /></Form.Item><Button type="primary" disabled>Create site</Button></Form>
      </Card>
    </div>
  );
}

export function SiteDetailPage() {
  const { projectId, siteId } = useParams();
  return (
    <div className="page-container">
      <Link to={`/management/projects/${projectId}/sites`} className="back-link"><ArrowLeftOutlined /> All sites</Link>
      <div className="page-heading"><div><div className="eyebrow">PROJECT / SITES / DETAILS</div><Title level={1}>Site details</Title><Paragraph>Site #{siteId} in project #{projectId}.</Paragraph></div></div>
      <Card className="dashboard-card"><Alert type="info" showIcon message="Site details are not available yet" description="Site details will be available when the site API is ready." /></Card>
    </div>
  );
}
