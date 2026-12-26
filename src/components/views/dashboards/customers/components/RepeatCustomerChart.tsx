import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function RepeatCustomerChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Repeat Customers"
            description="New vs repeat customer distribution"
            data={data}
            xKey="customerType"
            yKey="customerCount"
            type="pie"
        />
    );
}