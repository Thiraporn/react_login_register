import type { PmApiClient } from "../pmApiClient";
import { mapCalendarSchedule } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type { CalendarSchedule, PmRequestOptions, PmScheduleQuery, PmScheduleRequest, PmScheduleStatusHistory,PmScheduleResponse } from "../types";

const path = (id: string | number) => `${PM_API_ENDPOINTS.schedules}/${encodeURIComponent(String(id))}`;

export const pmScheduleApi = (api: PmApiClient) => ({
  getSchedules: async (options?: PmRequestOptions): Promise<import("../types").PmApiResult<CalendarSchedule[]>> => {
    const result = await api.getList<unknown>(PM_API_ENDPOINTS.schedules, options);
    if (!result.success) return { success: false, data: null, message: result.message };
    return { success: true, data: result.data.map(mapCalendarSchedule).filter((item) => item.date), message: null };
  },

  searchSchedules: async (query: PmScheduleQuery, options?: PmRequestOptions) => {
    const result = await api.getList<unknown>(PM_API_ENDPOINTS.schedules, {
      ...options,
      params: { ...query, ...options?.params },
    });
    if (!result.success) return { success: false as const, data: null, message: result.message };
    return { success: true as const, data: result.data.map(mapCalendarSchedule).filter((item) => item.date), message: null };
  },

  getScheduleById: (id: string | number, options?: PmRequestOptions) =>
    api.get<unknown>(path(id), options),

  getStatusHistory: (id: string | number, options?: PmRequestOptions) =>
    api.getList<PmScheduleStatusHistory>(`${path(id)}/status-history`, options),

  createSchedule: (payload: PmScheduleRequest, options?: PmRequestOptions) =>
    api.post<unknown, PmScheduleRequest>(PM_API_ENDPOINTS.schedules, payload, options),

  updateSchedule: (id: string | number, payload: Partial<PmScheduleRequest>, options?: PmRequestOptions) =>
    api.put<unknown, Partial<PmScheduleRequest>>(path(id), payload, options),

  updateScheduleStatus: (id: string | number, pmScheduleStatusId: string | number, options?: PmRequestOptions) =>
    api.patch<unknown, { pmScheduleStatusId: string | number }>(`${path(id)}/status`, { pmScheduleStatusId }, options),

  cancelSchedule: (id: string | number, remark?: string, options?: PmRequestOptions) =>
    api.patch<unknown, { remark?: string }>(`${path(id)}/cancel`, { remark }, options),

  // Technician's task list is scoped by the authenticated Principal on the backend.
  getMyTasks: async (options?: PmRequestOptions): Promise<import("../types").PmApiResult<CalendarSchedule[]>> => {
    const result = await api.getList<unknown>(`${PM_API_ENDPOINTS.schedules}/my-tasks`, options);
    if (!result.success) return { success: false, data: null, message: result.message };
    return { success: true, data: result.data.map(mapCalendarSchedule).filter((item) => item.date), message: null };
  },

  startTask: (id: string | number, options?: PmRequestOptions) =>
    api.patch<unknown, Record<string, never>>(`${path(id)}/start`, {}, options),

  completeTask: (id: string | number, options?: PmRequestOptions) =>
    api.patch<unknown, Record<string, never>>(`${path(id)}/complete`, {}, options),

  // Soft delete: retain the row and audit fields; do not call DELETE.
  softDeleteSchedule: (id: string | number, remark?: string, options?: PmRequestOptions) =>
    api.patch<unknown, { remark?: string }>(`${path(id)}/soft-delete`, { remark }, options),

  restoreSchedule: (id: string | number, options?: PmRequestOptions) =>
    api.patch<unknown, Record<string, never>>(`${path(id)}/restore`, {}, options),

  // Kept as a safe alias for older components. It now performs soft delete.
  deleteSchedule: (id: string | number, options?: PmRequestOptions) =>
    api.patch<unknown, Record<string, never>>(`${path(id)}/soft-delete`, {}, options), 
  
  // Submit schedule for approval. This is a soft delete operation that marks the schedule as submitted.  
  submitSchedule: ( id: string | number,  options?: PmRequestOptions ) =>
    api.patch<unknown, Record<string, never>>( `${path(id)}/submit`,  {},  options ),

  // Get PM Schedule Detail
  getSchedule: (
      id: string | number,
      options?: PmRequestOptions
  ) =>
      api.get<PmScheduleResponse>(
          path(id),
          options
      ),
  });

