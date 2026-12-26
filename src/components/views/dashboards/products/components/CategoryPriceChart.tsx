import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function CategoryPriceChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Average Product Price"
            description="Average price by product category"
            data={data}
            xKey="category"
            yKey="averagePrice"
            type="bar"
        />
    );
}