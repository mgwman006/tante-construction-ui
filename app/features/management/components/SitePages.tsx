import { Alert, Button, Card, Form, Input, InputNumber, List, Radio, Tag, Typography, notification } from "antd";
import { ArrowLeftOutlined, EnvironmentOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAccount } from "../../../store/account/AccountContext";
import { siteApi } from "../api/siteApi";
import { SiteCreateDTO, SiteDetailsDTO } from "../models/site";
import { useManagement } from "./useProjects";

const { Title, Paragraph, Text } = Typography;

function parseProjectId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export function SiteListPage() {
  const { projectId: projectIdParam } = useParams();
  const projectId = parseProjectId(projectIdParam);
  const { token } = useManagement();
  const [sites, setSites] = useState<SiteDetailsDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (projectId === null) return;
    let active = true;
    setLoading(true);
    setError(null);
    siteApi.getSitesByProject(projectId, token)
      .then((data) => { if (active) setSites(data); })
      .catch((err: unknown) => {
        if (active) {
          console.error("Failed to load sites", err);
          setError(err instanceof Error ? err.message : "Unable to load sites.");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [projectId, token, retry]);

  if (projectId === null) {
    return <div className="page-container"><Alert type="error" showIcon message="Invalid project ID" /></div>;
  }

  return (
    <div className="page-container">
      <Link to={`/management/projects/${projectId}`} className="back-link"><ArrowLeftOutlined /> Project details</Link>
      <div className="page-heading"><div><div className="eyebrow">PROJECT / SITES</div><Title level={1}>Project sites</Title><Paragraph>Sites for project #{projectId}.</Paragraph></div><Link className="primary-link" to="create">+ New site</Link></div>
      {error && <Alert type="error" showIcon message="Unable to load sites" description={error} action={<Button onClick={() => setRetry((value) => value + 1)}>Retry</Button>} className="page-alert" />}
      <Card className="dashboard-card">
        <div className="section-heading"><div><Title level={4}>All sites</Title><Text type="secondary">{!error && !loading ? `${sites.length} sites` : "Project sites"}</Text></div></div>
        {!error && <List loading={loading} locale={{ emptyText: "No sites found." }} dataSource={sites} renderItem={(site) => (
          <List.Item key={site.id} className="project-list-item">
            <div className="project-row">
              <span className="project-avatar"><EnvironmentOutlined /></span>
              <span className="project-copy"><strong>{site.name}</strong><small>{site.description || `Site #${site.id}`}</small></span>
              <Tag color="cyan">{site.siteStatus.replace(/_/g, " ")}</Tag>
            </div>
          </List.Item>
        )} />}
      </Card>
    </div>
  );
}

type SiteFormValues = {
  name: string;
  description?: string;
  locationType: "location" | "property";
  propertyId?: number;
  latitude?: number;
  longitude?: number;
  postalCode?: number;
  houseNumber?: number;
  streetName?: string;
  ward?: string;
  district?: string;
  city?: string;
  region?: string;
  country?: string;
};

const optionalText = (value?: string) => value?.trim() || null;

export function SiteCreatePage() {
  const { projectId: projectIdParam } = useParams();
  const projectId = parseProjectId(projectIdParam);
  const { token } = useManagement();
  const { accountState } = useAccount();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();
  const [form] = Form.useForm<SiteFormValues>();
  const locationType = Form.useWatch("locationType", form);

  const createSite = async (values: SiteFormValues) => {
    const accountId = accountState.accountDetails?.id;
    if (projectId === null || !Number.isSafeInteger(accountId) || !accountId || accountId < 1) {
      notificationApi.error({ message: "Failed to create site", description: "A valid project and signed-in account are required." });
      return;
    }
    if (values.locationType === "property" && (values.propertyId == null || !Number.isSafeInteger(values.propertyId) || values.propertyId < 1)) {
      notificationApi.error({ message: "Failed to create site", description: "Enter a valid property ID." });
      return;
    }

    const request: SiteCreateDTO = {
      name: values.name.trim(),
      description: values.description?.trim() ?? "",
      propertyId: values.locationType === "property" ? values.propertyId ?? null : null,
      location: values.locationType === "location" ? {
        latitude: values.latitude ?? null,
        longitude: values.longitude ?? null,
        address: {
          postalCode: values.postalCode ?? null,
          houseNumber: values.houseNumber ?? null,
          streetName: optionalText(values.streetName),
          ward: optionalText(values.ward),
          district: optionalText(values.district),
          city: optionalText(values.city),
          region: optionalText(values.region),
          country: optionalText(values.country),
        },
      } : null,
      createdByUserAccountId: accountId,
    };
    setSaving(true);
    try {
      await siteApi.createSite(projectId, request, token);
      navigate(`/management/projects/${projectId}/sites`);
    } catch (error) {
      console.error("Failed to create site", error);
      notificationApi.error({ message: "Failed to create site", description: error instanceof Error ? error.message : "Unable to create site." });
    } finally {
      setSaving(false);
    }
  };

  if (projectId === null) {
    return <div className="page-container"><Alert type="error" showIcon message="Invalid project ID" /></div>;
  }

  return (
    <div className="page-container">
      {contextHolder}
      <Link to={`/management/projects/${projectId}/sites`} className="back-link"><ArrowLeftOutlined /> All sites</Link>
      <div className="page-heading"><div><div className="eyebrow">PROJECT / SITES</div><Title level={1}>Create site</Title><Paragraph>Add a site to project #{projectId}.</Paragraph></div></div>
      <Card className="dashboard-card form-card">
        <Form<SiteFormValues> form={form} layout="vertical" initialValues={{ locationType: "location" }} onFinish={createSite} requiredMark="optional">
          <Form.Item name="name" label="Site name" rules={[{ required: true, whitespace: true, message: "Enter a site name." }]}><Input placeholder="Enter a site name" /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} placeholder="Describe this site" /></Form.Item>
          <Form.Item name="locationType" label="Site location"><Radio.Group options={[{ label: "New location", value: "location" }, { label: "Existing property", value: "property" }]} /></Form.Item>
          {locationType === "property" ? (
            <Form.Item name="propertyId" label="Property ID" rules={[{ required: true, type: "number", min: 1, max: Number.MAX_SAFE_INTEGER, message: "Enter a valid property ID." }, { type: "integer", message: "Property ID must be a whole number." }]}><InputNumber style={{ width: "100%" }} min={1} precision={0} /></Form.Item>
          ) : (
            <>
              <Form.Item name="latitude" label="Latitude" rules={[{ type: "number", min: -90, max: 90, message: "Enter a latitude between -90 and 90." }]}><InputNumber style={{ width: "100%" }} min={-90} max={90} /></Form.Item>
              <Form.Item name="longitude" label="Longitude" rules={[{ type: "number", min: -180, max: 180, message: "Enter a longitude between -180 and 180." }]}><InputNumber style={{ width: "100%" }} min={-180} max={180} /></Form.Item>
              <Title level={5}>Address</Title>
              <Form.Item name="streetName" label="Street name" rules={[{ required: true, whitespace: true, message: "Enter a street name." }]}><Input /></Form.Item>
              <Form.Item name="houseNumber" label="House number" rules={[{ type: "integer", min: 0, max: Number.MAX_SAFE_INTEGER, message: "Enter a valid house number." }]}><InputNumber style={{ width: "100%" }} min={0} precision={0} /></Form.Item>
              <Form.Item name="ward" label="Ward" rules={[{ required: true, whitespace: true, message: "Enter a ward." }]}><Input /></Form.Item>
              <Form.Item name="district" label="District" rules={[{ required: true, whitespace: true, message: "Enter a district." }]}><Input /></Form.Item>
              <Form.Item name="city" label="City"><Input /></Form.Item>
              <Form.Item name="region" label="Region" rules={[{ required: true, whitespace: true, message: "Enter a region." }]}><Input /></Form.Item>
              <Form.Item name="country" label="Country" rules={[{ required: true, whitespace: true, message: "Enter a country." }]}><Input /></Form.Item>
              <Form.Item name="postalCode" label="Postal code" rules={[{ type: "integer", min: 0, max: Number.MAX_SAFE_INTEGER, message: "Enter a valid postal code." }]}><InputNumber style={{ width: "100%" }} min={0} precision={0} /></Form.Item>
            </>
          )}
          <Button type="primary" htmlType="submit" loading={saving}>Create site</Button>
        </Form>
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
      <Card className="dashboard-card"><Alert type="info" showIcon message="Site details are not available yet" description="The site details screen is not connected yet." /></Card>
    </div>
  );
}
