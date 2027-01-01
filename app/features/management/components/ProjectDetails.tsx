import { useEffect, useState } from "react";
import { Button, Card, Col, Row, Space, Spin, List, Typography, notification, Modal, Form, Input, InputNumber } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { ProjectDetailsDTO, ProjectCreateDTO} from "../models/project";
import { projectApi } from "../api/projectApi";

const { Title, Text } = Typography;

type ProjectDetailsProps = {
  rentalProfileId: number;
  token: string | null;
  onBack: () => void;
};

export default function ProjectDetails({ rentalProfileId, token, onBack }: ProjectDetailsProps) {
  const [profile, setProfile] = useState<ProjectDetailsDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [leases, setLeases] = useState<ProjectDetailsDTO[]>([]);
  const [leasesLoading, setLeasesLoading] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [displayCount, setDisplayCount] = useState<number>(5);
  const [createForm] = Form.useForm();
  const [notificationApi, contextHolder] = notification.useNotification();

  const loadProfile = async () => {
    if (!token) {
      notificationApi.error({
        message: "Authentication Required",
        description: "Please sign in again to load project details.",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await projectApi.getProjectDetails(0, token);
      setProfile(data);
    } catch (error: any) {
      notificationApi.error({
        message: "Failed to load profile",
        description: error?.message ?? "Unable to fetch project details.",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadLeases = async () => {
    if (!token) {
      return;
    }

    setLeasesLoading(true);
    try {
      const data = await projectApi.getAllProjects(token);
      setLeases(data);
    } catch (error: any) {
      notificationApi.error({ message: "Failed to load leases", description: error?.message ?? "" });
    } finally {
      setLeasesLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadLeases();
  }, [rentalProfileId, token]);

  const loadMore = () => setDisplayCount((c) => c + 5);



  return (
    <div style={{ padding: 24 }}>
      {contextHolder}
      <Card>
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <Button icon={<ArrowLeftOutlined />} onClick={onBack} />
              <Title level={4} style={{ margin: 0 }}>
                {profile ? `${profile.name}` : "No Profile Name"} {profile ? (profile.description) : ""}
              </Title>
            </Space>
          </Col>
        </Row>
      </Card>

        <Card style={{ marginTop: 24 }}>
            <Row justify="space-between" align="middle">
                <Col>
                    <Title level={5}>Projects</Title>
                </Col>
                <Col>
                    <Button type="primary" onClick={() => setCreateVisible(true)}>Create Project</Button>
                </Col>
            </Row>

            <div style={{ marginTop: 16 }}>
              <List
                dataSource={leases.slice(0, displayCount)}
                loading={leasesLoading}
                renderItem={(lease) => (
                  <List.Item key={lease.id} style={{ padding: 8 }}>
                    <Card style={{ width: '100%' }}>
                      <Row justify="space-between" align="middle">
                        <Col>
                          <Text strong>{lease.name ?? lease.description ?? `Project #${lease.id}`}</Text>
                        </Col>
                      </Row>
                    </Card>
                  </List.Item>
                )}
              />

              {displayCount < leases.length && (
                <div style={{ textAlign: 'center', marginTop: 12 }}>
                  <Button onClick={loadMore}>Load more</Button>
                </div>
              )}
            </div>
        </Card>

      {/* Create Project Modal */}
      <Modal
        title="Create Project"
        visible={createVisible}
        onCancel={() => setCreateVisible(false)}
        footer={null}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={async (values) => {
            if (!token) {
              notificationApi.error({
                message: "Authentication Required",
                description: "Please sign in again to create a lease.",
              });
              return;
            }

            const newLease: ProjectCreateDTO = {
              organizationId: values.organizationId,
              name: values.name,
              description: values.description,
              startDate: values.startDate,
              expectedEndDate: values.expectedEndDate,
            };

            try {
              await projectApi.createProject(newLease, token);
              notificationApi.success({
                message: "Project Created",
                description: "The project has been successfully created.",
              });
              setCreateVisible(false);
              createForm.resetFields();
              loadLeases(); // Refresh the leases list
            } catch (error: any) {
              notificationApi.error({
                message: "Failed to create project",
                description: error?.message ?? "Unable to create project.",
              });
            }
          }}
        >
          <Form.Item name="unitId" label="Unit ID" rules={[{ required: true, message: "Please input the unit ID!" }]}>
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="tenantName" label="Tenant Name" rules={[{ required: true, message: "Please input the tenant name!" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="rentAmount" label="Rent Amount" rules={[{ required: true, message: "Please input the rent amount!" }]}>
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="rentPeriod" label="Rent Period" rules={[{ required: true, message: "Please input the rent period!" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="requiredDeposit" label="Required Deposit" rules={[{ required: true, message: "Please input the required deposit!" }]}>
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="currency" label="Currency" rules={[{ required: true, message: "Please input the currency!" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="startDate" label="Start Date" rules={[{ required: true, message: "Please input the start date!" }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item name="expectedEndDate" label="Expected End Date" rules={[{ required: true, message: "Please input the expected end date!" }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Create Project
            </Button>
          </Form.Item>
        </Form>
      </Modal>
  
      
    </div>
  );
}
