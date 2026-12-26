//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
//ใช้ Filter กลางสำหรับทุก Tab
import type { DashboardFilters } from "@/types/dashboard";

interface Props {
    filters: DashboardFilters;
    onChange: (filters: DashboardFilters) => void;
    onApply: () => void;
}

export default function FilterBar({
    filters,
    onChange,
    onApply,
}: Props) {

    return (
        <div className="filter-bar">

            <div className="filter-field">
                <label>Start Date</label>

                <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) =>
                        onChange({
                            ...filters,
                            startDate: e.target.value,
                        })
                    }
                />
            </div>

            <div className="filter-field">
                <label>End Date</label>

                <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) =>
                        onChange({
                            ...filters,
                            endDate: e.target.value,
                        })
                    }
                />
            </div>

            <div className="filter-field">
                <label>Year</label>

                <select
                    value={filters.year}
                    onChange={(e) =>
                        onChange({
                            ...filters,
                            year: Number(e.target.value),
                        })
                    }
                >
                    <option value={2025}>2025</option>
                    <option value={2024}>2024</option>
                </select>
            </div>

            <button type="button" onClick={onApply}>
                Apply Filters
            </button>

        </div>
    );
}