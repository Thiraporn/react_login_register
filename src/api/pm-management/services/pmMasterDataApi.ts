import type { PmApiClient } from "../pmApiClient";
import { mapLookupOption } from "../pmApiClient";
import { PM_API_ENDPOINTS } from "../pmEndpoints";
import type {
  Brand,
  EquipmentGroup,
  EquipmentType,
  FrequencyUnit,
  PmApprovalStatus,
  PmRequestOptions,
  PmScheduleStatus,
  Zone,
} from "../types";

export const pmMasterDataApi = (api: PmApiClient) => {
  const getLookupList = async <T>(
    endpoint: string,
    options?: PmRequestOptions,
  ) => {
    const result = await api.getList<unknown>(endpoint, options);
    if (!result.success) return result;
    return {
      success: true as const,
      data: result.data.map(mapLookupOption) as T[],
      message: null,
    };
  };

  return {
    getEquipmentGroups: (options?: PmRequestOptions) =>
      getLookupList<EquipmentGroup>(PM_API_ENDPOINTS.equipmentGroups, options),
    getEquipmentTypes: (options?: PmRequestOptions) =>
      getLookupList<EquipmentType>(PM_API_ENDPOINTS.equipmentTypes, options),
    getEquipmentTypesByGroup: (
      equipmentGroupId: string | number,
      options?: PmRequestOptions,
    ) =>
      getLookupList<EquipmentType>(PM_API_ENDPOINTS.equipmentTypes, {
        ...options,
        params: { equipmentGroupId, ...options?.params },
      }),
    getBrands: (options?: PmRequestOptions) =>
      getLookupList<Brand>(PM_API_ENDPOINTS.brands, options),
    getZones: (options?: PmRequestOptions) =>
      getLookupList<Zone>(PM_API_ENDPOINTS.zones, options),
    getFrequencyUnits: (options?: PmRequestOptions) =>
      getLookupList<FrequencyUnit>(PM_API_ENDPOINTS.frequencyUnits, options),
    getScheduleStatuses: (options?: PmRequestOptions) =>
      getLookupList<PmScheduleStatus>(
        PM_API_ENDPOINTS.scheduleStatuses,
        options,
      ),
    getApprovalStatuses: (options?: PmRequestOptions) =>
      getLookupList<PmApprovalStatus>(
        PM_API_ENDPOINTS.approvalStatuses,
        options,
      ),
  };
};
