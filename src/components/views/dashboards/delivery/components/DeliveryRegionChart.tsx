import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function DeliveryRegionChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Delivery Time by Region"
            description="Regions with the longest delivery time"
            data={data}
            xKey="region"
            yKey="averageDays"
            type="bar"
            color="#EF4444"
        />
    );
}