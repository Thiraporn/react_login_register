import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function CustomerLocationChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Customers by City"
            description="Geographical customer distribution"
            data={data}
            xKey="city"
            yKey="customerCount"
            type="bar"
        />
    );
}