// Generic identifiers and lookup models. Group and status values are data-driven;
// do not replace them with hard-coded string unions.
export type EntityId = number | string;

export interface LookupOption {
  id: EntityId;
  code: string;
  name: string;
  description?: string | null;
  displayOrder?: number;
  isActive?: boolean;
  isSystemDerived?: boolean;
  isTerminal?: boolean;
}

export interface EquipmentGroup extends LookupOption {}
export interface EquipmentType extends LookupOption {
  equipmentGroupId?: EntityId;
  equipmentGroupCode?: string;
}
export interface Brand extends LookupOption {}
export interface Zone extends LookupOption {}
export interface FrequencyUnit extends LookupOption {}
export interface PmScheduleStatus extends LookupOption {}
export interface PmApprovalStatus extends LookupOption {}

export interface PmEquipmentSummary {
  equipmentId: EntityId;
  serialNumber: string;
  equipmentName: string;
  model?: string | null;
  equipmentGroup?: LookupOption | null;
  equipmentType?: LookupOption | null;
  brand?: LookupOption | string | null;
  zone?: LookupOption | string | null;
}

export interface Department {
  departmentId: EntityId;
  departmentCode: string;
  departmentName: string;
  responsibleEmployeeId?: EntityId | null;
  responsibleEmployee?: EmployeeSummary | null;
  description?: string | null;
  isActive?: boolean;
}

export interface EmployeeSummary {
  employeeId: EntityId;
  employeeCode: string;
  employeeName: string;
  departmentId: EntityId;
  departmentName?: string | null;
  email?: string | null;
  position?: string | null;
  isActive?: boolean;
}

