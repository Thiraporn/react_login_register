import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type {
  Department,
  Employee,
  Equipment,
  EquipmentGroup,
  EquipmentType,
  Brand,
  Zone,
  EntityId,
} from "@/api/pm-management/types";
import PmPageHeader from "./components/PmPageHeader";
import PmFeedback from "./components/PmFeedback";
import { readText } from "./pmPageUtils";
import "@/customize-styles/pm-modules.css";

interface EquipmentForm {
  serialNumber: string;
  equipmentGroupId: string;
  equipmentTypeId: string;
  brandId: string;
  model: string;
  equipmentName: string;
  zoneId: string;
  departmentId: string;
  isActive: boolean;
}
const emptyForm: EquipmentForm = {
  serialNumber: "",
  equipmentGroupId: "",
  equipmentTypeId: "",
  brandId: "",
  model: "",
  equipmentName: "",
  zoneId: "",
  departmentId: "",
  isActive: true,
};

export default function EquipmentManagement() {
  const pm = usePmApis();
  const [items, setItems] = useState<Equipment[]>([]);
  const [groups, setGroups] = useState<EquipmentGroup[]>([]);
  const [types, setTypes] = useState<EquipmentType[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<EntityId | null>(null);
  const [form, setForm] = useState<EquipmentForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [departmentSaving, setDepartmentSaving] = useState<string>("");
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newDepartment, setNewDepartment] = useState({
    departmentCode: "",
    departmentName: "",
  });
  const [newEmployee, setNewEmployee] = useState({
    employeeCode: "",
    employeeName: "",
    departmentId: "",
    position: "",
    email: "",
  });
  const [directoryError, setDirectoryError] = useState("");

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");
      const results = await Promise.all([
        pm.equipment.getEquipments({ signal }),
        pm.masterData.getEquipmentGroups({ signal }),
        pm.masterData.getEquipmentTypes({ signal }),
        pm.masterData.getBrands({ signal }),
        pm.masterData.getZones({ signal }),
        pm.departments.getDepartments({ signal }),
        pm.employees.getEmployees({ signal }),
      ] as const);
      if (signal?.aborted) return;
      const failed = results.find((result) => !result.success);
      if (failed && !failed.success)
        setError(failed.message ?? "Unable to load equipment data.");
      if (results[0].success) setItems(results[0].data);
      if (results[1].success) setGroups(results[1].data);
      if (results[2].success) setTypes(results[2].data);
      if (results[3].success) setBrands(results[3].data);
      if (results[4].success) setZones(results[4].data);
      if (results[5].success) setDepartments(results[5].data);
      if (results[6].success) setEmployees(results[6].data);
      setLoading(false);
    },
    [pm],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // const filteredTypes = useMemo(
  //   () =>
  //     types.filter(
  //       (item) =>
  //         !form.equipmentGroupId ||
  //         String(item.equipmentGroupId) === form.equipmentGroupId,
  //     ),
  //   [types, form.equipmentGroupId],
  // );
  const visibleItems = useMemo(
    () =>
      items.filter((item) => {
        const text =
          `${item.serialNumber} ${item.equipmentName} ${item.model ?? ""}`.toLowerCase();
        return (
          (!search || text.includes(search.toLowerCase())) &&
          (!groupFilter || String(item.equipmentGroupId) === groupFilter) &&
          (!zoneFilter || String(item.zoneId ?? "") === zoneFilter) &&
          (!departmentFilter ||
            String(item.departmentId ?? "") === departmentFilter)
        );
      }),
    [items, search, groupFilter, zoneFilter, departmentFilter],
  );

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setSaveError("");
    setShowModal(true);
  }
  function openEdit(item: Equipment) {
    setEditingId(item.equipmentId);
    setForm({
      serialNumber: item.serialNumber,
      equipmentGroupId: String(item.equipmentGroupId),
      equipmentTypeId: String(item.equipmentTypeId),
      brandId: String(item.brandId ?? ""),
      model: item.model ?? "",
      equipmentName: item.equipmentName,
      zoneId: String(item.zoneId ?? ""),
      departmentId: String(item.departmentId ?? ""),
      isActive: item.isActive,
    });
    setSaveError("");
    setShowModal(true);
  }

  //async function submit(event: FormEvent<HTMLFormElement>) { 
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    const payload = {
      serialNumber: form.serialNumber.trim(),
      equipmentGroupId: form.equipmentGroupId,
      equipmentTypeId: form.equipmentTypeId,
      brandId: form.brandId || null,
      model: form.model.trim() || null,
      equipmentName: form.equipmentName.trim(),
      zoneId: form.zoneId || null,
      departmentId: form.departmentId || null,
      isActive: form.isActive,
    };
    const result =
      editingId === null
        ? await pm.equipment.createEquipment(payload)
        : await pm.equipment.updateEquipment(editingId, payload);
    if (!result.success) {
      setSaveError(result.message ?? "Unable to save equipment.");
      setSaving(false);
      return;
    }
    setShowModal(false);
    setSuccess(
      editingId === null ? "Equipment created." : "Equipment updated.",
    );
    await load();
    setSaving(false);
  }

  async function assignDepartmentLead(
    departmentId: EntityId,
    employeeId: string,
  ) {
    setDepartmentSaving(String(departmentId));
    const result = await pm.departments.assignResponsibleEmployee(
      departmentId,
      employeeId || null,
    );
    if (!result.success)
      setError(
        result.message ?? "Unable to update department responsible person.",
      );
    else {
      setDepartments((old) =>
        old.map((department) =>
          String(department.departmentId) === String(departmentId)
            ? {
              ...department,
              responsibleEmployeeId: employeeId || null,
              responsibleEmployee:
                employees.find(
                  (employee) => String(employee.employeeId) === employeeId,
                ) ?? null,
            }
            : department,
        ),
      );
      setSuccess("Department responsible person updated.");
    }
    setDepartmentSaving("");
  }

  async function createDepartment() {
    setDirectoryError("");
    const result = await pm.departments.createDepartment({
      ...newDepartment,
      isActive: true,
    });
    if (!result.success) {
      setDirectoryError(result.message ?? "Unable to create department.");
      return;
    }
    setNewDepartment({ departmentCode: "", departmentName: "" });
    setShowAddDepartment(false);
    await load();
  }

  async function createEmployee() {
    setDirectoryError("");
    const result = await pm.employees.createEmployee({
      ...newEmployee,
      departmentId: newEmployee.departmentId,
      email: newEmployee.email || null,
      position: newEmployee.position || null,
      isActive: true,
    });
    if (!result.success) {
      setDirectoryError(result.message ?? "Unable to create employee.");
      return;
    }
    setNewEmployee({
      employeeCode: "",
      employeeName: "",
      departmentId: "",
      position: "",
      email: "",
    });
    setShowAddEmployee(false);
    await load();
  }

  const activeCount = items.filter((item) => item.isActive).length;
  const selectedDepartment = departments.find(
    (department) => String(department.departmentId) === form.departmentId,
  );
  const selectedDepartmentLead =
    selectedDepartment?.responsibleEmployee ??
    employees.find(
      (employee) =>
        String(employee.employeeId) ===
        String(selectedDepartment?.responsibleEmployeeId),
    );

  return (
    <main className="pm-module">
      <PmPageHeader
        title="Equipment Management"
        description="Maintain the equipment register, ownership department and responsible contact."
        action={
          <>
            <button
              className="pm-btn pm-btn-secondary"
              onClick={() => setShowDepartmentModal(true)}
            >
              Manage Departments
            </button>
            <button className="pm-btn pm-btn-primary" onClick={openCreate}>
              ＋ Add Equipment
            </button>
          </>
        }
      />
      <section className="pm-kpi-grid">
        <div className="pm-kpi">
          <div className="pm-kpi-label">TOTAL EQUIPMENT</div>
          <div className="pm-kpi-value">{items.length}</div>
          <div className="pm-kpi-foot">Registered assets</div>
        </div>
        <div className="pm-kpi">
          <div className="pm-kpi-label">ACTIVE EQUIPMENT</div>
          <div className="pm-kpi-value">{activeCount}</div>
          <div className="pm-kpi-foot">Currently in service</div>
        </div>
        <div className="pm-kpi">
          <div className="pm-kpi-label">DEPARTMENTS</div>
          <div className="pm-kpi-value">{departments.length}</div>
          <div className="pm-kpi-foot">Ownership groups</div>
        </div>
        <div className="pm-kpi">
          <div className="pm-kpi-label">UNASSIGNED</div>
          <div className="pm-kpi-value">
            {items.filter((item) => !item.departmentId).length}
          </div>
          <div className="pm-kpi-foot">No department linked</div>
        </div>
      </section>
      {success ? (
        <div className="pm-inline-note" style={{ marginBottom: 14 }}>
          {success}
        </div>
      ) : null}
      <section className="pm-panel">
        <div className="pm-panel-head">
          <div>
            <div className="pm-panel-title">Equipment Register</div>
            <div className="pm-panel-subtitle">
              Search and maintain registered devices
            </div>
          </div>
          <div className="pm-toolbar">
            <input
              className="pm-input pm-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search serial no. or equipment name"
            />
            <select
              className="pm-select"
              value={groupFilter}
              onChange={(event) => setGroupFilter(event.target.value)}
            >
              <option value="">All groups</option>
              {groups.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <select
              className="pm-select"
              value={zoneFilter}
              onChange={(event) => setZoneFilter(event.target.value)}
            >
              <option value="">All zones</option>
              {zones.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code || item.name}
                </option>
              ))}
            </select>
            <select
              className="pm-select"
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
            >
              <option value="">All departments</option>
              {departments.map((item) => (
                <option key={item.departmentId} value={item.departmentId}>
                  {item.departmentName}
                </option>
              ))}
            </select>
          </div>
        </div>
        <PmFeedback
          loading={loading}
          error={error}
          onRetry={() => void load()}
          empty={!loading && !error && visibleItems.length === 0}
          emptyText="No equipment matches the selected filters."
        />
        {!loading && !error ? (
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>ASSET</th>
                  <th>GROUP / TYPE</th>
                  <th>BRAND / MODEL</th>
                  <th>ZONE</th>
                  <th>DEPARTMENT</th>
                  <th>RESPONSIBLE PERSON</th>
                  <th>STATUS</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const department = departments.find(
                    (value) =>
                      String(value.departmentId) === String(item.departmentId),
                  );
                  const lead =
                    department?.responsibleEmployee ??
                    employees.find(
                      (employee) =>
                        String(employee.employeeId) ===
                        String(department?.responsibleEmployeeId),
                    );
                  const group = groups.find(
                    (value) =>
                      String(value.id) === String(item.equipmentGroupId),
                  );
                  const type = types.find(
                    (value) =>
                      String(value.id) === String(item.equipmentTypeId),
                  );
                  const brand = brands.find(
                    (value) => String(value.id) === String(item.brandId),
                  );
                  const zone = zones.find(
                    (value) => String(value.id) === String(item.zoneId),
                  );
                  return (
                    <tr key={item.equipmentId}>
                      <td>
                        <div className="pm-primary-text">
                          {item.equipmentName}
                        </div>
                        <div className="pm-secondary-text">
                          {item.serialNumber}
                        </div>
                      </td>
                      <td>
                        {readText(group?.name, "Other")}
                        <div className="pm-secondary-text">
                          {readText(type?.name, "—")}
                        </div>
                      </td>
                      <td>
                        {readText(
                          brand?.name,
                          typeof item.brand === "string" ? item.brand : "—",
                        )}
                        <div className="pm-secondary-text">
                          {item.model ?? "—"}
                        </div>
                      </td>
                      <td>
                        {readText(
                          zone?.code ?? zone?.name,
                          typeof item.zone === "string" ? item.zone : "—",
                        )}
                      </td>
                      <td>
                        {department?.departmentName ?? "Unassigned"}
                        <div className="pm-secondary-text">
                          {department?.departmentCode ?? ""}
                        </div>
                      </td>
                      <td>
                        {lead?.employeeName ?? "Not assigned"}
                        <div className="pm-secondary-text">
                          {lead?.employeeCode ?? ""}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`pm-status ${item.isActive ? "pm-status-active" : "pm-status-inactive"}`}
                        >
                          {item.isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="pm-btn pm-btn-secondary"
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
        <div className="pm-pagination">
          <span>
            Showing {visibleItems.length} of {items.length} assets
          </span>
          <button
            className="pm-btn pm-btn-secondary"
            onClick={() => void load()}
          >
            Refresh
          </button>
        </div>
      </section>

      {showModal ? (
        <div
          className="pm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowModal(false);
          }}
        >
          <form className="pm-modal" onSubmit={(event) => void submit(event)}>
            <div className="pm-modal-header">
              <h2>{editingId === null ? "Add Equipment" : "Edit Equipment"}</h2>
              <button
                type="button"
                className="pm-btn pm-btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
            <div className="pm-modal-body">
              {saveError ? <div className="pm-alert">{saveError}</div> : null}
              <div className="pm-form-grid">
                <div className="pm-form-field">
                  <label>Serial Number *</label>
                  <input
                    className="pm-input"
                    required
                    value={form.serialNumber}
                    onChange={(e) =>
                      setForm({ ...form, serialNumber: e.target.value })
                    }
                  />
                </div>
                <div className="pm-form-field">
                  <label>Equipment Name *</label>
                  <input
                    className="pm-input"
                    required
                    value={form.equipmentName}
                    onChange={(e) =>
                      setForm({ ...form, equipmentName: e.target.value })
                    }
                  />
                </div>
                <div className="pm-form-field">
                  <label>Equipment Group *</label>
                  <select
                    className="pm-select"
                    required
                    value={form.equipmentGroupId}

                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        equipmentGroupId: e.target.value,
                        equipmentTypeId: "",
                      }))
                    }
                  >
                    <option value="">Select group</option>
                    {groups.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pm-form-field">
                  <label>Equipment Type *</label>
                  <select
                    className="pm-select"
                    required
                    value={form.equipmentTypeId}
                    onChange={(e) =>
                      setForm({ ...form, equipmentTypeId: e.target.value })
                    }
                  >
                    <option value="">Select type</option>
                    {/* {filteredTypes.map((item) => ( */}
                    {types.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pm-form-field">
                  <label>Brand</label>
                  <select
                    className="pm-select"
                    value={form.brandId}
                    onChange={(e) =>
                      setForm({ ...form, brandId: e.target.value })
                    }
                  >
                    <option value="">Select brand</option>
                    {brands.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pm-form-field">
                  <label>Model</label>
                  <input
                    className="pm-input"
                    value={form.model}
                    onChange={(e) =>
                      setForm({ ...form, model: e.target.value })
                    }
                  />
                </div>
                <div className="pm-form-field">
                  <label>Zone</label>
                  <select
                    className="pm-select"
                    value={form.zoneId}
                    onChange={(e) =>
                      setForm({ ...form, zoneId: e.target.value })
                    }
                  >
                    <option value="">Select zone</option>
                    {zones.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.code || item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pm-form-field">
                  <label>Responsible Department</label>
                  <select
                    className="pm-select"
                    value={form.departmentId}
                    onChange={(e) =>
                      setForm({ ...form, departmentId: e.target.value })
                    }
                  >
                    <option value="">Unassigned</option>
                    {departments.map((item) => (
                      <option key={item.departmentId} value={item.departmentId}>
                        {item.departmentCode} - {item.departmentName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pm-form-field pm-form-field-full">
                  <label>Department Responsible Person</label>
                  <div className="pm-inline-note">
                    {selectedDepartmentLead?.employeeName
                      ? `${selectedDepartmentLead.employeeName}${selectedDepartmentLead.employeeCode ? ` · ${selectedDepartmentLead.employeeCode}` : ""}`
                      : "No responsible employee assigned to this department. Use Manage Departments to assign one."}
                  </div>
                </div>
                <div className="pm-form-field">
                  <label>Record Status</label>
                  <select
                    className="pm-select"
                    value={String(form.isActive)}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.value === "true" })
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="pm-modal-footer">
              <button
                type="button"
                className="pm-btn pm-btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pm-btn pm-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save Equipment"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {showDepartmentModal ? (
        <div
          className="pm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              setShowDepartmentModal(false);
          }}
        >
          <div className="pm-modal">
            <div className="pm-modal-header">
              <h2>Department Responsible Persons</h2>
              <button
                className="pm-btn pm-btn-secondary"
                onClick={() => setShowDepartmentModal(false)}
              >
                Close
              </button>
            </div>
            <div className="pm-modal-body">
              <p className="pm-helper" style={{ marginTop: 0 }}>
                Each department can be linked to one responsible employee.
                Employees belong to one department, and the responsible-person
                dropdown only shows that department's active employees.
              </p>
              {directoryError ? (
                <div className="pm-alert">{directoryError}</div>
              ) : null}
              <div className="pm-toolbar" style={{ marginBottom: 14 }}>
                <button
                  className="pm-btn pm-btn-secondary"
                  onClick={() => {
                    setShowAddDepartment((value) => !value);
                    setShowAddEmployee(false);
                  }}
                >
                  ＋ Add Department
                </button>
                <button
                  className="pm-btn pm-btn-secondary"
                  onClick={() => {
                    setShowAddEmployee((value) => !value);
                    setShowAddDepartment(false);
                  }}
                >
                  ＋ Add Employee
                </button>
              </div>
              {showAddDepartment ? (
                <div className="pm-inline-note" style={{ marginBottom: 14 }}>
                  <div className="pm-form-grid">
                    <div className="pm-form-field">
                      <label>Department Code</label>
                      <input
                        className="pm-input"
                        value={newDepartment.departmentCode}
                        onChange={(e) =>
                          setNewDepartment({
                            ...newDepartment,
                            departmentCode: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="pm-form-field">
                      <label>Department Name</label>
                      <input
                        className="pm-input"
                        value={newDepartment.departmentName}
                        onChange={(e) =>
                          setNewDepartment({
                            ...newDepartment,
                            departmentName: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div
                    className="pm-toolbar"
                    style={{ marginTop: 10, justifyContent: "flex-end" }}
                  >
                    <button
                      className="pm-btn pm-btn-primary"
                      disabled={
                        !newDepartment.departmentCode.trim() ||
                        !newDepartment.departmentName.trim()
                      }
                      onClick={() => void createDepartment()}
                    >
                      Save Department
                    </button>
                  </div>
                </div>
              ) : null}
              {showAddEmployee ? (
                <div className="pm-inline-note" style={{ marginBottom: 14 }}>
                  <div className="pm-form-grid">
                    <div className="pm-form-field">
                      <label>Employee Code</label>
                      <input
                        className="pm-input"
                        value={newEmployee.employeeCode}
                        onChange={(e) =>
                          setNewEmployee({
                            ...newEmployee,
                            employeeCode: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="pm-form-field">
                      <label>Employee Name</label>
                      <input
                        className="pm-input"
                        value={newEmployee.employeeName}
                        onChange={(e) =>
                          setNewEmployee({
                            ...newEmployee,
                            employeeName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="pm-form-field">
                      <label>Department</label>
                      <select
                        className="pm-select"
                        value={newEmployee.departmentId}
                        onChange={(e) =>
                          setNewEmployee({
                            ...newEmployee,
                            departmentId: e.target.value,
                          })
                        }
                      >
                        <option value="">Select department</option>
                        {departments.map((department) => (
                          <option
                            key={department.departmentId}
                            value={department.departmentId}
                          >
                            {department.departmentName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="pm-form-field">
                      <label>Position</label>
                      <input
                        className="pm-input"
                        value={newEmployee.position}
                        onChange={(e) =>
                          setNewEmployee({
                            ...newEmployee,
                            position: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="pm-form-field pm-form-field-full">
                      <label>Email</label>
                      <input
                        className="pm-input"
                        type="email"
                        value={newEmployee.email}
                        onChange={(e) =>
                          setNewEmployee({
                            ...newEmployee,
                            email: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div
                    className="pm-toolbar"
                    style={{ marginTop: 10, justifyContent: "flex-end" }}
                  >
                    <button
                      className="pm-btn pm-btn-primary"
                      disabled={
                        !newEmployee.employeeCode.trim() ||
                        !newEmployee.employeeName.trim() ||
                        !newEmployee.departmentId
                      }
                      onClick={() => void createEmployee()}
                    >
                      Save Employee
                    </button>
                  </div>
                </div>
              ) : null}
              {departments.length === 0 ? (
                <PmFeedback
                  empty
                  emptyText="No departments have been created yet."
                />
              ) : (
                departments.map((department) => (
                  <div key={department.departmentId} className="pm-list-row">
                    <div>
                      <div className="pm-list-title">
                        {department.departmentName}
                      </div>
                      <div className="pm-list-description">
                        {department.departmentCode} ·{" "}
                        {
                          employees.filter(
                            (employee) =>
                              String(employee.departmentId) ===
                              String(department.departmentId) &&
                              employee.isActive !== false,
                          ).length
                        }{" "}
                        active employees
                      </div>
                    </div>
                    <select
                      className="pm-select"
                      disabled={
                        departmentSaving === String(department.departmentId)
                      }
                      value={String(department.responsibleEmployeeId ?? "")}
                      onChange={(event) =>
                        void assignDepartmentLead(
                          department.departmentId,
                          event.target.value,
                        )
                      }
                    >
                      <option value="">No responsible person</option>
                      {employees
                        .filter(
                          (employee) =>
                            String(employee.departmentId) ===
                            String(department.departmentId) &&
                            employee.isActive !== false,
                        )
                        .map((employee) => (
                          <option
                            key={employee.employeeId}
                            value={employee.employeeId}
                          >
                            {employee.employeeName} ({employee.employeeCode})
                          </option>
                        ))}
                    </select>
                  </div>
                ))
              )}
            </div>
            <div className="pm-modal-footer">
              <button
                className="pm-btn pm-btn-secondary"
                onClick={() => setShowDepartmentModal(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
