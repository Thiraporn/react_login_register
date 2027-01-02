import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type { EntityId, PmRequestOptions } from "../types";

export const pmNotificationApi = (api: PmApiClient) => ({
  getNotifications: (options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.notifications, options),
  getUnreadNotifications: (options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.notifications, {
      ...options,
      params: { isRead: false, ...options?.params },
    }),
  markAsRead: (id: EntityId, options?: PmRequestOptions) =>
    api.patch<unknown, { read: true }>(
      `${PM_API_ENDPOINTS.notifications}/${encodeURIComponent(String(id))}/read`,
      { read: true },
      options,
    ),
  markAllAsRead: (options?: PmRequestOptions) =>
    api.patch<unknown, Record<string, never>>(
      `${PM_API_ENDPOINTS.notifications}/read-all`,
      {},
      options,
    ),
});
