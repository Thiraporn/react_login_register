
import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";
import type { CategoryRevenue } from "@/types/dashboard";

export default function CategoryRevenueChart({
    data,
}: {
    data: CategoryRevenue[];
}) {

    const chartData = data.map((item) => ({
        category: item.productCategoryNameEnglish
            .replace(/_/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase()),

        revenue: Number(item.totalRevenue),
    }));

    return (
        <AnalyticsChart
            title="Revenue by Product Category"
            description="Categories ranked by revenue"
            data={chartData}
            xKey="category"
            yKey="revenue"
            type="pie"
            valueFormat="currency"
        />
    );
}
