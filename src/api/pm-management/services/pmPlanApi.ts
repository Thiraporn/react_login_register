import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type {
  EntityId,
  PmPlan,
  PmPlanRequest,
  PmRequestOptions,
} from "../types";

const path = (id: EntityId) =>
  `${PM_API_ENDPOINTS.plans}/${encodeURIComponent(String(id))}`;

export const pmPlanApi = (api: PmApiClient) => ({
  getPlans: (options?: PmRequestOptions) =>
    api.getList<PmPlan>(PM_API_ENDPOINTS.plans, options),
  getActivePlans: (options?: PmRequestOptions) =>
    api.getList<PmPlan>(PM_API_ENDPOINTS.plans, {
      ...options,
      params: { isActive: true, ...options?.params },
    }),
  getPlanById: (id: EntityId, options?: PmRequestOptions) =>
    api.get<PmPlan>(path(id), options),
  createPlan: (payload: PmPlanRequest, options?: PmRequestOptions) =>
    api.post<PmPlan, PmPlanRequest>(PM_API_ENDPOINTS.plans, payload, options),
  updatePlan: (
    id: EntityId,
    payload: Partial<PmPlanRequest>,
    options?: PmRequestOptions,
  ) => api.put<PmPlan, Partial<PmPlanRequest>>(path(id), payload, options),
  deactivatePlan: (id: EntityId, options?: PmRequestOptions) =>
    api.patch<PmPlan, { isActive: false }>(
      path(id),
      { isActive: false },
      options,
    ),
  deletePlan: (id: EntityId, options?: PmRequestOptions) =>
    api.delete<void>(path(id), options),
  assignEquipments: (
    id: EntityId,
    equipmentIds: EntityId[],
    options?: PmRequestOptions,
  ) =>
    api.post<unknown, { equipmentIds: EntityId[] }>(
      `${path(id)}/equipments`,
      { equipmentIds },
      options,
    ),
  generateSchedules: (
    id: EntityId,
    payload: { fromDate?: string; toDate?: string } = {},
    options?: PmRequestOptions,
  ) =>
    api.post<unknown, { fromDate?: string; toDate?: string }>(
      `${path(id)}/generate`,
      payload,
      options,
    ),
});
