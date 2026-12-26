import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";
import type { RevenueGrowth } from "@/types/dashboard";

export default function RevenueGrowthChart({
    data,
}: {
    data: RevenueGrowth[];
}) {
    const chartData = data.map((item) => ({
        ...item,
        month: `${item.month}/${item.year}`,
        growth: Number(item.momGrowth),
    }));

    return (
        // <AnalyticsChart
        //     title="Month-over-Month Growth"
        //     description="Revenue growth compared with previous month"
        //     data={chartData}
        //     xKey="month"
        //     yKey="growth"
        //     type="bar"
        //     color="#5A9B45"
        // />
        <AnalyticsChart
            title="Month-over-Month Growth"
            description="Revenue growth compared with previous month"
            data={chartData}
            xKey="month"
            yKey="growth"
            type="bar"
            color="#B0DB9C"
            valueFormat="percent"
            yDomain={[-100, 100]}
        />
    );
}