import { Button, Result } from "antd";
import { useNavigate } from "react-router-dom";

export default function SiteReportingPage() {
  const navigate = useNavigate();

  return (
    <Result
      status="info"
      title="Site Reporting"
      subTitle="The Site Reporting workspace is coming soon."
      extra={
        <Button type="primary" onClick={() => navigate("/")}>
          Back to home
        </Button>
      }
    />
  );
}
