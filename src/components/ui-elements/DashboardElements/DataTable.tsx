
//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
//สร้าง Table แบบ Generic สามารถใช้กับ Top Products, Sellers และ Customer Ranking ได้
import type { ReactNode } from "react";

export interface Column<T> {
    key: keyof T | string;
    title: string;
    render?: (row: T, index: number) => ReactNode;
}

interface Props<T> {
    columns: Column<T>[];
    data: T[];
    rowKey: (row: T) => string | number;
}

export default function DataTable<T>({
    columns,
    data,
    rowKey,
}: Props<T>) {

    return (
        <div className="data-table-wrapper">

            <table className="data-table">

                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={String(column.key)}>
                                {column.title}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>

                    {data.length === 0 ? (

                        <tr>
                            <td colSpan={columns.length} className="empty-cell">
                                No data available
                            </td>
                        </tr>

                    ) : (

                        data.map((row, index) => (

                            <tr key={rowKey(row)}>

                                {columns.map((column) => (

                                    <td key={String(column.key)}>

                                        {column.render
                                            ? column.render(row, index)
                                            : String(
                                                (row as Record<string, unknown>)[
                                                String(column.key)
                                                ] ?? "-"
                                            )}

                                    </td>

                                ))}

                            </tr>

                        ))

                    )}

                </tbody>

            </table>

        </div>
    );
}