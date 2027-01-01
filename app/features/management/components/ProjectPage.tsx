import { useNavigate, useParams } from "react-router-dom";
import { useAccount } from "../../../store/account/AccountContext";
import ProjectDetails from "./ProjectDetails";

export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accountState } = useAccount();
  const projectId = id ? Number(id) : NaN;

  if (!Number.isInteger(projectId) || projectId <= 0) {
    return <div>Invalid project id</div>;
  }

  return (
    <ProjectDetails
      rentalProfileId={projectId}
      token={accountState.accountDetails?.token ?? null}
      onBack={() => navigate("/management")}
    />
  );
}
