import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function FreightCostChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Average Shipping Cost"
            description="Freight cost per order"
            data={data}
            xKey="month"
            yKey="averageFreight"
            type="line"
            color="#0EA5E9"
        />
    );
}