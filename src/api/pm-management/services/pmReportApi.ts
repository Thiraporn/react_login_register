import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type { PmReportQuery, PmRequestOptions } from "../types";

export const pmReportApi = (api: PmApiClient) => {
  const params = (query?: PmReportQuery, options?: PmRequestOptions) => ({
    ...options,
    params: { ...query, ...options?.params },
  });

  return {
    getSummary: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.get<unknown>(PM_API_ENDPOINTS.reportSummary, params(query, options)),
    getPlanReport: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.getList<unknown>(
        PM_API_ENDPOINTS.reportPlans,
        params(query, options),
      ),
    getHistoryReport: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.getList<unknown>(
        PM_API_ENDPOINTS.reportHistory,
        params(query, options),
      ),
    getCostReport: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.get<unknown>(PM_API_ENDPOINTS.reportCosts, params(query, options)),
    exportPlanReport: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.getBlob(
        `${PM_API_ENDPOINTS.reportPlans}/export`,
        params(query, options),
      ),
    exportHistoryReport: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.getBlob(
        `${PM_API_ENDPOINTS.reportHistory}/export`,
        params(query, options),
      ),
    exportCostReport: (query?: PmReportQuery, options?: PmRequestOptions) =>
      api.getBlob(
        `${PM_API_ENDPOINTS.reportCosts}/export`,
        params(query, options),
      ),
  };
};
