import { createContext, useContext, useEffect, useState } from "react";
import { projectApi } from "../api/projectApi";
import { ProjectDetailsDTO } from "../models/project";
import { MembershipDetailsDTO } from "../../../models/user";

type ManagementContext = { token: string; membership: MembershipDetailsDTO };
export const ManagementTokenContext = createContext<ManagementContext | null>(null);

export function useManagement() {
  const context = useContext(ManagementTokenContext);
  if (!context) throw new Error("Management authentication and organization selection are required.");
  return context;
}

export function useProjects() {
  const { token, membership } = useManagement();
  const [projects, setProjects] = useState<ProjectDetailsDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    projectApi.getProjectsByOrganization(membership.organizationId, token)
      .then((data) => { if (active) setProjects(data); })
      .catch((err: unknown) => {
        if (active) {
          console.error("Failed to load projects", err);
          setError(err instanceof Error ? err.message : "Unable to load projects.");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, membership.organizationId, retry]);

  return { projects, loading, error, reload: () => setRetry((value) => value + 1) };
}
