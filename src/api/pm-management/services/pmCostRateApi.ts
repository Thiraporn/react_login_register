import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type { EntityId, PmRequestOptions } from "../types";

export interface PmCostRateRequest {
  equipmentGroupId: EntityId;
  amount: number;
  currencyCode?: string;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  isActive?: boolean;
}

export const pmCostRateApi = (api: PmApiClient) => ({
  getCostRates: (options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.costRates, options),
  createCostRate: (payload: PmCostRateRequest, options?: PmRequestOptions) =>
    api.post<unknown, PmCostRateRequest>(
      PM_API_ENDPOINTS.costRates,
      payload,
      options,
    ),
  updateCostRate: (
    id: EntityId,
    payload: Partial<PmCostRateRequest>,
    options?: PmRequestOptions,
  ) =>
    api.put<unknown, Partial<PmCostRateRequest>>(
      `${PM_API_ENDPOINTS.costRates}/${encodeURIComponent(String(id))}`,
      payload,
      options,
    ),
});
