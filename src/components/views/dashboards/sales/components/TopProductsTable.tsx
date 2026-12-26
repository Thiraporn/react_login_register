import DataTable from "@/components/ui-elements/DashboardElements/DataTable";
import type { Column } from "@/components/ui-elements/DashboardElements/DataTable";

import type { TopProduct } from "@/types/dashboard";

export default function TopProductsTable({
    data,
}: {
    data: TopProduct[];
}) {

    const columns: Column<TopProduct>[] = [
        {
            key: "rankCountOrderId",
            title: "Rank",
            render: (row) => row.rankCountOrderId?.toString() ?? "N/A",
        },
        {
            key: "productId",
            title: "Product ID",
        },
        {
            key: "productCategoryNameEnglish",
            title: "Product Category",
        },
        {
            key: "countOrder",
            title: "Orders",
            //render: (row) => row.orderCount.toLocaleString(),
            render: (row) => Number(row.countOrder ?? 0).toLocaleString(),
        },

    ];

    return (
        <section className="chart-card">

            <div className="chart-header">
                <div>
                    <h3>Top 10 Best-Selling Products</h3>
                    <p>Products ranked by number of orders</p>
                </div>
            </div>

            <DataTable
                columns={columns}
                data={data}
                rowKey={(row) => row.productId}
            />

        </section>
    );
}