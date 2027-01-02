import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type {
  Department,
  DepartmentRequest,
  EntityId,
  PmRequestOptions,
} from "../types";

const path = (id: EntityId) =>
  `${PM_API_ENDPOINTS.departments}/${encodeURIComponent(String(id))}`;

export const departmentApi = (api: PmApiClient) => ({
  getDepartments: (options?: PmRequestOptions) =>
    api.getList<Department>(PM_API_ENDPOINTS.departments, options),
  getDepartmentById: (id: EntityId, options?: PmRequestOptions) =>
    api.get<Department>(path(id), options),
  createDepartment: (payload: DepartmentRequest, options?: PmRequestOptions) =>
    api.post<Department, DepartmentRequest>(
      PM_API_ENDPOINTS.departments,
      payload,
      options,
    ),
  updateDepartment: (
    id: EntityId,
    payload: Partial<DepartmentRequest>,
    options?: PmRequestOptions,
  ) =>
    api.put<Department, Partial<DepartmentRequest>>(path(id), payload, options),
  assignResponsibleEmployee: (
    id: EntityId,
    responsibleEmployeeId: EntityId | null,
    options?: PmRequestOptions,
  ) =>
    api.patch<Department, { responsibleEmployeeId: EntityId | null }>(
      `${path(id)}/responsible-employee`,
      { responsibleEmployeeId },
      options,
    ),
});
