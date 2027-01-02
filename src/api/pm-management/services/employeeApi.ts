import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type {
  Employee,
  EmployeeRequest,
  EntityId,
  PmRequestOptions,
} from "../types";

const path = (id: EntityId) =>
  `${PM_API_ENDPOINTS.employees}/${encodeURIComponent(String(id))}`;

export const employeeApi = (api: PmApiClient) => ({
  getEmployees: (options?: PmRequestOptions) =>
    api.getList<Employee>(PM_API_ENDPOINTS.employees, options),
  getEmployeesByDepartment: (
    departmentId: EntityId,
    options?: PmRequestOptions,
  ) =>
    api.getList<Employee>(PM_API_ENDPOINTS.employees, {
      ...options,
      params: { departmentId, ...options?.params },
    }),
  getEmployeeById: (id: EntityId, options?: PmRequestOptions) =>
    api.get<Employee>(path(id), options),
  createEmployee: (payload: EmployeeRequest, options?: PmRequestOptions) =>
    api.post<Employee, EmployeeRequest>(
      PM_API_ENDPOINTS.employees,
      payload,
      options,
    ),
  updateEmployee: (
    id: EntityId,
    payload: Partial<EmployeeRequest>,
    options?: PmRequestOptions,
  ) => api.put<Employee, Partial<EmployeeRequest>>(path(id), payload, options),
  deactivateEmployee: (id: EntityId, options?: PmRequestOptions) =>
    api.patch<Employee, { isActive: false }>(
      path(id),
      { isActive: false },
      options,
    ),
});
