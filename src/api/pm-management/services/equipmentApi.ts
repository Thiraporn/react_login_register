import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type {
  EntityId,
  Equipment,
  EquipmentRequest,
  PmRequestOptions,
} from "../types";

const path = (id: EntityId) =>
  `${PM_API_ENDPOINTS.equipments}/${encodeURIComponent(String(id))}`;

export const equipmentApi = (api: PmApiClient) => ({
  getEquipments: (options?: PmRequestOptions) =>
    api.getList<Equipment>(PM_API_ENDPOINTS.equipments, options),
  searchEquipments: (
    query: Record<string, string | number | boolean | undefined>,
    options?: PmRequestOptions,
  ) =>
    api.getList<Equipment>(PM_API_ENDPOINTS.equipments, {
      ...options,
      params: { ...query, ...options?.params },
    }),
  getEquipmentById: (id: EntityId, options?: PmRequestOptions) =>
    api.get<Equipment>(path(id), options),
  createEquipment: (payload: EquipmentRequest, options?: PmRequestOptions) =>
    api.post<Equipment, EquipmentRequest>(
      PM_API_ENDPOINTS.equipments,
      payload,
      options,
    ),
  updateEquipment: (
    id: EntityId,
    payload: Partial<EquipmentRequest>,
    options?: PmRequestOptions,
  ) =>
    api.put<Equipment, Partial<EquipmentRequest>>(path(id), payload, options),
  deactivateEquipment: (id: EntityId, options?: PmRequestOptions) =>
    api.patch<Equipment, { isActive: false }>(
      path(id),
      { isActive: false },
      options,
    ),
  deleteEquipment: (id: EntityId, options?: PmRequestOptions) =>
    api.delete<void>(path(id), options),
});
