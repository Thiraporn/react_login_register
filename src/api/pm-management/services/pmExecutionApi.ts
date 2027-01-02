import type { PmApiClient } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type {
  PmApiResult,
  PmExecutionQuery,
  PmExecutionRequest,
  PmExecutionResponse,
  PmRequestOptions,
} from "../types";

const path = (id: string | number) =>
  `${PM_API_ENDPOINTS.executions}/${encodeURIComponent(String(id))}`;

export const pmExecutionApi = (api: PmApiClient) => ({
  /**
   * Get all PM execution records.
   * Supports optional query parameters.
   */
  getExecutions: (
    options?: PmRequestOptions,
  ): Promise<PmApiResult<PmExecutionResponse[]>> =>
    api.getList<PmExecutionResponse>(
      PM_API_ENDPOINTS.executions,
      options,
    ),

  /**
   * Search PM execution records.
   */
  searchExecutions: (
    query: PmExecutionQuery,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<PmExecutionResponse[]>> =>
    api.getList<PmExecutionResponse>(
      PM_API_ENDPOINTS.executions,
      {
        ...options,
        params: {
          ...query,
          ...options?.params,
        },
      },
    ),

  /**
   * Get execution detail by ID.
   */
  getExecution: (
    id: string | number,
    options?: PmRequestOptions,
  ) =>
    api.get<PmExecutionResponse>(path(id), options),

  /**
   * Create PM execution result.
   * Backend saves result as not finalized.
   * Schedule must already be IN_PROGRESS.
   */
  createExecution: (
    payload: PmExecutionRequest,
    options?: PmRequestOptions,
  ) =>
    api.post<PmExecutionResponse, PmExecutionRequest>(
      PM_API_ENDPOINTS.executions,
      payload,
      options,
    ),

  /**
   * Update PM execution result.
   */
  updateExecution: (
    id: string | number,
    payload: PmExecutionRequest,
    options?: PmRequestOptions,
  ) =>
    api.put<PmExecutionResponse, PmExecutionRequest>(
      path(id),
      payload,
      options,
    ),

  /**
   * Delete execution record.
   * Use only when backend permits deletion.
   */
  deleteExecution: (
    id: string | number,
    options?: PmRequestOptions,
  ) =>
    api.delete<unknown>(path(id), options),
});
