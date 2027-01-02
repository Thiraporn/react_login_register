import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type { EntityId, PmExecutionRequest, PmRequestOptions } from "../types";

const path = (id: EntityId) =>
  `${PM_API_ENDPOINTS.executions}/${encodeURIComponent(String(id))}`;

export const pmHistoryApi = (api: PmApiClient) => ({
  getHistory: (options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.executions, options),
  getHistoryByEquipment: (equipmentId: EntityId, options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.executions, {
      ...options,
      params: { equipmentId, ...options?.params },
    }),
  getHistoryBySchedule: (pmScheduleId: EntityId, options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.executions, {
      ...options,
      params: { pmScheduleId, ...options?.params },
    }),
  getExecutionById: (id: EntityId, options?: PmRequestOptions) =>
    api.get<unknown>(path(id), options),
  getCurrentBySchedule: (scheduleId: EntityId, options?: PmRequestOptions) =>
    api.get<unknown>(
      `${PM_API_ENDPOINTS.executions}/current-by-schedule/${encodeURIComponent(String(scheduleId))}`,
      options,
    ),
  createExecution: (payload: PmExecutionRequest, options?: PmRequestOptions) =>
    api.post<unknown, PmExecutionRequest>(
      PM_API_ENDPOINTS.executions,
      payload,
      options,
    ),
  updateExecution: (
    id: EntityId,
    payload: Partial<PmExecutionRequest>,
    options?: PmRequestOptions,
  ) =>
    api.put<unknown, Partial<PmExecutionRequest>>(path(id), payload, options),
  deleteExecution: (id: EntityId, options?: PmRequestOptions) =>
    api.delete<void>(path(id), options),
});
