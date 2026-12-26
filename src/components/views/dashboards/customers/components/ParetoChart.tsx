import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function ParetoChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Customer Pareto Analysis"
            description="Revenue contribution by customer group"
            data={data}
            xKey="customerGroup"
            yKey="cumulativePercentage"
            type="line"
            color="#F59E0B"
        />
    );
}