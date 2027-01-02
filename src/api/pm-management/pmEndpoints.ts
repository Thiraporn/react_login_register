// Keep endpoint paths in one place so they can be aligned with Spring controllers.
export const PM_API_ENDPOINTS = {
  // Transaction: schedules
  schedules: "/api/pm-schedules",

  // Master plans
  plans: "/api/pm-plans",

  // Organization / people directory
  departments: "/api/departments",
  employees: "/api/employees",

  // Equipment inventory
  equipments: "/api/equipments",

  // Master data / lookup
  equipmentGroups: "/api/equipment-groups",
  equipmentTypes: "/api/equipment-types",
  brands: "/api/brands",
  zones: "/api/zones",
  frequencyUnits: "/api/frequency-units",
  scheduleStatuses: "/api/pm-schedule-statuses",
  approvalStatuses: "/api/pm-approval-statuses",

  // Execution history. SQL table is dbo.pm_execution.
  executions: "/api/pm-executions",

  // Reports
  reportSummary: "/api/pm-reports/summary",
  reportPlans: "/api/pm-reports/plans",
  reportHistory: "/api/pm-reports/history",
  reportCosts: "/api/pm-reports/costs",

  // Supporting modules in the SQL design
  costRates: "/api/pm-cost-rates",
  approvals: "/api/pm-schedule-approvals",
  notifications: "/api/pm-notifications",

   

} as const;
