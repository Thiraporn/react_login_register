import { useMemo } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { createPmApiClient } from "@/api/pm-management/pmApiClient";
import {
  equipmentApi,
  pmApprovalApi,
  pmCostRateApi,
  pmHistoryApi,
  pmMasterDataApi,
  pmNotificationApi,
  pmPlanApi,
  pmReportApi,
  pmScheduleApi,
  departmentApi,
  employeeApi, 
  pmExecutionApi
  
} from "@/api/pm-management/";

// One shared Axios Private client for every PM domain service.
// JWT + refresh token remain owned by the existing useAxiosPrivate hook.
export default function usePmApis() {
  const axiosPrivate = useAxiosPrivate();

  const apiClient = useMemo(
    () => createPmApiClient(axiosPrivate),
    [axiosPrivate],
  );

  return useMemo(() => ({
    schedules: pmScheduleApi(apiClient),
    plans: pmPlanApi(apiClient),
    equipment: equipmentApi(apiClient),
    masterData: pmMasterDataApi(apiClient),
    history: pmHistoryApi(apiClient),
    reports: pmReportApi(apiClient),
    costRates: pmCostRateApi(apiClient),
    approvals: pmApprovalApi(apiClient),
    notifications: pmNotificationApi(apiClient),
    departments: departmentApi(apiClient),
    employees: employeeApi(apiClient),
    executions: pmExecutionApi(apiClient)
  }), [apiClient]);

  
}

 