export interface Employee extends EmployeeSummary {
  phone?: string | null;
  authUserId?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface DepartmentRequest {
  departmentCode: string;
  departmentName: string;
  description?: string | null;
  responsibleEmployeeId?: EntityId | null;
  isActive?: boolean;
}

export interface EmployeeRequest {
  employeeCode: string;
  employeeName: string;
  departmentId: EntityId;
  email?: string | null;
  phone?: string | null;
  position?: string | null;
  authUserId?: string | null;
  isActive?: boolean;
}

export interface Equipment extends PmEquipmentSummary {
  equipmentGroupId: EntityId;
  equipmentTypeId: EntityId;
  brandId?: EntityId | null;
  zoneId?: EntityId | null;
  departmentId?: EntityId | null;
  department?: Department | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface PmPlan {
  pmPlanId: EntityId;
  planCode: string;
  planName: string;
  equipmentGroupId: EntityId;
  equipmentGroup?: LookupOption | null;
  frequencyValue: number;
  frequencyUnitId: EntityId;
  frequencyUnit?: FrequencyUnit | null;
  effectiveStartDate?: string | null;
  effectiveEndDate?: string | null;
  description?: string | null;
  isActive: boolean;
  equipmentIds?: EntityId[];
  responsibleDepartmentId?: EntityId | null;
  responsibleEmployeeId?: EntityId | null;
  responsibleDepartment?: Department | null;
  responsibleEmployee?: EmployeeSummary | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface PmSchedule {
  pmScheduleId: EntityId;
  pmPlanId: EntityId;
  equipmentId: EntityId;
  dueDate: string;
  actualDate?: string | null;
  pmScheduleStatusId: EntityId;
  status?: PmScheduleStatus | null;
  estimatedCost?: number | null;
  remark?: string | null;
  zoneCode?: string | null;
  assignedEmployeeId?: EntityId | null;
  assignedEmployee?: EmployeeSummary | null;
  equipment?: PmEquipmentSummary | null;
  plan?: Pick<PmPlan, "pmPlanId" | "planCode" | "planName"> | null;
  createdAt?: string;
  updatedAt?: string | null;
}

// Calendar-friendly view model: all display values remain strings so new groups
// and statuses can be added in SQL without changing TypeScript types.
export interface CalendarSchedule {
  id: EntityId;
  pmPlanId: EntityId;
  equipmentId: EntityId;
  date: string;
  equipmentGroupCode: string;
  equipmentGroupName: string;
  equipmentName: string;
  serialNumber: string;
  statusId: EntityId | null;
  statusCode: string;
  statusName: string;
  storedStatusCode?: string;
  remark?: string | null;
  zoneCode?: string | null;
  assignedEmployeeId?: EntityId | null;
  assignedEmployeeName?: string | null;
  responsibleEmployeeId?: EntityId | null;
  responsibleEmployeeName?: string | null;
  isDeleted?: boolean;
}

export interface PmPlanRequest {
  planCode: string;
  planName: string;
  equipmentGroupId: EntityId;
  frequencyValue: number;
  frequencyUnitId: EntityId;
  effectiveStartDate?: string | null;
  effectiveEndDate?: string | null;
  description?: string | null;
  isActive?: boolean;
  equipmentIds?: EntityId[];
  responsibleDepartmentId?: EntityId | null;
  responsibleEmployeeId?: EntityId | null;
}

export interface EquipmentRequest {
  serialNumber: string;
  equipmentGroupId: EntityId;
  equipmentTypeId: EntityId;
  brandId?: EntityId | null;
  model?: string | null;
  equipmentName: string;
  zoneId?: EntityId | null;
  departmentId?: EntityId | null;
  isActive?: boolean;
}

export interface PmScheduleRequest {
  pmPlanId: EntityId;
  equipmentId: EntityId;
  dueDate: string;
  pmScheduleStatusId?: EntityId;
  estimatedCost?: number | null;
  remark?: string | null;
  assignedEmployeeId?: EntityId | null;
}

export interface PmExecutionRequest {
  pmScheduleId?: EntityId | null;
  equipmentId: EntityId;
  actualDate: string;
  performedBy?: string | null;
  performedByEmployeeId?: EntityId | null;
  actualCost?: number | null;
  resultNote?: string | null;
  resultCode?: "PASS" | "FAIL" | "NEED_REPAIR";
}


export interface PmScheduleStatusHistory {
  pmScheduleStatusHistoryId: EntityId;
  oldStatusCode?: string | null;
  newStatusCode: string;
  changedBy: string;
  changedAt: string;
  remark?: string | null;
}

export interface PmScheduleQuery {
  fromDate?: string;
  toDate?: string;
  year?: number;
  month?: number;
  statusId?: EntityId;
  statusCode?: string;
  equipmentGroupId?: EntityId;
  equipmentId?: EntityId;
  zoneId?: EntityId;
  page?: number;
  size?: number;
  sort?: string;
}

export interface PmScheduleResponse {
    pmScheduleId: number;
    pmPlanId: number;
    equipmentId: number;
    dueDate: string;
    remark: string | null;
    statusCode: string;
    statusName: string;
}


export type PmExecutionResultCode =
  | "PASS"
  | "FAIL"
  | "NEED_REPAIR";

// export interface PmExecutionRequest {
//   pmScheduleId: number;
//   equipmentId: number;
//   actualDate: string;
//   actualCost: number;
//   resultCode: PmExecutionResultCode;
//   resultNote: string;
// }

export interface PmExecutionResponse {
  pmExecutionId: number;
  pmScheduleId: number | null;
  equipmentId: number;

  actualDate: string;
  performedBy?: string | null;
  performedByEmployeeId?: number | null;

  actualCost: number;
  resultCode?: PmExecutionResultCode | null;
  resultNote?: string | null;

  isFinalized?: boolean;
  createdAt?: string | null;
}

export interface PmExecutionQuery {
  fromDate?: string;
  toDate?: string;
  equipmentId?: number;
  pmScheduleId?: number;
}


export interface PmReportQuery {
  fromDate?: string;
  toDate?: string;
  year?: number;
  month?: number;
  equipmentGroupId?: EntityId;
  equipmentTypeId?: EntityId;
  zoneId?: EntityId;
  statusId?: EntityId;
  page?: number;
  size?: number;
}


export interface PmExecution {
  pmExecutionId: EntityId;
  pmScheduleId?: EntityId | null;
  equipmentId: EntityId;
  actualDate: string;
  performedBy?: string | null;
  performedByEmployeeId?: EntityId | null;
  employee?: EmployeeSummary | null;
  actualCost?: number | null;
  resultNote?: string | null;
  resultCode?: "PASS" | "FAIL" | "NEED_REPAIR" | null;
  isFinalized?: boolean;
  equipment?: PmEquipmentSummary | null;
  createdAt?: string;
}

export interface PmApproval {
  pmScheduleApprovalId: EntityId;
  pmScheduleId: EntityId;
  approvalLevel: number;
  pmApprovalStatusId: EntityId;
  status?: PmApprovalStatus | null;
  requestedBy?: string | null;
  requestedAt?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  approvalComment?: string | null;
  schedule?: PmSchedule | null;
  equipment?: PmEquipmentSummary | null;
}

export interface PmNotification {
  pmNotificationId: EntityId;
  pmScheduleId?: EntityId | null;
  recipientUserId?: string | null;
  notificationType: string;
  title: string;
  message: string;
  deliveryStatus?: string | null;
  sentAt?: string | null;
  readAt?: string | null;
  isRead?: boolean;
  createdAt: string;
  schedule?: PmSchedule | null;
}

export interface PmDashboardSummary {
  totalSchedules?: number;
  pendingSchedules?: number;
  inProgressSchedules?: number;
  completedSchedules?: number;
  overdueSchedules?: number;
  totalEquipment?: number;
  totalPlans?: number;
  totalCost?: number;
  [key: string]: unknown;
}

export interface PmCostReportRow {
  equipmentGroupId?: EntityId;
  equipmentGroupName?: string;
  equipmentGroupCode?: string;
  totalEquipment?: number;
  totalSchedules?: number;
  completedSchedules?: number;
  totalCost?: number;
  estimatedCost?: number;
  actualCost?: number;
  month?: number;
  year?: number;
}

export interface PmPage<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface PmRequestOptions {
  params?: QueryParams;
  signal?: AbortSignal;
}

export interface PmApiSuccess<T> {
  success: true;
  data: T;
  message: null;
}

export interface PmApiFailure {
  success: false;
  data: null;
  message: string | null;
}

export type PmApiResult<T> = PmApiSuccess<T> | PmApiFailure;
