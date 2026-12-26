import DataTable from "@/components/ui-elements/DashboardElements/DataTable";

export default function SellerDeliveryChart({
    data,
}: {
    data: any[];
}) {
    return (
        <section className="chart-card">

            <div className="chart-header">
                <div>
                    <h3>Fastest Sellers</h3>
                    <p>Sellers ranked by average delivery time</p>
                </div>
            </div>

            <DataTable
                columns={[
                    { key: "sellerId", title: "Seller ID" },
                    { key: "sellerName", title: "Seller Name" },
                    {
                        key: "averageDays",
                        title: "Average Days",
                    },
                ]}
                data={data}
                rowKey={(row) => row.sellerId}
            />

        </section>
    );
}