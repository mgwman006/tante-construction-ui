import { Alert, Button, Card, Collapse, Form, Input, List, Modal, Popconfirm, Spin, Tag, Typography, notification } from "antd";
import { ArrowLeftOutlined, PlusOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError } from "../../../models/error";
import { siteApi } from "../api/siteApi";
import { SiteDetailsDTO, SiteTaskDTO } from "../models/site";
import { parseRouteId } from "./SitePages";
import { useManagement } from "./useProjects";

const { Title, Paragraph, Text } = Typography;

type PlanFormValues = {
  name: string;
  description?: string;
  startDate: string;
  expectedEndDate: string;
};

function errorMessage(error: unknown): string {
  if (error instanceof ApiError && typeof error.details === "string") return error.details;
  if (error instanceof ApiError && error.details) return Object.values(error.details).join(" ");
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function orderByStart<T extends { startDate: string; id: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.id - b.id);
}

export default function SiteDetailPage() {
  const { projectId: projectIdParam, siteId: siteIdParam } = useParams();
  const projectId = parseRouteId(projectIdParam);
  const siteId = parseRouteId(siteIdParam);
  const { token } = useManagement();
  const [site, setSite] = useState<SiteDetailsDTO | null>(null);
  const [tasks, setTasks] = useState<SiteTaskDTO[]>([]);
  const [expandedTasks, setExpandedTasks] = useState<Set<number>>(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [modal, setModal] = useState<"task" | "activity" | null>(null);
  const [selectedTask, setSelectedTask] = useState<SiteTaskDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState<string | null>(null);
  const [form] = Form.useForm<PlanFormValues>();
  const [notificationApi, contextHolder] = notification.useNotification();

  useEffect(() => {
    if (projectId === null || siteId === null) return;
    let active = true;
    setLoading(true);
    setError(null);
    setSite(null);
    setTasks([]);
    setExpandedTasks(new Set());
    siteApi.getSite(siteId, token)
      .then((data) => {
        if (data.projectId !== projectId) throw new Error("This site does not belong to the selected project.");
        return siteApi.getTasks(siteId, token).then((items) => ({ data, items }));
      })
      .then(({ data, items }) => {
        if (active) {
          setSite(data);
          setTasks(items);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          console.error("Failed to load site planning", err);
          setError(errorMessage(err));
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [projectId, siteId, token, retry]);

  const openForm = (kind: "task" | "activity", task: SiteTaskDTO | null = null) => {
    form.resetFields();
    setSelectedTask(task);
    setModal(kind);
  };

  const saveItem = async (values: PlanFormValues) => {
    if (siteId === null || !modal || saving) return;
    const request = {
      name: values.name.trim(),
      description: values.description?.trim() ?? "",
      startDate: values.startDate,
      expectedEndDate: values.expectedEndDate,
    };
    setSaving(true);
    try {
      if (modal === "task") {
        const task = await siteApi.createTask(siteId, request, token);
        setTasks((current) => orderByStart([...current, task]));
      } else {
        if (!selectedTask) throw new Error("Select a task before adding an activity.");
        const activity = await siteApi.createActivity(siteId, selectedTask.id, request, token);
        setTasks((current) => current.map((task) => task.id === selectedTask.id
          ? { ...task, activities: orderByStart([...task.activities, activity]) }
          : task));
        setExpandedTasks((current) => new Set(current).add(selectedTask.id));
      }
      setModal(null);
      form.resetFields();
    } catch (err) {
      console.error("Failed to save planning item", err);
      notificationApi.error({ message: `Failed to create ${modal}`, description: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const completeTask = async (task: SiteTaskDTO) => {
    if (siteId === null || completing) return;
    setCompleting(`task-${task.id}`);
    try {
      const completed = await siteApi.completeTask(siteId, task.id, token);
      setTasks((current) => current.map((item) => item.id === task.id ? completed : item));
    } catch (err) {
      console.error("Failed to complete task", err);
      notificationApi.error({ message: "Failed to complete task", description: errorMessage(err) });
    } finally {
      setCompleting(null);
    }
  };

  const completeActivity = async (taskId: number, activityId: number) => {
    if (siteId === null || completing) return;
    setCompleting(`activity-${activityId}`);
    try {
      const completed = await siteApi.completeActivity(siteId, taskId, activityId, token);
      setTasks((current) => current.map((task) => task.id === taskId
        ? { ...task, activities: task.activities.map((item) => item.id === activityId ? completed : item) }
        : task));
    } catch (err) {
      console.error("Failed to complete activity", err);
      notificationApi.error({ message: "Failed to complete activity", description: errorMessage(err) });
    } finally {
      setCompleting(null);
    }
  };

  if (projectId === null || siteId === null) {
    return <div className="page-container"><Alert type="error" showIcon message="Invalid project or site ID" /></div>;
  }

  const address = site?.location?.address;
  const addressText = address
    ? [address.streetName, address.ward, address.district, address.city, address.region, address.country].filter(Boolean).join(", ")
    : null;

  return (
    <div className="page-container">
      {contextHolder}
      <Link to={`/management/projects/${projectId}/sites`} className="back-link"><ArrowLeftOutlined /> All sites</Link>
      {loading ? <Spin /> : error ? (
        <Alert type="error" showIcon message="Unable to load site" description={error} action={<Button onClick={() => setRetry((value) => value + 1)}>Retry</Button>} />
      ) : site && (
        <>
          <div className="page-heading">
            <div><div className="eyebrow">PROJECT / SITES / DETAILS</div><Title level={1}>{site.name}</Title><Paragraph>{site.description || "Plan and track work for this site."}</Paragraph></div>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm("task")}>Add task</Button>
          </div>
          <Card className="dashboard-card site-details-card">
            <div className="section-heading"><div><Title level={4}>Site details</Title><Text type="secondary">Site #{site.id}</Text></div><Tag color="cyan">{site.siteStatus.replace(/_/g, " ")}</Tag></div>
            <div className="detail-grid">
              <div><small>LOCATION</small><strong>{addressText || (site.propertyId ? `Property #${site.propertyId}` : "Not provided")}</strong></div>
              <div><small>LATITUDE</small><strong>{site.location?.latitude ?? "—"}</strong></div>
              <div><small>LONGITUDE</small><strong>{site.location?.longitude ?? "—"}</strong></div>
            </div>
          </Card>
          <Card className="dashboard-card site-planning-card">
            <div className="section-heading"><div><Title level={4}>Tasks &amp; activities</Title><Text type="secondary">Plan tasks and their activities on the site timeline.</Text></div></div>
            {tasks.length === 0 ? <div className="empty-panel">No tasks yet. Add a task to start planning.</div> : (
              <div className="planning-list">
                {tasks.map((task) => (
                  <section className="planning-task" key={task.id} aria-labelledby={`task-heading-${task.id}`}>
                    <div className="planning-task-heading">
                      <div>
                        <Title level={5} id={`task-heading-${task.id}`}>{task.name} {task.actualEndDate && <Tag color="green">Completed</Tag>}</Title>
                        {task.description && <Paragraph>{task.description}</Paragraph>}
                        <Text type="secondary">Start: {task.startDate} · Expected end: {task.expectedEndDate} · Actual end: {task.actualEndDate ?? "Not completed"}</Text>
                        {!task.actualEndDate && task.activities.some((activity) => !activity.actualEndDate) && <div><Text type="secondary">Complete all activities before completing this task.</Text></div>}
                      </div>
                      {!task.actualEndDate && <div className="planning-actions">
                        <Button icon={<PlusOutlined />} onClick={() => openForm("activity", task)} disabled={!!completing}>Add activity</Button>
                        <Popconfirm title="Complete this task?" description="The actual end date will be today in UTC." onConfirm={() => completeTask(task)} okText="Complete">
                          <Button disabled={!!completing || task.activities.some((activity) => !activity.actualEndDate)} loading={completing === `task-${task.id}`}>Complete task</Button>
                        </Popconfirm>
                      </div>}
                    </div>
                    <Collapse
                      ghost
                      activeKey={expandedTasks.has(task.id) ? ["activities"] : []}
                      onChange={(keys) => setExpandedTasks((current) => {
                        const next = new Set(current);
                        if (keys.includes("activities")) next.add(task.id);
                        else next.delete(task.id);
                        return next;
                      })}
                      items={[{
                        key: "activities",
                        label: `Activities (${task.activities.length})`,
                        children: (
                          <List
                            size="small"
                            locale={{ emptyText: "No activities yet." }}
                            dataSource={task.activities}
                            renderItem={(activity) => (
                              <List.Item key={activity.id} extra={!activity.actualEndDate && (
                                <Popconfirm title="Complete this activity?" description="The actual end date will be today in UTC." onConfirm={() => completeActivity(task.id, activity.id)} okText="Complete">
                                  <Button size="small" disabled={!!completing} loading={completing === `activity-${activity.id}`}>Complete activity</Button>
                                </Popconfirm>
                              )}>
                                <div className="planning-activity">
                                  <strong>{activity.name} {activity.actualEndDate && <Tag color="green">Completed</Tag>}</strong>
                                  {activity.description && <span>{activity.description}</span>}
                                  <Text type="secondary">Start: {activity.startDate} · Expected end: {activity.expectedEndDate} · Actual end: {activity.actualEndDate ?? "Not completed"}</Text>
                                </div>
                              </List.Item>
                            )}
                          />
                        ),
                      }]}
                    />
                  </section>
                ))}
              </div>
            )}
          </Card>
          <Modal title={modal === "activity" ? `Add activity to ${selectedTask?.name ?? "task"}` : "Add task"} open={modal !== null} onCancel={() => { if (!saving) setModal(null); }} onOk={() => form.submit()} confirmLoading={saving} okText={modal === "activity" ? "Add activity" : "Add task"} cancelButtonProps={{ disabled: saving }} closable={!saving} maskClosable={!saving}>
            <Form<PlanFormValues> form={form} layout="vertical" onFinish={saveItem} requiredMark="optional">
              <Form.Item name="name" label="Name" rules={[{ required: true, whitespace: true, message: "Enter a name." }, { max: 255, message: "Name must be at most 255 characters." }]}><Input maxLength={255} /></Form.Item>
              <Form.Item name="description" label="Description" rules={[{ max: 2000, message: "Description must be at most 2000 characters." }]}><Input.TextArea rows={3} maxLength={2000} /></Form.Item>
              {modal === "activity" && selectedTask && <Paragraph type="secondary">Activity dates must be within {selectedTask.startDate} – {selectedTask.expectedEndDate}.</Paragraph>}
              <Form.Item name="startDate" label="Start date" rules={[
                { required: true, message: "Choose a start date." },
                { validator: (_, value: string | undefined) => !value || !selectedTask || modal !== "activity" || (value >= selectedTask.startDate && value <= selectedTask.expectedEndDate) ? Promise.resolve() : Promise.reject(new Error("Start date must be within the task's dates.")) },
              ]}><Input type="date" min={modal === "activity" ? selectedTask?.startDate : undefined} max={modal === "activity" ? selectedTask?.expectedEndDate : undefined} /></Form.Item>
              <Form.Item name="expectedEndDate" label="Expected end date" dependencies={["startDate"]} rules={[
                { required: true, message: "Choose an expected end date." },
                ({ getFieldValue }) => ({ validator(_, value: string | undefined) {
                  if (value && getFieldValue("startDate") && value < getFieldValue("startDate")) return Promise.reject(new Error("Expected end date must be on or after the start date."));
                  if (value && modal === "activity" && selectedTask && (value < selectedTask.startDate || value > selectedTask.expectedEndDate)) return Promise.reject(new Error("Expected end date must be within the task's dates."));
                  return Promise.resolve();
                } }),
              ]}><Input type="date" min={modal === "activity" ? selectedTask?.startDate : undefined} max={modal === "activity" ? selectedTask?.expectedEndDate : undefined} /></Form.Item>
            </Form>
          </Modal>
        </>
      )}
    </div>
  );
}
