import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type ResponseType,
} from "axios";
import { API_PM_API_CONFIG } from "@/api/axios";
import type { PmApiResult, PmRequestOptions, QueryParams } from "./types";

export interface PmApiClient {
  get<T>(endpoint: string, options?: PmRequestOptions): Promise<PmApiResult<T>>;
  getList<T>(
    endpoint: string,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<T[]>>;
  getBlob(
    endpoint: string,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<Blob>>;
  post<T, B = unknown>(
    endpoint: string,
    body: B,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<T>>;
  put<T, B = unknown>(
    endpoint: string,
    body: B,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<T>>;
  patch<T, B = unknown>(
    endpoint: string,
    body: B,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<T>>;
  delete<T = void>(
    endpoint: string,
    options?: PmRequestOptions,
  ): Promise<PmApiResult<T>>;
}

function getServerMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  const value = record.message ?? record.error ?? record.detail ?? record.title;
  return typeof value === "string" && value.trim() ? value : null;
}

export function getPmErrorMessage(
  error: unknown,
  fallback = "PM service request failed.",
): string | null {
  if (
    axios.isCancel(error) ||
    (axios.isAxiosError(error) && error.code === "ERR_CANCELED")
  ) {
    return null;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage = getServerMessage(error.response?.data);
    if (serverMessage) return serverMessage;
    if (status === 400)
      return "Invalid request. Please check the submitted information.";
    if (status === 401) return "Unauthorized. Please sign in again.";
    if (status === 403)
      return "Access denied. You do not have permission to perform this action.";
    if (status === 404) return "Requested PM endpoint or record was not found.";
    if (status === 409) return "The record conflicts with existing data.";
    if (status === 422) return "The submitted data failed validation.";
    if (status === 500) return "PM service server error.";
    if (error.code === "ECONNABORTED") return "PM service request timed out.";
    if (!error.response)
      return "Unable to connect to PM service. Check the API URL and network.";
  }
  return fallback;
}

function unwrapArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  const record = payload as Record<string, unknown>;
  for (const key of [
    "content",
    "items",
    "results",
    "records",
    "data",
    "result",
  ]) {
    const value = record[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      const nested = unwrapArray(value);
      if (nested.length) return nested;
    }
  }
  return [];
}

export function createPmApiClient(client: AxiosInstance): PmApiClient {
  const request = async <T>(
    method: AxiosRequestConfig["method"],
    endpoint: string,
    body?: unknown,
    options?: PmRequestOptions,
    responseType?: ResponseType,
  ): Promise<PmApiResult<T>> => {
    try {
      const config: AxiosRequestConfig = {
        method,
        url: endpoint,
        baseURL: API_PM_API_CONFIG.pmBaseURL,
        timeout: API_PM_API_CONFIG.timeout,
        params: options?.params as QueryParams,
        signal: options?.signal,
        responseType,
        ...(body !== undefined ? { data: body } : {}),
      };
      const response: AxiosResponse<T> = await client.request<T>(config);
      return { success: true, data: response.data, message: null };
    } catch (error: unknown) {
      return {
        success: false,
        data: null,
        message: getPmErrorMessage(error),
      };
    }
  };

  return {
    get: <T>(endpoint: string, options?: PmRequestOptions) =>
      request<T>("GET", endpoint, undefined, options),

    getList: async <T>(
      endpoint: string,
      options?: PmRequestOptions,
    ): Promise<PmApiResult<T[]>> => {
      const result = await request<unknown>(
        "GET",
        endpoint,
        undefined,
        options,
      );
      if (!result.success) return result;
      return {
        success: true,
        data: unwrapArray(result.data) as T[],
        message: null,
      };
    },

    getBlob: (endpoint: string, options?: PmRequestOptions) =>
      request<Blob>("GET", endpoint, undefined, options, "blob"),

    post: <T, B = unknown>(
      endpoint: string,
      body: B,
      options?: PmRequestOptions,
    ) => request<T>("POST", endpoint, body, options),

    put: <T, B = unknown>(
      endpoint: string,
      body: B,
      options?: PmRequestOptions,
    ) => request<T>("PUT", endpoint, body, options),

    patch: <T, B = unknown>(
      endpoint: string,
      body: B,
      options?: PmRequestOptions,
    ) => request<T>("PATCH", endpoint, body, options),

    delete: <T = void>(endpoint: string, options?: PmRequestOptions) =>
      request<T>("DELETE", endpoint, undefined, options),
  };
}

export function mapLookupOption(raw: unknown): import("./types").LookupOption {
  const value = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const id =
    value.id ??
    value.equipmentGroupId ??
    value.equipmentTypeId ??
    value.brandId ??
    value.zoneId ??
    value.frequencyUnitId ??
    value.pmScheduleStatusId ??
    value.pmApprovalStatusId ??
    value.statusId ??
    "";
  const code =
    value.code ??
    value.groupCode ??
    value.typeCode ??
    value.brandCode ??
    value.brandName ??
    value.zoneCode ??
    value.unitCode ??
    value.statusCode ??
    "";
  const name =
    value.name ??
    value.groupName ??
    value.typeName ??
    value.brandName ??
    value.zoneName ??
    value.unitName ??
    value.statusName ??
    "";
  return {
    id: id as string | number,
    code: String(code),
    name: String(name),
    description:
      typeof value.description === "string" ? value.description : null,
    displayOrder:
      typeof value.displayOrder === "number" ? value.displayOrder : undefined,
    isActive: typeof value.isActive === "boolean" ? value.isActive : undefined,
    isSystemDerived:
      typeof value.isSystemDerived === "boolean"
        ? value.isSystemDerived
        : undefined,
    isTerminal:
      typeof value.isTerminal === "boolean" ? value.isTerminal : undefined,
  };
}

export function mapCalendarSchedule(
  raw: unknown,
): import("./types").CalendarSchedule {
  const schedule = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const equipment = (schedule.equipment ?? schedule.asset ?? {}) as Record<
    string,
    unknown
  >;
  const group = (equipment.equipmentGroup ??
    schedule.equipmentGroup ??
    {}) as Record<string, unknown>;
  const status = (schedule.status ??
    schedule.scheduleStatus ??
    schedule.pmScheduleStatus ??
    {}) as Record<string, unknown>;
  const plan = (schedule.plan ?? schedule.pmPlan ?? {}) as Record<
    string,
    unknown
  >;

  const id = schedule.pmScheduleId ?? schedule.id ?? schedule.scheduleId ?? "";
  const pmPlanId =
    schedule.pmPlanId ?? schedule.planId ?? plan.pmPlanId ?? plan.id ?? "";
  const equipmentId =
    schedule.equipmentId ?? equipment.equipmentId ?? equipment.id ?? "";
  const dueDate =
    schedule.dueDate ?? schedule.planDate ?? schedule.pmPlanDate ?? "";
  const statusCode =
    schedule.statusCode ?? status.code ?? status.statusCode ?? "UNKNOWN";
  const statusName =
    schedule.statusName ??
    status.name ??
    status.statusName ??
    String(statusCode);
  const groupCode =
    equipment.equipmentGroupCode ??
    group.code ??
    group.groupCode ??
    schedule.equipmentGroupCode ??
    "OTHER";
  const groupName =
    equipment.equipmentGroupName ??
    group.name ??
    group.groupName ??
    String(groupCode);

  return {
    id: id as string | number,
    pmPlanId: pmPlanId as string | number,
    equipmentId: equipmentId as string | number,
    date: String(dueDate).slice(0, 10),
    equipmentGroupCode: String(groupCode),
    equipmentGroupName: String(groupName),
    equipmentName: String(
      equipment.equipmentName ??
        equipment.name ??
        schedule.equipmentName ??
        "Unnamed equipment",
    ),
    serialNumber: String(
      equipment.serialNumber ??
        equipment.serialNo ??
        schedule.serialNumber ??
        "-",
    ),
    statusId: (schedule.pmScheduleStatusId ??
      status.pmScheduleStatusId ??
      status.id ??
      null) as string | number | null,
    statusCode: String(statusCode),
    statusName: String(statusName),
    remark: typeof schedule.remark === "string" ? schedule.remark : null,
  };
}
