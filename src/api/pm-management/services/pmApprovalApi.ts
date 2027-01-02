import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type { EntityId, PmRequestOptions } from "../types";

export interface PmApprovalRequest {
  pmScheduleId: EntityId;
  approvalLevel?: number;
  pmApprovalStatusId: EntityId;
  approvalComment?: string | null;
}

export const pmApprovalApi = (api: PmApiClient) => ({
  getApprovals: (options?: PmRequestOptions) =>
    api.getList<unknown>(PM_API_ENDPOINTS.approvals, options),
  getApprovalById: (id: EntityId, options?: PmRequestOptions) =>
    api.get<unknown>(
      `${PM_API_ENDPOINTS.approvals}/${encodeURIComponent(String(id))}`,
      options,
    ),
  createApprovalRequest: (
    payload: PmApprovalRequest,
    options?: PmRequestOptions,
  ) =>
    api.post<unknown, PmApprovalRequest>(
      PM_API_ENDPOINTS.approvals,
      payload,
      options,
    ),
  reviewApproval: (
    id: EntityId,
    payload: { pmApprovalStatusId: EntityId; approvalComment?: string | null },
    options?: PmRequestOptions,
  ) =>
    api.patch<unknown, typeof payload>(
      `${PM_API_ENDPOINTS.approvals}/${encodeURIComponent(String(id))}/review`,
      payload,
      options,
    ),
});
