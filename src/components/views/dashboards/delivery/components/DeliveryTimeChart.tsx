import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function DeliveryTimeChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Average Delivery Time"
            description="Average days from purchase to delivery"
            data={data}
            xKey="month"
            yKey="averageDays"
            type="line"
        />
    );
}