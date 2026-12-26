import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function LateDeliveryChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Late Delivery Performance"
            description="On-time vs late orders"
            data={data}
            xKey="deliveryStatus"
            yKey="orderCount"
            type="pie"
        />
    );
}