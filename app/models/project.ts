import { MembershipDetailsDTO } from "./user";


export interface ProjectDetailsDTO
{
  id: number;
  organizationId: number;
  name: string;
  description: string;
  code: string;
  status: ProjectStatus;
  startDate: String | null;
  expectedEndDate: String | null;
  actualEndDate: String | null;
}

export interface ProjectCreateDTO
{
  organizationId: number;
  name: string;
  description: string;
  startDate: string | null;
  expectedEndDate: string | null;
}


export enum ProjectStatus
{
  PLANNING,
  IN_PROGRESS,
  COMPLETED,
  ON_HOLD,
  CANCELLED,
  DRAFT
}