import { createContext, useContext, useEffect, useState } from "react";
import { projectApi } from "../api/projectApi";
import { ProjectDetailsDTO } from "../models/project";

export const ManagementTokenContext = createContext<string | null>(null);

export function useManagementToken() {
  const token = useContext(ManagementTokenContext);
  if (!token) throw new Error("Management authentication is required.");
  return token;
}

export function useProjects() {
  const token = useManagementToken();
  const [projects, setProjects] = useState<ProjectDetailsDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    projectApi.getAllProjects(token)
      .then((data) => { if (active) setProjects(data); })
      .catch((err: unknown) => {
        if (active) {
          console.error("Failed to load projects", err);
          setError(err instanceof Error ? err.message : "Unable to load projects.");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, retry]);

  return { projects, loading, error, reload: () => setRetry((value) => value + 1) };
}
